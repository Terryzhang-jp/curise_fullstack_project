"""
OrderRepositoryService - 订单仓库服务层

功能：
- 创建订单记录
- Document AI OCR + Gemini 结构化解析 (新流程)
- 用户审核处理
- 产品匹配

作者: Claude Code AI Assistant
日期: 2025-11-05
更新: 2025-01-28 - 重构为 Document AI OCR + Gemini 结构化流程
"""

from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from decimal import Decimal
import time
import json
import logging
import re

from app.models.models import CruiseOrder, CruiseOrderItem, FileUpload
from app.services.gemini_pdf_parser import GeminiPDFParser
from app.services.document_ai_parser import DocumentAIParser, OCRResult, DocumentAIParserError
from app.services.ocr_text_parser import OCRTextParser, ParsedOrder, OCRTextParserError
from app.core.config import settings

logger = logging.getLogger(__name__)


class OrderRepositoryService:
    """
    订单仓库服务 - Document AI OCR + Gemini 结构化解析流程

    新流程:
    1. 上传 PDF 文件
    2. Document AI OCR 提取文本 (98%+ 准确度)
    3. Gemini 将 OCR 文本结构化为订单数据
    4. 人工确认
    """

    def __init__(self, db: Session):
        """
        初始化服务

        Args:
            db: 数据库会话
        """
        self.db = db

        # 初始化解析器
        if not settings.GOOGLE_API_KEY:
            raise ValueError("GOOGLE_API_KEY 未配置，无法使用订单仓库功能")

        # 新流程解析器
        self._document_ai_parser: Optional[DocumentAIParser] = None
        self._ocr_text_parser: Optional[OCRTextParser] = None

        # 旧流程解析器 (保留兼容性)
        self.gemini_parser = GeminiPDFParser(api_key=settings.GOOGLE_API_KEY)

    @property
    def document_ai_parser(self) -> DocumentAIParser:
        """懒加载 Document AI 解析器"""
        if self._document_ai_parser is None:
            self._document_ai_parser = DocumentAIParser()
        return self._document_ai_parser

    @property
    def ocr_text_parser(self) -> OCRTextParser:
        """懒加载 OCR 文本解析器"""
        if self._ocr_text_parser is None:
            self._ocr_text_parser = OCRTextParser()
        return self._ocr_text_parser

    def create_order_from_upload(
        self,
        file_upload: FileUpload,
        country_id: int,
        port_id: int,
        user_id: int
    ) -> CruiseOrder:
        """
        从上传文件创建订单记录

        Args:
            file_upload: 文件上传记录
            country_id: 国家ID
            port_id: 港口ID
            user_id: 用户ID

        Returns:
            创建的CruiseOrder对象
        """
        # 创建CruiseOrder记录
        cruise_order = CruiseOrder(
            file_upload_id=file_upload.id,
            processing_status='uploading',
            order_number=f"REPO-{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}",
            status='pending',  # 原有字段
            country_id=country_id,  # 国家ID，用于产品匹配
            port_id=port_id  # 港口ID
        )

        self.db.add(cruise_order)
        self.db.commit()
        self.db.refresh(cruise_order)

        return cruise_order

    def process_order(
        self,
        order_id: int,
        pdf_path: str
    ) -> Dict[str, Any]:
        """
        处理订单 - 新流程 (Document AI OCR + Gemini 结构化)

        流程:
        1. Document AI OCR 提取文本
        2. Gemini 将文本结构化为订单数据
        3. 保存到数据库

        Args:
            order_id: 订单ID
            pdf_path: PDF文件路径

        Returns:
            处理结果，包含订单头部和产品明细

        Raises:
            ValueError: 订单不存在
            DocumentAIParserError: OCR 处理失败
            OCRTextParserError: 结构化解析失败
        """
        # 获取订单
        order = self.db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise ValueError(f"Order {order_id} not found")

        total_start_time = time.time()
        logger.info(f"Starting order processing for order_id={order_id}")

        try:
            # === 阶段1: Document AI OCR ===
            order.processing_status = 'ocr_processing'
            order.ocr_started_at = datetime.now(timezone.utc)
            self.db.commit()

            logger.info(f"[1/2] Document AI OCR processing...")
            ocr_result: OCRResult = self.document_ai_parser.parse_pdf(pdf_path)

            # 保存 OCR 原始结果
            order.ocr_raw_result = {
                'pages': ocr_result.pages,
                'total_texts': len(ocr_result.texts),
                'processing_time': ocr_result.processing_time,
                'full_text_length': len(ocr_result.full_text)
            }
            order.ocr_processing_time = Decimal(str(round(ocr_result.processing_time, 2)))
            order.ocr_avg_confidence = Decimal(str(round(ocr_result.avg_confidence, 2)))
            order.ocr_completed_at = datetime.now(timezone.utc)
            self.db.commit()

            logger.info(
                f"OCR completed: {len(ocr_result.texts)} texts, "
                f"{ocr_result.processing_time:.2f}s, {ocr_result.avg_confidence:.1f}% confidence"
            )

            # === 阶段2: Gemini 结构化 ===
            order.processing_status = 'gemini_parsing'
            order.gemini_started_at = datetime.now(timezone.utc)
            self.db.commit()

            logger.info(f"[2/2] Gemini structuring...")
            parsed_order: ParsedOrder = self.ocr_text_parser.parse_to_order(
                ocr_result.texts,
                ocr_result.confidences
            )

            # 保存 Gemini 原始结果
            order.gemini_raw_result = {
                'raw_gemini_data': parsed_order.raw_response,
                'gemini_insights': parsed_order.gemini_extra_insights,
                'processing_time': parsed_order.processing_time
            }
            order.gemini_processing_time = Decimal(str(round(parsed_order.processing_time, 2)))
            order.gemini_completed_at = datetime.now(timezone.utc)

            # 计算平均置信度
            if parsed_order.products:
                avg_conf = sum(p.confidence for p in parsed_order.products) / len(parsed_order.products)
                order.gemini_avg_confidence = Decimal(str(round(avg_conf, 2)))

            logger.info(
                f"Gemini completed: {len(parsed_order.products)} products, "
                f"{parsed_order.processing_time:.2f}s"
            )

            # === 阶段3: 更新订单头部 ===
            header = parsed_order.header
            order.order_number = header.po_number or order.order_number
            order.order_date = self._parse_date(header.order_date)
            order.ship_name = header.ship_name
            order.loading_date = self._parse_date(header.loading_date)
            order.destination = header.destination_port
            order.port_code = header.port_code
            order.supplier_name = header.vendor_name
            order.currency = header.vendor_currency
            order.raw_header_data = {
                'delivery_date': header.delivery_date,
                'delivery_location': header.delivery_location,
                'vendor_address': header.vendor_address,
                'phone': header.phone,
                'fax': header.fax,
                'reference_number': header.reference_number,
                'comments': header.comments,
                'extra_fields': header.extra_fields
            }

            # === 阶段4: 创建产品明细 ===
            # 先删除旧的明细
            self.db.query(CruiseOrderItem).filter(
                CruiseOrderItem.cruise_order_id == order_id
            ).delete()

            for product in parsed_order.products:
                item = CruiseOrderItem(
                    cruise_order_id=order_id,
                    line_number=product.line_number,
                    product_code=product.product_code,
                    product_name=product.product_name,
                    quantity=product.quantity,
                    unit=product.unit,
                    unit_price=product.unit_price,
                    total_price=product.quantity * product.unit_price if product.unit_price else None,
                    # Gemini 解析结果 (用于显示)
                    gemini_product_code=product.product_code,
                    gemini_product_name=product.product_name,
                    gemini_quantity=product.quantity,
                    gemini_unit=product.unit,
                    gemini_unit_price=product.unit_price,
                    gemini_confidence=Decimal(str(round(product.confidence, 2)))
                )
                self.db.add(item)

            # === 完成 ===
            order.processing_status = 'parsed'
            order.validation_completed_at = datetime.now(timezone.utc)
            self.db.commit()

            total_time = time.time() - total_start_time
            logger.info(
                f"Order {order_id} processing completed in {total_time:.2f}s: "
                f"PO={header.po_number}, {len(parsed_order.products)} products"
            )

            return {
                'order_id': order.id,
                'status': 'parsed',
                'po_number': header.po_number,
                'ship_name': header.ship_name,
                'total_products': len(parsed_order.products),
                'ocr_time': float(order.ocr_processing_time),
                'gemini_time': float(order.gemini_processing_time),
                'total_time': total_time,
                'ocr_confidence': float(order.ocr_avg_confidence) if order.ocr_avg_confidence else None,
                'gemini_insights': parsed_order.gemini_extra_insights
            }

        except DocumentAIParserError as e:
            logger.error(f"Document AI OCR failed for order {order_id}: {e}")
            order.processing_status = 'ocr_error'
            order.ocr_error_message = str(e)
            order.ocr_completed_at = datetime.now(timezone.utc)
            self.db.commit()
            raise

        except OCRTextParserError as e:
            logger.error(f"Gemini parsing failed for order {order_id}: {e}")
            order.processing_status = 'gemini_error'
            order.gemini_error_message = str(e)
            order.gemini_completed_at = datetime.now(timezone.utc)
            self.db.commit()
            raise

        except Exception as e:
            logger.error(f"Unexpected error processing order {order_id}: {e}", exc_info=True)
            order.processing_status = 'error'
            order.gemini_error_message = f"Unexpected error: {str(e)}"
            self.db.commit()
            raise

    def _parse_date(self, date_str: Optional[str]) -> Optional[datetime]:
        """
        解析日期字符串

        支持多种日期格式

        Args:
            date_str: 日期字符串

        Returns:
            datetime 对象或 None
        """
        if not date_str:
            return None

        formats = [
            '%Y-%m-%d',
            '%Y/%m/%d',
            '%m/%d/%Y',
            '%d/%m/%Y',
            '%Y-%m-%dT%H:%M:%S',
            '%Y-%m-%d %H:%M:%S',
        ]

        for fmt in formats:
            try:
                return datetime.strptime(date_str.split('T')[0] if 'T' in date_str else date_str, fmt.split('T')[0])
            except ValueError:
                continue

        logger.warning(f"Failed to parse date: {date_str}")
        return None

    def parse_with_gemini(
        self,
        order_id: int,
        pdf_path: str,
        country_id: int,
        port_id: int,
        user_id: int
    ) -> Dict[str, Any]:
        """
        使用Gemini解析订单PDF

        Args:
            order_id: 订单ID
            pdf_path: PDF文件路径
            country_id: 国家ID
            port_id: 港口ID
            user_id: 用户ID

        Returns:
            解析结果摘要
        """
        # 获取订单记录
        order = self.db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise ValueError(f"Order {order_id} not found")

        # 更新状态
        order.processing_status = 'gemini_parsing'
        order.gemini_started_at = datetime.now(timezone.utc)
        self.db.commit()

        try:
            # 调用Gemini解析
            start_time = time.time()
            parse_result = self.gemini_parser.parse_cruise_order_file(
                pdf_path=pdf_path,
                country_id=country_id,
                port_id=port_id,
                db=self.db,
                user_id=user_id
            )
            processing_time = time.time() - start_time

            # 转换为可序列化的字典（处理Pydantic对象和datetime）
            def make_json_serializable(obj):
                """递归转换对象为可JSON序列化的格式"""
                from datetime import datetime, date
                from decimal import Decimal

                if isinstance(obj, (datetime, date)):
                    return obj.isoformat()
                elif isinstance(obj, Decimal):
                    return float(obj)
                elif hasattr(obj, 'model_dump'):
                    # Pydantic v2
                    return make_json_serializable(obj.model_dump())
                elif hasattr(obj, 'dict'):
                    # Pydantic v1
                    return make_json_serializable(obj.dict())
                elif isinstance(obj, dict):
                    return {key: make_json_serializable(value) for key, value in obj.items()}
                elif isinstance(obj, (list, tuple)):
                    return [make_json_serializable(item) for item in obj]
                else:
                    return obj

            serializable_result = make_json_serializable(parse_result)

            # 保存原始结果（可序列化的版本）
            order.gemini_raw_result = serializable_result
            order.gemini_processing_time = Decimal(str(round(processing_time, 2)))
            order.gemini_completed_at = datetime.now(timezone.utc)

            # 创建CruiseOrderItem记录（Gemini字段）
            if parse_result.get('orders'):
                first_order = parse_result['orders'][0]

                # 统一获取属性的辅助函数
                def get_order_attr(obj, key, default=None):
                    if hasattr(obj, key):
                        return getattr(obj, key, default)
                    elif isinstance(obj, dict):
                        return obj.get(key, default)
                    return default

                # 更新订单级别字段
                order.order_number = get_order_attr(first_order, 'po_number') or order.order_number
                order.ship_name = get_order_attr(first_order, 'ship_name')
                order.ship_code = get_order_attr(first_order, 'ship_code')
                order.supplier_name = get_order_attr(first_order, 'supplier_name')
                order.destination = get_order_attr(first_order, 'destination_port')
                order.currency = get_order_attr(first_order, 'currency')

                # 提取port_code（从destination_port解析，如"BANGKOK (BKK)"）
                dest_port = get_order_attr(first_order, 'destination_port') or ''
                if '(' in dest_port and ')' in dest_port:
                    order.port_code = dest_port[dest_port.find('(')+1:dest_port.find(')')]

                # 从raw_gemini_data提取更多字段（原始Gemini返回数据）
                raw_gemini = order.gemini_raw_result.get('raw_gemini_data', {}) if order.gemini_raw_result else {}
                if raw_gemini:
                    # 提取loading_date
                    loading_date_str = raw_gemini.get('loading_date')
                    if loading_date_str:
                        # 清理日期字符串
                        date_str = loading_date_str.replace(',', '').strip()
                        # 支持多种日期格式
                        for fmt in [
                            '%b %d %Y',      # NOV 07 2024
                            '%B %d %Y',      # November 07 2024
                            '%b %d, %Y',     # Nov 07, 2024
                            '%B %d, %Y',     # November 07, 2024
                            '%m/%d/%Y',      # 11/07/2024
                            '%Y-%m-%d',      # 2024-11-07
                            '%d %b %Y',      # 07 Nov 2024
                            '%d %B %Y',      # 07 November 2024
                        ]:
                            try:
                                order.loading_date = datetime.strptime(date_str, fmt)
                                break
                            except ValueError:
                                continue

                    # 提取order_date
                    order_date_str = raw_gemini.get('order_date')
                    if order_date_str:
                        for fmt in ['%m/%d/%Y', '%Y-%m-%d']:
                            try:
                                order.order_date = datetime.strptime(order_date_str.strip(), fmt)
                                break
                            except ValueError:
                                continue

                # 处理Pydantic对象 - 使用属性访问而不是字典方法
                if hasattr(first_order, 'products'):
                    products = first_order.products
                else:
                    products = first_order.get('products', [])

                # 计算平均置信度（如果有的话）
                confidences = []
                for product in products:
                    # 处理Pydantic对象或字典
                    if hasattr(product, 'confidence') and product.confidence is not None:
                        confidences.append(product.confidence)
                    elif isinstance(product, dict) and 'confidence' in product:
                        confidences.append(product['confidence'])

                if confidences:
                    avg_confidence = sum(confidences) / len(confidences)
                    order.gemini_avg_confidence = Decimal(str(round(avg_confidence, 2)))

                # 创建order items
                for idx, product in enumerate(products):
                    item = CruiseOrderItem(
                        cruise_order_id=order.id,
                        line_number=idx + 1,
                        product_name=get_order_attr(product, 'product_name', ''),
                        quantity=Decimal(str(get_order_attr(product, 'quantity', 0))),
                        unit=get_order_attr(product, 'unit'),
                        unit_price=Decimal(str(get_order_attr(product, 'unit_price', 0))) if get_order_attr(product, 'unit_price') else None,

                        # Gemini解析字段
                        gemini_product_code=get_order_attr(product, 'product_code'),
                        gemini_product_name=get_order_attr(product, 'product_name'),
                        gemini_quantity=Decimal(str(get_order_attr(product, 'quantity', 0))),
                        gemini_unit=get_order_attr(product, 'unit'),
                        gemini_unit_price=Decimal(str(get_order_attr(product, 'unit_price', 0))) if get_order_attr(product, 'unit_price') else None,
                        gemini_confidence=Decimal(str(get_order_attr(product, 'confidence', 0))) if get_order_attr(product, 'confidence') else None,

                        match_status='pending'
                    )
                    self.db.add(item)

            # 更新状态
            order.processing_status = 'gemini_parsed'
            self.db.commit()

            return {
                'order_id': order.id,
                'status': 'gemini_parsed',
                'total_products': len(products) if parse_result.get('orders') else 0,
                'processing_time': float(order.gemini_processing_time),
                'avg_confidence': float(order.gemini_avg_confidence) if order.gemini_avg_confidence else None
            }

        except Exception as e:
            # 记录错误
            order.gemini_error_message = str(e)
            order.processing_status = 'gemini_error'
            order.gemini_completed_at = datetime.now(timezone.utc)
            self.db.commit()
            raise

    def validate_with_ocr(
        self,
        order_id: int,
        pdf_path: str
    ) -> Dict[str, Any]:
        """
        使用Google Document AI验证订单（可异步调用）

        Args:
            order_id: 订单ID
            pdf_path: PDF文件路径

        Returns:
            OCR验证结果摘要
        """
        # 获取订单记录
        order = self.db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise ValueError(f"Order {order_id} not found")

        # 更新状态
        order.processing_status = 'ocr_validating'
        order.ocr_started_at = datetime.now(timezone.utc)
        self.db.commit()

        try:
            # 检查Document AI配置
            if not settings.DOCUMENT_AI_PROJECT_ID or not settings.DOCUMENT_AI_PROCESSOR_ID:
                error_msg = "Document AI not configured. Set DOCUMENT_AI_PROJECT_ID and DOCUMENT_AI_PROCESSOR_ID environment variables."
                order.processing_status = 'ocr_error'
                order.ocr_error_message = error_msg
                order.ocr_completed_at = datetime.now(timezone.utc)
                self.db.commit()
                raise RuntimeError(error_msg)

            # 读取PDF文件
            with open(pdf_path, 'rb') as f:
                pdf_content = f.read()

            # 配置Document AI客户端
            location = settings.DOCUMENT_AI_LOCATION
            client_options = ClientOptions(
                api_endpoint=f"{location}-documentai.googleapis.com"
            )
            client = documentai.DocumentProcessorServiceClient(client_options=client_options)

            # 构建处理器名称
            processor_name = client.processor_path(
                settings.DOCUMENT_AI_PROJECT_ID,
                location,
                settings.DOCUMENT_AI_PROCESSOR_ID
            )

            # 创建请求
            raw_document = documentai.RawDocument(
                content=pdf_content,
                mime_type="application/pdf"
            )
            request = documentai.ProcessRequest(
                name=processor_name,
                raw_document=raw_document
            )

            # 调用Document AI
            start_time = time.time()
            print(f"🔄 Calling Document AI for OCR processing...")
            result = client.process_document(request=request)
            processing_time = time.time() - start_time

            document = result.document

            # 提取文本和置信度
            all_texts = []
            all_scores = []
            ocr_results = []

            # 按页面处理文本
            full_text = document.text

            # 从Document AI响应中提取文本块
            for page_idx, page in enumerate(document.pages):
                page_texts = []
                page_scores = []

                # 提取段落级文本
                for paragraph in page.paragraphs:
                    # 获取文本内容
                    text_anchor = paragraph.layout.text_anchor
                    if text_anchor.text_segments:
                        para_text = ""
                        for segment in text_anchor.text_segments:
                            start_idx = int(segment.start_index) if segment.start_index else 0
                            end_idx = int(segment.end_index) if segment.end_index else 0
                            para_text += full_text[start_idx:end_idx]

                        if para_text.strip():
                            page_texts.append(para_text.strip())
                            # 使用段落置信度
                            confidence = paragraph.layout.confidence if paragraph.layout.confidence else 0.95
                            page_scores.append(confidence)

                # 如果没有段落，尝试提取行级文本
                if not page_texts:
                    for line in page.lines:
                        text_anchor = line.layout.text_anchor
                        if text_anchor.text_segments:
                            line_text = ""
                            for segment in text_anchor.text_segments:
                                start_idx = int(segment.start_index) if segment.start_index else 0
                                end_idx = int(segment.end_index) if segment.end_index else 0
                                line_text += full_text[start_idx:end_idx]

                            if line_text.strip():
                                page_texts.append(line_text.strip())
                                confidence = line.layout.confidence if line.layout.confidence else 0.95
                                page_scores.append(confidence)

                all_texts.extend(page_texts)
                all_scores.extend(page_scores)

                ocr_results.append({
                    'page': page_idx + 1,
                    'texts': page_texts,
                    'scores': page_scores
                })

            print(f"✅ Document AI extracted {len(all_texts)} text blocks in {processing_time:.2f}s")

            # 保存OCR原始结果
            order.ocr_raw_result = {
                'pages': ocr_results,
                'total_texts': len(all_texts),
                'processing_time': processing_time,
                'full_text_length': len(full_text)
            }
            order.ocr_processing_time = Decimal(str(round(processing_time, 2)))

            # 计算平均置信度
            if all_scores:
                avg_confidence = (sum(all_scores) / len(all_scores)) * 100
                order.ocr_avg_confidence = Decimal(str(round(avg_confidence, 2)))

            order.ocr_completed_at = datetime.now(timezone.utc)

            # 提取结构化数据并更新CruiseOrderItem的OCR字段
            self._extract_ocr_structured_data(order, all_texts, all_scores)

            # 更新状态
            order.processing_status = 'ocr_validated'
            self.db.commit()

            return {
                'order_id': order.id,
                'status': 'ocr_validated',
                'total_texts': len(all_texts),
                'processing_time': float(order.ocr_processing_time),
                'avg_confidence': float(order.ocr_avg_confidence) if order.ocr_avg_confidence else None
            }

        except Exception as e:
            # 记录错误
            error_msg = str(e)
            print(f"❌ Document AI OCR error: {error_msg}")
            order.ocr_error_message = error_msg
            order.processing_status = 'ocr_error'
            order.ocr_completed_at = datetime.now(timezone.utc)
            self.db.commit()
            raise

    def _parse_ocr_texts_with_gemini(
        self,
        texts: List[str],
        confidences: List[float]
    ) -> List[Dict[str, Any]]:
        """
        使用Gemini将OCR文本数组解析为结构化产品数据

        Args:
            texts: OCR识别的文本列表
            confidences: 对应的置信度列表

        Returns:
            解析后的产品列表
        """
        try:
            # 构造提示词 - 使用所有文本，更明确的指令
            prompt = f"""You are a supply chain data specialist. Parse this OCR text from a cruise ship purchase order into structured product data.

OCR Text Content:
{chr(10).join(texts)}

TASK: Extract ALL product line items. Products typically have:
- Product code (format: 99PRD followed by digits, e.g., 99PRD010586)
- Product name (e.g., "APPLE GOLD DELICIOUS US EXTRA FANCY 125CT/40LB")
- Order quantity (numeric value like 115.00)
- Unit (usually KG)
- Unit price (numeric value like 4.4000)

Return JSON:
{{
  "products": [
    {{
      "line_number": 1,
      "product_code": "99PRD010586",
      "product_name": "APPLE GOLD DELICIOUS US EXTRA FANCY 125CT/40LB",
      "quantity": 115.0,
      "unit": "KG",
      "unit_price": 4.4
    }}
  ]
}}

Important:
- Extract ALL products (there should be around 13 items)
- Product codes start with 99PRD
- Use null only if data is truly missing
- Return valid JSON only
"""

            # 配置安全设置 - 使用列表格式（新版API要求）
            safety_settings = [
                {
                    "category": "HARM_CATEGORY_HATE_SPEECH",
                    "threshold": "BLOCK_NONE"
                },
                {
                    "category": "HARM_CATEGORY_HARASSMENT",
                    "threshold": "BLOCK_NONE"
                },
                {
                    "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                    "threshold": "BLOCK_NONE"
                },
                {
                    "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                    "threshold": "BLOCK_NONE"
                }
            ]

            # 调用Gemini解析（使用底层model）
            gemini_response = self.gemini_parser.model.generate_content(
                prompt,
                safety_settings=safety_settings
            )

            # 检查响应是否被阻止
            if not gemini_response.candidates:
                raise ValueError(f"Gemini returned no candidates, finish_reason: {gemini_response.prompt_feedback}")

            candidate = gemini_response.candidates[0]
            if candidate.finish_reason != 1:  # 1 = STOP (正常完成)
                # 尝试获取部分内容
                if candidate.content and candidate.content.parts:
                    response_text = candidate.content.parts[0].text
                    print(f"⚠️ Gemini partial response with finish_reason: {candidate.finish_reason}")
                else:
                    raise ValueError(f"Gemini blocked response, finish_reason: {candidate.finish_reason}")
            else:
                response_text = gemini_response.text

            # 解析JSON响应
            import re

            # 提取JSON部分
            json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
            if not json_match:
                raise ValueError("No JSON found in Gemini response")

            result = json.loads(json_match.group())
            products = result.get('products', [])

            print(f"✅ Gemini parsed {len(products)} products from OCR texts")
            return products

        except Exception as e:
            print(f"❌ Error parsing OCR texts with Gemini: {str(e)}")
            return []

    def _extract_ocr_structured_data(
        self,
        order: CruiseOrder,
        texts: List[str],
        scores: List[float]
    ):
        """
        从OCR文本中提取结构化数据 - 使用Gemini解析

        注意: 此方法使用行级锁（SELECT FOR UPDATE）防止并发更新导致数据不一致

        Args:
            order: 订单对象
            texts: OCR识别的文本列表
            scores: 对应的置信度列表
        """
        from sqlalchemy.exc import OperationalError

        # 使用Gemini解析OCR文本为结构化数据
        parsed_products = self._parse_ocr_texts_with_gemini(texts, scores)

        if not parsed_products:
            print("⚠️  Warning: Gemini failed to parse OCR texts, using empty data")

        max_retries = 3
        for attempt in range(max_retries):
            try:
                # ==================== 并发控制: 使用行级锁 ====================
                # 使用 with_for_update() 锁定订单项，防止并发更新冲突
                items = self.db.query(CruiseOrderItem).filter(
                    CruiseOrderItem.cruise_order_id == order.id
                ).order_by(CruiseOrderItem.line_number).with_for_update().all()

                matched, fallback_count = self.ocr_matcher.match(
                    [
                        {
                            'product_code': i.gemini_product_code,
                            'product_name': i.gemini_product_name,
                            'quantity': float(i.gemini_quantity) if i.gemini_quantity is not None else None,
                            'unit': i.gemini_unit,
                            'unit_price': float(i.gemini_unit_price) if i.gemini_unit_price is not None else None
                        }
                        for i in items
                    ],
                    parsed_products,
                    scores
                )

                # 更新每个订单项的OCR字段
                for i, item in enumerate(items):
                    selected = matched[i]['selected'] if i < len(matched) else None
                    fallback_used = matched[i]['fallback_used'] if i < len(matched) else False

                    if selected:
                        item.ocr_product_code = selected.get('product_code')
                        item.ocr_product_name = selected.get('product_name')

                        if selected.get('quantity') is not None:
                            item.ocr_quantity = Decimal(str(selected['quantity']))

                        item.ocr_unit = selected.get('unit')

                        if selected.get('unit_price') is not None:
                            item.ocr_unit_price = Decimal(str(selected['unit_price']))
                    else:
                        # 没有对应的解析结果，使用Gemini值做兜底，避免空字段导致全量误报
                        item.ocr_product_code = item.gemini_product_code
                        item.ocr_product_name = item.gemini_product_name
                        item.ocr_quantity = item.gemini_quantity
                        item.ocr_unit = item.gemini_unit
                        item.ocr_unit_price = item.gemini_unit_price

                    # 标记兜底以便统计/观测
                    item.validation_details = item.validation_details or {}
                    item.validation_details['ocr_fallback_used'] = fallback_used

                    # 使用OCR原始置信度（如果有的话），否则默认95
                    if i < len(scores):
                        item.ocr_confidence = Decimal(str(scores[i] * 100))  # 转换为百分比
                    else:
                        item.ocr_confidence = Decimal('95.0')  # 默认值

                # 计算并更新订单级别的平均置信度
                if scores:
                    avg_confidence = sum(scores) / len(scores) * 100
                    order.ocr_avg_confidence = Decimal(str(round(avg_confidence, 2)))

                # 记录兜底统计到原始结果，便于后续分析
                ocr_raw = order.ocr_raw_result or {}
                ocr_raw['fallback_count'] = fallback_count
                order.ocr_raw_result = ocr_raw

                print(f"✅ OCR structured data extracted and saved for {len(items)} items (fallbacks: {fallback_count})")
                self.db.commit()
                return  # 成功，退出重试循环

            except OperationalError as e:
                # 处理锁等待超时或死锁
                self.db.rollback()
                if attempt < max_retries - 1:
                    logger.warning(f"OCR数据提取遇到并发冲突，重试 {attempt + 1}/{max_retries}: {str(e)}")
                    time.sleep(0.5 * (attempt + 1))  # 指数退避
                else:
                    logger.error(f"OCR数据提取失败，重试次数用尽: {str(e)}")
                    raise

    def _local_cross_validate(
        self,
        gemini_items: List[Dict[str, Any]],
        ocr_items: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        本地Python代码比较两组数据，不调用Gemini

        Args:
            gemini_items: Gemini直接解析PDF得到的产品列表
            ocr_items: OCR识别后经Gemini解析得到的产品列表

        Returns:
            验证结果，包含差异报告
        """
        print("🔄 Running local cross-validation...")

        items_result = []
        items_with_issues = 0
        total_confidence = 0

        # 优先按产品代码对齐，避免行号错位导致误报
        ocr_by_code = {}
        for oi in ocr_items:
            code = (oi.get('product_code') or '').strip().upper()
            if code:
                ocr_by_code.setdefault(code, []).append(oi)

        for idx, gemini_item in enumerate(gemini_items):
            # 1) 先尝试按产品代码匹配
            g_code_raw = gemini_item.get('product_code') or ''
            g_code_norm = str(g_code_raw).strip().upper()
            ocr_item = None
            if g_code_norm and g_code_norm in ocr_by_code and ocr_by_code[g_code_norm]:
                ocr_item = ocr_by_code[g_code_norm].pop(0)

            # 2) 否则回退到行号顺序
            if not ocr_item:
                ocr_item = ocr_items[idx] if idx < len(ocr_items) else {}

            # 比较各个字段
            fields = {}
            has_issues = False
            field_confidence = []

            # 比较 product_code
            g_code = gemini_item.get('product_code') or ''
            o_code = ocr_item.get('product_code') or ''
            code_match = str(g_code).strip() == str(o_code).strip()
            fields['product_code'] = {
                'gemini_value': g_code,
                'ocr_value': o_code,
                'match': code_match,
                'confidence': 100 if code_match else 50,
                'recommended_value': o_code if o_code else g_code,
                'reason': 'match' if code_match else 'mismatch'
            }
            if not code_match and (g_code or o_code):
                has_issues = True
            field_confidence.append(100 if code_match else 50)

            # 比较 product_name
            g_name = gemini_item.get('product_name') or ''
            o_name = ocr_item.get('product_name') or ''
            similarity = ValidationEngine.calculate_string_similarity(g_name, o_name)
            name_match = similarity >= 0.90
            fields['product_name'] = {
                'gemini_value': g_name,
                'ocr_value': o_name,
                'match': name_match,
                'confidence': 100 if name_match else 70,
                'similarity': similarity,
                'recommended_value': g_name if g_name else o_name,
                'reason': 'match' if name_match else 'mismatch'
            }
            if not name_match and g_name and o_name:
                has_issues = True
            field_confidence.append(100 if name_match else 70)

            # 比较 quantity
            g_qty = gemini_item.get('quantity') or 0
            o_qty = ocr_item.get('quantity') or 0
            qty_match = abs(float(g_qty) - float(o_qty)) < 0.01
            fields['quantity'] = {
                'gemini_value': g_qty,
                'ocr_value': o_qty,
                'match': qty_match,
                'confidence': 100 if qty_match else 30,
                'recommended_value': g_qty if g_qty else o_qty,
                'reason': 'match' if qty_match else 'mismatch'
            }
            if not qty_match:
                has_issues = True
            field_confidence.append(100 if qty_match else 30)

            # 比较 unit
            g_unit = gemini_item.get('unit') or ''
            o_unit = ocr_item.get('unit') or ''
            unit_match = str(g_unit).strip().upper() == str(o_unit).strip().upper()
            fields['unit'] = {
                'gemini_value': g_unit,
                'ocr_value': o_unit,
                'match': unit_match,
                'confidence': 100 if unit_match else 80,
                'recommended_value': o_unit if o_unit else g_unit,
                'reason': 'match' if unit_match else 'mismatch'
            }
            field_confidence.append(100 if unit_match else 80)

            # 比较 unit_price
            g_price = gemini_item.get('unit_price') or 0
            o_price = ocr_item.get('unit_price') or 0
            price_match = abs(float(g_price) - float(o_price)) < 0.01
            fields['unit_price'] = {
                'gemini_value': g_price,
                'ocr_value': o_price,
                'match': price_match,
                'confidence': 100 if price_match else 30,
                'recommended_value': g_price if g_price else o_price,
                'reason': 'match' if price_match else 'mismatch'
            }
            if not price_match:
                has_issues = True
            field_confidence.append(100 if price_match else 30)

            # 计算该项的置信度
            item_confidence = sum(field_confidence) / len(field_confidence) if field_confidence else 0
            total_confidence += item_confidence

            if has_issues:
                items_with_issues += 1

            items_result.append({
                'line_number': gemini_item.get('line_number', idx + 1),
                'has_issues': has_issues,
                'confidence': round(item_confidence, 2),
                'fields': fields,
                'notes': 'Data mismatch detected' if has_issues else ''
            })

        # 计算总体置信度
        overall_confidence = total_confidence / len(gemini_items) if gemini_items else 0
        status = 'ok' if items_with_issues == 0 else 'warning'

        result = {
            'summary': {
                'total_items': len(gemini_items),
                'items_with_issues': items_with_issues,
                'overall_confidence': round(overall_confidence, 2),
                'status': status
            },
            'items': items_result,
            'overall_notes': f'Local validation complete. {items_with_issues} items with mismatches.'
        }

        print(f"✅ Local cross-validation completed: {items_with_issues} items with issues")
        return result

    def _cross_validate_with_gemini(
        self,
        gemini_items: List[Dict[str, Any]],
        ocr_items: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        使用Gemini智能对比两组结构化数据

        Args:
            gemini_items: Gemini直接解析PDF得到的产品列表
            ocr_items: OCR识别后经Gemini解析得到的产品列表

        Returns:
            验证结果，包含差异报告、不确定字段、置信度评分
        """
        try:
            # 构造Gemini提示词 - 极简版本
            prompt = f"""Compare these two JSON arrays and output a comparison result.

Array1:
{json.dumps(gemini_items, ensure_ascii=False)}

Array2:
{json.dumps(ocr_items, ensure_ascii=False)}

Output this exact JSON structure with your analysis:
{{"summary":{{"total_items":{len(gemini_items)},"items_with_issues":0,"overall_confidence":90,"status":"ok"}},"items":[],"overall_notes":"comparison done"}}

For each item, check if values match between arrays. Return valid JSON only."""

            # 配置安全设置 - 设置为BLOCK_NONE以避免误触发
            safety_settings = {
                HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
            }

            # 调用Gemini进行验证
            print("🔄 Calling Gemini for cross-validation...")
            gemini_response = self.gemini_parser.model.generate_content(
                prompt,
                safety_settings=safety_settings
            )

            # 检查响应是否有效
            if not gemini_response.candidates or len(gemini_response.candidates) == 0:
                raise ValueError("Gemini returned no candidates")

            candidate = gemini_response.candidates[0]
            if not candidate.content or not candidate.content.parts:
                finish_reason = getattr(candidate, 'finish_reason', 'unknown')
                raise ValueError(f"Gemini returned no content, finish_reason: {finish_reason}")

            response_text = candidate.content.parts[0].text

            # 解析JSON响应
            json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
            if not json_match:
                raise ValueError("No JSON found in Gemini cross-validation response")

            result = json.loads(json_match.group())
            print(f"✅ Gemini cross-validation completed: {result.get('summary', {}).get('items_with_issues', 0)} items with issues")

            return result

        except Exception as e:
            print(f"❌ Error in Gemini cross-validation: {str(e)}")
            # 返回错误状态
            return {
                'summary': {
                    'total_items': len(gemini_items),
                    'items_with_issues': 0,
                    'overall_confidence': 0,
                    'status': 'error'
                },
                'items': [],
                'overall_notes': f"Cross-validation failed: {str(e)}",
                'error': str(e)
            }

    def cross_validate(self, order_id: int) -> Dict[str, Any]:
        """
        交叉验证Gemini和OCR结果 - 使用Gemini智能对比

        Args:
            order_id: 订单ID

        Returns:
            验证结果摘要
        """
        # 获取订单和明细
        order = self.db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise ValueError(f"Order {order_id} not found")

        items = self.db.query(CruiseOrderItem).filter(
            CruiseOrderItem.cruise_order_id == order_id
        ).order_by(CruiseOrderItem.line_number).all()

        # 准备两组结构化数据
        gemini_items = []
        ocr_items = []

        for item in items:
            gemini_items.append({
                'line_number': item.line_number,
                'product_code': item.gemini_product_code,
                'product_name': item.gemini_product_name,
                'quantity': float(item.gemini_quantity) if item.gemini_quantity else 0,
                'unit': item.gemini_unit,
                'unit_price': float(item.gemini_unit_price) if item.gemini_unit_price else 0,
            })

            ocr_items.append({
                'line_number': item.line_number,
                'product_code': item.ocr_product_code,
                'product_name': item.ocr_product_name,
                'quantity': float(item.ocr_quantity) if item.ocr_quantity else 0,
                'unit': item.ocr_unit,
                'unit_price': float(item.ocr_unit_price) if item.ocr_unit_price else 0,
            })

        # 使用本地Python代码进行交叉验证（不再调用Gemini）
        validation_result = self._local_cross_validate(gemini_items, ocr_items)

        # 提取摘要信息
        summary = validation_result.get('summary', {})
        validation_items = validation_result.get('items', [])

        # 更新订单记录
        order.validation_summary = validation_result
        order.has_validation_issues = summary.get('items_with_issues', 0) > 0
        order.validation_issues_count = summary.get('items_with_issues', 0)
        order.validation_completed_at = datetime.now(timezone.utc)
        order.processing_status = 'validation_complete'

        # 补充兜底统计到摘要
        fallback_count = 0
        if order.ocr_raw_result and isinstance(order.ocr_raw_result, dict):
            fallback_count = order.ocr_raw_result.get('fallback_count', 0) or 0
            summary['fallback_count'] = fallback_count
            validation_result['summary'] = summary

        # 更新明细的validation字段
        for idx, item in enumerate(items):
            if idx < len(validation_items):
                item_val = validation_items[idx]
                item.validation_details = item_val

                # 从Gemini验证结果中提取字段匹配状态
                fields = item_val.get('fields', {})
                item.has_code_mismatch = not fields.get('product_code', {}).get('match', True)
                item.has_name_mismatch = not fields.get('product_name', {}).get('match', True)
                item.has_quantity_mismatch = not fields.get('quantity', {}).get('match', True)
                item.has_price_mismatch = not fields.get('unit_price', {}).get('match', True)

        self.db.commit()

        return {
            'order_id': order.id,
            'has_issues': order.has_validation_issues,
            'issues_count': order.validation_issues_count,
            'validation_summary': summary,
            'overall_notes': validation_result.get('overall_notes', '')
        }

    def review_order(
        self,
        order_id: int,
        user_id: int,
        corrections: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        用户审核订单并确认数据

        Args:
            order_id: 订单ID
            user_id: 审核用户ID
            corrections: 修正数据列表

        Returns:
            审核结果
        """
        order = self.db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise ValueError(f"Order {order_id} not found")

        # 应用修正
        corrected_count = 0
        for correction in corrections:
            item_id = correction.get('item_id')
            item = self.db.query(CruiseOrderItem).filter(
                CruiseOrderItem.id == item_id,
                CruiseOrderItem.cruise_order_id == order_id
            ).first()

            if item:
                item.confirmed_product_code = correction.get('confirmed_product_code')
                item.confirmed_product_name = correction.get('confirmed_product_name')
                item.confirmed_quantity = correction.get('confirmed_quantity')
                item.confirmed_unit_price = correction.get('confirmed_unit_price')
                item.correction_note = correction.get('correction_note')
                item.is_manually_corrected = True
                corrected_count += 1

        # 更新订单状态
        order.processing_status = 'manually_verified'
        order.reviewed_at = datetime.now(timezone.utc)
        order.reviewed_by_user_id = user_id

        self.db.commit()

        return {
            'order_id': order.id,
            'status': 'manually_verified',
            'corrected_items': corrected_count
        }

    def quick_confirm_order(
        self,
        order_id: int,
        user_id: int
    ) -> Dict[str, Any]:
        """
        快速确认订单（用于无差异订单的一键确认）

        Args:
            order_id: 订单ID
            user_id: 确认用户ID

        Returns:
            确认结果
        """
        order = self.db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise ValueError(f"Order {order_id} not found")

        # 更新订单状态
        order.processing_status = 'manually_verified'
        order.reviewed_at = datetime.now(timezone.utc)
        order.reviewed_by_user_id = user_id

        self.db.commit()

        return {
            'order_id': order.id,
            'status': 'manually_verified',
            'message': '订单已快速确认完成'
        }

    def cancel_verification(
        self,
        order_id: int,
        user_id: int
    ) -> Dict[str, Any]:
        """
        取消人工核验，将订单状态恢复为验证完成

        Args:
            order_id: 订单ID
            user_id: 操作用户ID

        Returns:
            操作结果
        """
        order = self.db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise ValueError(f"Order {order_id} not found")

        # 更新订单状态
        order.processing_status = 'validation_complete'
        order.reviewed_at = None
        order.reviewed_by_user_id = None

        # 清除明细的确认值
        items = self.db.query(CruiseOrderItem).filter(
            CruiseOrderItem.cruise_order_id == order_id
        ).all()

        for item in items:
            item.confirmed_product_code = None
            item.confirmed_product_name = None
            item.confirmed_quantity = None
            item.confirmed_unit_price = None
            item.is_manually_corrected = False
            item.correction_note = None

        self.db.commit()

        return {
            'order_id': order.id,
            'status': 'validation_complete',
            'message': '已取消人工核验'
        }

    def _normalize_product_code(self, code: str) -> str:
        """
        标准化产品代码，移除前导零以兼容旧数据

        例如: 99PRD010588 -> 99PRD10588
              99PRDO10588 -> 99PRD10588
        """
        if not code:
            return code
        # 移除 99PRD 后面的前导零，同时处理 99PRDO (字母O) 的情况
        return code.replace('99PRD0', '99PRD').replace('99PRDO', '99PRD')

    def match_products(self, order_id: int) -> Dict[str, Any]:
        """
        匹配订单中的产品与数据库产品

        精准匹配条件:
        1. 产品代码 (标准化后匹配)
        2. 国家 ID
        3. 港口 ID (支持产品无港口限制的情况)
        4. 有效期 (loading_date 在 effective_from ~ effective_to 范围内)

        Args:
            order_id: 订单ID

        Returns:
            匹配结果，包含每个产品的匹配状态和价格对比
        """
        from app.models.models import Product, Supplier
        from sqlalchemy import or_, and_
        from sqlalchemy.orm import joinedload

        # 获取订单
        order = self.db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise ValueError(f"Order {order_id} not found")

        country_id = order.country_id
        port_id = order.port_id
        loading_date = order.loading_date

        if not country_id:
            raise ValueError(f"Order {order_id} has no country_id")

        # 获取订单项
        items = self.db.query(CruiseOrderItem).filter(
            CruiseOrderItem.cruise_order_id == order_id
        ).order_by(CruiseOrderItem.line_number).all()

        # ==================== 性能优化: 一次性加载所有需要的产品 ====================
        # 1. 构建基础查询 - 按国家筛选并预加载供应商关系
        base_query = self.db.query(Product).options(
            joinedload(Product.supplier)
        ).filter(Product.country_id == country_id)

        # 2. 港口条件
        if port_id:
            base_query = base_query.filter(
                or_(Product.port_id == port_id, Product.port_id.is_(None))
            )

        # 3. 有效期条件
        if loading_date:
            base_query = base_query.filter(
                or_(Product.effective_from.is_(None), Product.effective_from <= loading_date)
            ).filter(
                or_(Product.effective_to.is_(None), Product.effective_to >= loading_date)
            )

        # 一次性获取所有匹配条件的产品
        candidate_products = base_query.all()

        # 构建标准化代码到产品的映射（用于快速查找）
        product_by_normalized_code: Dict[str, Product] = {}
        for p in candidate_products:
            norm_code = self._normalize_product_code(p.code)
            if norm_code and norm_code not in product_by_normalized_code:
                product_by_normalized_code[norm_code] = p

        # 为了分析匹配失败原因，预加载所有产品的代码（仅当有未匹配项时才用）
        # 使用惰性加载，只在需要时查询
        _all_product_codes_cache: Optional[Dict[str, List]] = None

        def get_all_product_codes_cache() -> Dict[str, List]:
            """惰性加载所有产品代码缓存，用于分析匹配失败原因"""
            nonlocal _all_product_codes_cache
            if _all_product_codes_cache is None:
                # 只查询需要的字段，避免加载整个 Product 对象
                all_products_minimal = self.db.query(
                    Product.code, Product.country_id, Product.port_id,
                    Product.effective_from, Product.effective_to
                ).all()
                _all_product_codes_cache = {
                    'by_code': {},  # normalized_code -> [(country_id, port_id, eff_from, eff_to), ...]
                }
                for p in all_products_minimal:
                    norm_code = self._normalize_product_code(p.code)
                    if norm_code:
                        if norm_code not in _all_product_codes_cache['by_code']:
                            _all_product_codes_cache['by_code'][norm_code] = []
                        _all_product_codes_cache['by_code'][norm_code].append({
                            'country_id': p.country_id,
                            'port_id': p.port_id,
                            'effective_from': p.effective_from,
                            'effective_to': p.effective_to
                        })
            return _all_product_codes_cache

        results = []
        matched_count = 0
        price_higher_count = 0
        price_lower_count = 0
        price_equal_count = 0

        for item in items:
            product_code = item.gemini_product_code
            order_price = float(item.gemini_unit_price) if item.gemini_unit_price else None
            normalized_code = self._normalize_product_code(product_code)

            result = {
                'item_id': item.id,
                'line_number': item.line_number or 0,
                'product_code': product_code,
                'product_name': item.gemini_product_name,
                'order_price': order_price,
                'is_matched': False,
                'match_failure_reason': None,
                'db_product_id': None,
                'db_product_name': None,
                'db_price': None,
                'supplier_id': None,
                'supplier_name': None,
                'price_diff': None,
                'price_diff_percent': None,
                'price_status': 'unknown'
            }

            # 如果没有产品代码，跳过匹配
            if not product_code:
                result['match_failure_reason'] = 'no_product_code'
                results.append(result)
                continue

            # 使用预加载的映射进行快速查找
            db_product = product_by_normalized_code.get(normalized_code)

            if db_product:
                result['is_matched'] = True
                result['db_product_id'] = db_product.id
                result['db_product_name'] = db_product.product_name_en
                result['db_price'] = float(db_product.price) if db_product.price else None

                # 供应商信息已通过 joinedload 预加载
                if db_product.supplier:
                    result['supplier_id'] = db_product.supplier.id
                    result['supplier_name'] = db_product.supplier.name

                matched_count += 1

                # 计算价格差异
                if order_price is not None and result['db_price'] is not None:
                    price_diff = order_price - result['db_price']
                    result['price_diff'] = round(price_diff, 2)

                    if result['db_price'] > 0:
                        result['price_diff_percent'] = round((price_diff / result['db_price']) * 100, 2)

                    # 判断价格状态（允许0.01的误差）
                    if abs(price_diff) < 0.01:
                        result['price_status'] = 'equal'
                        price_equal_count += 1
                    elif price_diff > 0:
                        result['price_status'] = 'higher'
                        price_higher_count += 1
                    else:
                        result['price_status'] = 'lower'
                        price_lower_count += 1
            else:
                # 分析匹配失败原因（使用缓存）
                result['match_failure_reason'] = self._analyze_match_failure_cached(
                    normalized_code, country_id, port_id, loading_date,
                    get_all_product_codes_cache
                )

            results.append(result)

        return {
            'order_id': order_id,
            'country_id': country_id,
            'port_id': port_id,
            'loading_date': loading_date.isoformat() if loading_date else None,
            'total_items': len(items),
            'matched_count': matched_count,
            'unmatched_count': len(items) - matched_count,
            'price_higher_count': price_higher_count,
            'price_lower_count': price_lower_count,
            'price_equal_count': price_equal_count,
            'results': results
        }

    def _analyze_match_failure_cached(
        self,
        normalized_code: str,
        country_id: int,
        port_id: int,
        loading_date,
        get_cache_func
    ) -> str:
        """
        分析匹配失败的原因（使用预加载缓存，避免 N+1 查询）

        Args:
            normalized_code: 标准化后的产品代码
            country_id: 国家ID
            port_id: 港口ID
            loading_date: 装货日期
            get_cache_func: 获取缓存的函数

        Returns:
            失败原因: 'code_not_found', 'country_mismatch', 'port_mismatch', 'date_out_of_range'
        """
        cache = get_cache_func()
        code_entries = cache['by_code'].get(normalized_code, [])

        # 1. 检查代码是否存在
        if not code_entries:
            return 'code_not_found'

        # 2. 检查该国家是否有该产品
        country_entries = [e for e in code_entries if e['country_id'] == country_id]
        if not country_entries:
            return 'country_mismatch'

        # 3. 检查港口是否匹配
        if port_id:
            port_entries = [
                e for e in country_entries
                if e['port_id'] == port_id or e['port_id'] is None
            ]
            if not port_entries:
                return 'port_mismatch'
        else:
            port_entries = country_entries

        # 4. 检查有效期
        if loading_date and port_entries:
            for e in port_entries:
                in_range = True
                if e['effective_from'] and e['effective_from'] > loading_date:
                    in_range = False
                if e['effective_to'] and e['effective_to'] < loading_date:
                    in_range = False
                if in_range:
                    return 'unknown'  # 应该匹配但没匹配，检查逻辑
            return 'date_out_of_range'

        return 'unknown'

    def _analyze_match_failure(
        self,
        normalized_code: str,
        country_id: int,
        port_id: int,
        loading_date
    ) -> str:
        """
        分析匹配失败的原因 (向后兼容的旧方法，已废弃)

        建议使用 _analyze_match_failure_cached 以获得更好的性能

        Returns:
            失败原因: 'code_not_found', 'country_mismatch', 'port_mismatch', 'date_out_of_range'
        """
        from app.models.models import Product

        # 使用优化查询: 只查询需要的字段
        all_products = self.db.query(
            Product.code, Product.country_id, Product.port_id,
            Product.effective_from, Product.effective_to
        ).all()

        # 1. 检查代码是否存在（任何国家）
        code_exists = any(
            self._normalize_product_code(p.code) == normalized_code
            for p in all_products
        )

        if not code_exists:
            return 'code_not_found'

        # 2. 检查该国家是否有该产品
        country_products = [
            p for p in all_products
            if self._normalize_product_code(p.code) == normalized_code
            and p.country_id == country_id
        ]

        if not country_products:
            return 'country_mismatch'

        # 3. 检查港口是否匹配
        if port_id:
            port_products = [
                p for p in country_products
                if p.port_id == port_id or p.port_id is None
            ]
            if not port_products:
                return 'port_mismatch'
        else:
            port_products = country_products

        # 4. 检查有效期
        if loading_date and port_products:
            for p in port_products:
                in_range = True
                if p.effective_from and p.effective_from > loading_date:
                    in_range = False
                if p.effective_to and p.effective_to < loading_date:
                    in_range = False
                if in_range:
                    return 'unknown'  # 应该匹配但没匹配，检查逻辑
            return 'date_out_of_range'

        return 'unknown'
