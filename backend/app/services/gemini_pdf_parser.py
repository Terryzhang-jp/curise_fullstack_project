"""
Gemini 2.5 Flash PDF 邮轮订单解析服务
基于测试验证的代码实现，用于生产环境
"""

import os
import json
import time
import logging
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime
from pathlib import Path

# Gemini API
import google.generativeai as genai
from google.generativeai.types import HarmCategory, HarmBlockThreshold

# PDF处理
from pdf2image import convert_from_path
from PIL import Image

# SQLAlchemy
from sqlalchemy.orm import Session

# 项目内部依赖
from app.schemas.cruise_order import CruiseOrderHeader, CruiseOrderProduct
from app.core.currency_utils import normalize_currency

logger = logging.getLogger(__name__)


class GeminiPDFParser:
    """
    Gemini 2.5 Flash PDF解析器
    将PDF格式的邮轮采购订单解析为结构化数据
    """

    def __init__(self, api_key: str):
        """
        初始化Gemini解析器

        Args:
            api_key: Google AI API Key
        """
        if not api_key:
            raise ValueError("GOOGLE_API_KEY不能为空")

        genai.configure(api_key=api_key)

        # 使用Gemini 2.5 Flash（最新、最便宜、最快）
        self.model = genai.GenerativeModel(
            'gemini-2.5-flash',
            generation_config={
                "temperature": 0.1,  # 低温度保证稳定输出
                "top_p": 0.95,
                "top_k": 40,
                "max_output_tokens": 50000,  # 扩展到50K以支持大型订单（100+产品）
            },
            safety_settings={
                HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
            }
        )

        logger.info("Gemini 2.5 Flash 初始化成功 (max_output_tokens=50000)")

    def parse_cruise_order_file(
        self,
        pdf_path: str,
        country_id: int,
        port_id: int,
        db: Optional[Session] = None,
        user_id: Optional[int] = None,
        upload_id: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        解析邮轮订单PDF文件（主入口方法）
        返回与CruiseExcelParser相同格式的数据

        Args:
            pdf_path: PDF文件路径
            country_id: 国家ID
            port_id: 港口ID
            db: 数据库Session（可选，用于记录API使用量）
            user_id: 用户ID（可选）
            upload_id: 上传记录ID（可选）

        Returns:
            Dict包含解析后的订单数据：
            {
                'orders': List[CruiseOrderHeader],
                'total_orders': int,
                'total_products': int,
                'errors': List[str],
                'usage_record_id': int  # API使用记录ID（如果提供了db）
            }
        """
        file_name = os.path.basename(pdf_path)
        usage_record = None
        start_time = time.time()

        try:
            logger.info(f"开始解析PDF邮轮订单文件: {pdf_path}")

            # 步骤1: PDF转图片
            logger.info("  [1/4] 转换PDF为图片...")
            images = self._pdf_to_images(pdf_path)
            pdf_pages = len(images)
            logger.info(f"       转换完成，共{pdf_pages}页")

            # 步骤2: 构建提取Prompt
            logger.info("  [2/4] 构建提取Prompt...")
            prompt = self._build_extraction_prompt()

            # 步骤3: 调用Gemini API（返回数据和token信息）
            logger.info(f"  [3/4] 调用Gemini 2.5 Flash API (处理{len(images)}页)...")
            api_result = self._call_gemini_api(prompt, images)
            gemini_data = api_result['data']
            token_usage = api_result['token_usage']

            # 步骤4: 转换为CruiseOrderHeader格式
            logger.info("  [4/4] 转换数据格式...")
            orders = self._convert_to_cruise_order_format(gemini_data, country_id, port_id)

            processing_time = time.time() - start_time
            logger.info(f"PDF解析完成，耗时: {processing_time:.2f}秒")

            # 验证订单数据
            valid_orders, errors = self.validate_orders(orders)
            products_extracted = sum(len(order.products) for order in valid_orders)

            # 记录API使用（如果提供了db session）
            if db:
                usage_record = self._record_api_usage(
                    db=db,
                    user_id=user_id,
                    upload_id=upload_id,
                    file_name=file_name,
                    token_usage=token_usage,
                    processing_time=processing_time,
                    pdf_pages=pdf_pages,
                    products_extracted=products_extracted,
                    status="success"
                )

            return {
                'orders': valid_orders,
                'total_orders': len(valid_orders),
                'total_products': products_extracted,
                'errors': errors,
                'raw_gemini_data': gemini_data,  # 保留原始数据用于调试
                'usage_record_id': usage_record.id if usage_record else None
            }

        except Exception as e:
            processing_time = time.time() - start_time
            logger.error(f"解析PDF文件失败: {str(e)}")

            # 记录失败的API调用
            if db:
                self._record_api_usage(
                    db=db,
                    user_id=user_id,
                    upload_id=upload_id,
                    file_name=file_name,
                    processing_time=processing_time,
                    status="error",
                    error_message=str(e)
                )

            raise Exception(f"PDF解析失败: {str(e)}")

    def _pdf_to_images(self, pdf_path: str, dpi: int = 200) -> List[Image.Image]:
        """
        将PDF转换为图片列表

        Args:
            pdf_path: PDF文件路径
            dpi: 分辨率（默认200，平衡质量和速度）

        Returns:
            PIL Image对象列表
        """
        try:
            images = convert_from_path(pdf_path, dpi=dpi)
            return images
        except Exception as e:
            logger.error(f"PDF转图片失败: {str(e)}")
            raise Exception(f"PDF转图片失败，请检查文件格式: {str(e)}")

    def _build_extraction_prompt(self) -> str:
        """
        构建结构化提取Prompt
        针对邮轮采购订单的特定格式

        Returns:
            Prompt字符串
        """
        return """
Please extract ALL information from this Purchase Order PDF document (which may have MULTIPLE PAGES) and return ONLY a valid JSON object.

**CRITICAL INSTRUCTIONS:**
- This PDF may contain MULTIPLE PAGES - extract products from ALL pages
- Return ONLY the JSON object, no markdown formatting, no code blocks, no explanations
- Combine all products from all pages into a single products array

Required JSON structure:
{
  "po_number": "string (Purchase Order Number, e.g., '68007850')",
  "vendor_name": "string (Vendor company name)",
  "vendor_address": "string (full address if available)",
  "phone": "string",
  "fax": "string",
  "order_date": "string (Purchase Order Date in MM/DD/YYYY format)",
  "expected_delivery_date": "string (Expected Delivery Date in MM/DD/YYYY format)",
  "delivery_date": "string (Deliver On Date in MM/DD/YYYY format)",
  "reference_number": "string (Reference Number if available)",
  "account_number": "string (Account Number if available)",
  "delivery_location": "string",
  "vendor_currency": "string (e.g., 'USD', 'JPY')",
  "shipping_type": "string (e.g., 'CHL')",
  "ship_name": "string (look in Comments section, e.g., 'CELEBRITY SOLSTICE')",
  "destination_port": "string (look in Comments section, e.g., 'BANGKOK')",
  "loading_date": "string (LOADING DATE from Comments)",
  "comments": "string (full comments text)",
  "products": [
    {
      "product_code": "string (Product # column, e.g., '99PRD010586')",
      "product_name": "string (Product Name column)",
      "order_quantity": "number (Order Quantity column as number, not string)",
      "unit": "string (Unit column, e.g., 'KG', 'L')",
      "unit_price": "number (Unit Price column as number)",
      "extended_value": "number (Extended Value column as number)"
    }
  ]
}

**Extraction Instructions:**
1. Extract ALL products from the table - do not skip any rows
2. Product codes are in "Product #" column - PRESERVE EXACT FORMAT including leading zeros (e.g., "99PRD010586" not "99PRD10586")
3. Numbers (quantity, unit_price, extended_value) MUST be actual numbers, NOT strings
4. Look for ship name in "Comments" section (e.g., "CELEBRITY SOLSTICE : SL-0651")
5. Look for destination port in "Comments" under "FINAL DESTINATION"
6. Look for loading date in "Comments" under "LOADING DATE"
7. If a field is not found or not visible, use null
8. Preserve exact spelling and formatting from the PDF

**IMPORTANT:**
- Return ONLY the JSON object
- NO markdown code blocks (no ```json```)
- NO explanatory text before or after
- Start with { and end with }
"""

    def _call_gemini_api(self, prompt: str, images: List[Image.Image]) -> Dict[str, Any]:
        """
        调用Gemini API进行提取 (支持多页)
        实现智能重试机制：最多3次重试（共4次尝试），指数退避策略

        Args:
            prompt: 提取Prompt
            images: PDF所有页面的图片列表

        Returns:
            Dict包含:
            {
                'data': 解析后的JSON数据,
                'token_usage': {
                    'input_tokens': int,
                    'output_tokens': int,
                    'total_tokens': int,
                    'input_cost': float,
                    'output_cost': float,
                    'total_cost': float
                }
            }
        """
        import re
        import requests.exceptions

        # 重试配置
        max_retries = 3  # 最多重试3次（共4次尝试）
        base_wait_time = 2  # 基础等待时间（秒）

        # 构建多页内容: [prompt, image1, image2, ...]
        content = [prompt] + images
        logger.info(f"       正在处理 {len(images)} 页PDF...")

        # 重试循环
        for attempt in range(max_retries + 1):
            try:
                # 调用Gemini API
                api_start = time.time()
                response = self.model.generate_content(content)
                api_elapsed = time.time() - api_start

                logger.info(f"       API调用完成 (耗时{api_elapsed:.1f}秒)")

                # 提取token使用量和成本
                token_usage = {
                    'input_tokens': 0,
                    'output_tokens': 0,
                    'total_tokens': 0,
                    'input_cost': 0.0,
                    'output_cost': 0.0,
                    'total_cost': 0.0
                }

                if hasattr(response, 'usage_metadata') and response.usage_metadata:
                    usage = response.usage_metadata
                    input_tokens = usage.prompt_token_count if hasattr(usage, 'prompt_token_count') else 0
                    output_tokens = usage.candidates_token_count if hasattr(usage, 'candidates_token_count') else 0
                    total_tokens = usage.total_token_count if hasattr(usage, 'total_token_count') else (input_tokens + output_tokens)

                    # 计算成本 (Gemini 2.5 Flash定价)
                    input_cost = input_tokens * 0.075 / 1000000
                    output_cost = output_tokens * 0.30 / 1000000
                    total_cost = input_cost + output_cost

                    token_usage = {
                        'input_tokens': input_tokens,
                        'output_tokens': output_tokens,
                        'total_tokens': total_tokens,
                        'input_cost': input_cost,
                        'output_cost': output_cost,
                        'total_cost': total_cost
                    }

                    logger.info(f"       Token使用: 输入={input_tokens}, 输出={output_tokens}, 成本=${total_cost:.6f}")

                # 提取响应文本
                response_text = response.text.strip()

                # 尝试解析JSON（JSON解析错误不重试，使用fallback机制）
                try:
                    # 直接解析
                    data = json.loads(response_text)
                    product_count = len(data.get('products', []))
                    logger.info(f"       成功提取 {product_count} 个产品")

                    if product_count == 0:
                        logger.warning("未提取到任何产品，可能解析失败")

                    return {
                        'data': data,
                        'token_usage': token_usage
                    }

                except json.JSONDecodeError:
                    # 如果有markdown代码块，提取JSON部分（fallback机制，不算错误）
                    # 尝试提取 ```json ... ```
                    json_match = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', response_text, re.DOTALL)
                    if json_match:
                        json_str = json_match.group(1)
                        data = json.loads(json_str)
                        return {
                            'data': data,
                            'token_usage': token_usage
                        }

                    # 尝试提取第一个 { ... }
                    json_match = re.search(r'(\{.*\})', response_text, re.DOTALL)
                    if json_match:
                        json_str = json_match.group(1)
                        data = json.loads(json_str)
                        return {
                            'data': data,
                            'token_usage': token_usage
                        }

                    # JSON解析完全失败，记录详细信息后抛出（可能触发重试）
                    logger.error(f"无法从Gemini响应中提取有效JSON")
                    logger.error(f"响应前500字符: {response_text[:500]}")
                    logger.error(f"响应总长度: {len(response_text)} 字符")

                    # 检查是否因为token限制被截断
                    if hasattr(response, 'candidates') and response.candidates:
                        finish_reason = response.candidates[0].finish_reason
                        logger.error(f"Finish reason: {finish_reason} (2=MAX_TOKENS)")

                    raise ValueError("无法从Gemini响应中提取有效JSON")

            except Exception as e:
                # 判断是否为可重试的错误
                is_retryable = False
                error_type = type(e).__name__
                error_message = str(e)

                # 检查网络超时和连接错误（可重试）
                if isinstance(e, (requests.exceptions.Timeout, requests.exceptions.ConnectionError)):
                    is_retryable = True
                    error_type = "网络超时" if isinstance(e, requests.exceptions.Timeout) else "网络连接错误"

                # 检查HTTP状态码错误（部分可重试）
                elif hasattr(e, 'response') and hasattr(e.response, 'status_code'):
                    status_code = e.response.status_code
                    if status_code == 429:
                        is_retryable = True
                        error_type = f"API限流错误 (HTTP {status_code})"
                    elif status_code in [500, 503]:
                        is_retryable = True
                        error_type = f"服务器临时错误 (HTTP {status_code})"
                    elif status_code in [400, 401, 403]:
                        # 参数错误、认证错误，不可重试
                        is_retryable = False
                        error_type = f"请求错误 (HTTP {status_code})"

                # 检查Gemini SDK的特定错误
                elif "429" in error_message or "quota" in error_message.lower() or "rate limit" in error_message.lower():
                    is_retryable = True
                    error_type = "API配额或限流错误"
                elif "500" in error_message or "503" in error_message or "service" in error_message.lower():
                    is_retryable = True
                    error_type = "服务器临时错误"
                elif "timeout" in error_message.lower() or "connection" in error_message.lower():
                    is_retryable = True
                    error_type = "网络连接问题"

                # JSON解析错误重试策略：
                # - Gemini可能返回不完整或格式错误的JSON（特别是在token限制边缘）
                # - 重试可能获得完整的响应
                # - 限制重试次数避免无限循环
                if isinstance(e, (json.JSONDecodeError, ValueError)):
                    if "无法从Gemini响应中提取有效JSON" in error_message:
                        # 完全无法提取JSON，可以重试
                        is_retryable = True
                        error_type = "JSON提取失败（可重试）"
                    elif "finish_reason" in error_message and "2" in error_message:
                        # finish_reason=2 表示MAX_TOKENS，应该重试
                        is_retryable = True
                        error_type = "Token限制导致JSON不完整（可重试）"
                    elif attempt >= 2:
                        # 已经重试2次以上，不再重试避免浪费
                        is_retryable = False
                        error_type = "JSON解析最终失败"
                        logger.error(f"JSON解析失败已重试{attempt}次，放弃重试")
                    else:
                        # 第1-2次尝试，继续重试
                        is_retryable = True
                        error_type = "JSON格式错误（可重试）"

                # 如果是最后一次尝试或错误不可重试，直接抛出
                if attempt == max_retries or not is_retryable:
                    if attempt > 0:
                        logger.error(f"Gemini API调用最终失败，已重试{attempt}次: {error_message}")
                    else:
                        logger.error(f"Gemini API调用失败: {error_message}")
                    raise Exception(f"AI解析失败: {error_message}")

                # 计算等待时间（指数退避：2秒、4秒、8秒）
                wait_time = base_wait_time * (2 ** attempt)

                # 记录重试日志
                if "JSON" in error_type:
                    # JSON错误特殊标记，便于追踪
                    logger.warning(
                        f"🔄 JSON解析错误，准备重试 (尝试 {attempt + 1}/{max_retries + 1}): {error_type}"
                    )
                    logger.warning(f"   错误详情: {error_message[:200]}")
                else:
                    logger.warning(
                        f"Gemini API调用失败 (尝试 {attempt + 1}/{max_retries + 1}): {error_type} - {error_message}"
                    )

                logger.info(f"等待 {wait_time} 秒后重试...")

                # 等待后重试
                time.sleep(wait_time)

    def _convert_to_cruise_order_format(
        self,
        gemini_data: Dict[str, Any],
        country_id: int,
        port_id: int
    ) -> List[CruiseOrderHeader]:
        """
        将Gemini输出转换为CruiseOrderHeader格式
        确保与Excel解析器输出完全一致

        Args:
            gemini_data: Gemini API返回的原始数据
            country_id: 国家ID
            port_id: 港口ID

        Returns:
            List[CruiseOrderHeader]
        """
        try:
            # 解析交货日期
            delivery_date = self._parse_date(gemini_data.get('delivery_date'))
            if not delivery_date:
                # 尝试使用其他日期字段
                delivery_date = self._parse_date(gemini_data.get('expected_delivery_date'))
            if not delivery_date:
                delivery_date = datetime.now()

            # 解析产品列表
            products = []
            for p in gemini_data.get('products', []):
                try:
                    quantity = float(p.get('order_quantity', 0))
                    unit_price = float(p.get('unit_price', 0))
                    total_price = quantity * unit_price

                    product = CruiseOrderProduct(
                        product_id=p.get('product_code'),
                        product_name=p.get('product_name', ''),
                        quantity=quantity,
                        unit=p.get('unit'),  # 单位
                        unit_price=unit_price,
                        total_price=total_price,
                        currency=normalize_currency(gemini_data.get('vendor_currency', 'USD')),
                        item_code=p.get('product_code'),  # 产品代码
                        product_code=p.get('product_code')  # 产品代码
                    )
                    products.append(product)
                except Exception as e:
                    logger.warning(f"解析产品失败: {p.get('product_name')}, 错误: {str(e)}")
                    continue

            # 创建订单头部
            order = CruiseOrderHeader(
                po_number=gemini_data.get('po_number', ''),
                ship_name=gemini_data.get('ship_name', ''),
                ship_code=gemini_data.get('reference_number', ''),  # 使用reference_number作为ship_code
                supplier_name=gemini_data.get('vendor_name', ''),
                destination_port=gemini_data.get('destination_port', ''),
                delivery_date=delivery_date,
                currency=normalize_currency(gemini_data.get('vendor_currency', 'USD')),
                total_amount=sum(p.total_price for p in products),
                products=products
            )

            logger.info(f"转换订单成功: PO={order.po_number}, 产品数={len(products)}, 总金额={order.total_amount}")

            return [order]  # 返回列表，与Excel解析器保持一致

        except Exception as e:
            logger.error(f"转换数据格式失败: {str(e)}")
            raise Exception(f"数据格式转换失败: {str(e)}")

    def _parse_date(self, date_value: Any) -> Optional[datetime]:
        """
        解析日期值，支持多种格式

        Args:
            date_value: 日期字符串或对象

        Returns:
            datetime对象或None
        """
        if not date_value:
            return None

        try:
            if isinstance(date_value, datetime):
                return date_value
            elif isinstance(date_value, str):
                # 尝试多种日期格式
                for fmt in ['%m/%d/%Y', '%Y-%m-%d', '%Y/%m/%d', '%d/%m/%Y']:
                    try:
                        return datetime.strptime(date_value.strip(), fmt)
                    except ValueError:
                        continue
            return None
        except Exception as e:
            logger.warning(f"解析日期失败: {date_value}, 错误: {str(e)}")
            return None

    def validate_orders(self, orders: List[CruiseOrderHeader]) -> Tuple[List[CruiseOrderHeader], List[str]]:
        """
        验证订单数据
        与CruiseExcelParser保持一致

        Returns:
            Tuple[List[CruiseOrderHeader], List[str]]: (有效订单列表, 错误信息列表)
        """
        valid_orders = []
        errors = []

        for order in orders:
            order_errors = []

            # 验证必填字段
            if not order.po_number:
                order_errors.append("缺少PO号码")
            if not order.ship_name:
                order_errors.append("缺少船只名称")
            if not order.supplier_name:
                order_errors.append("缺少供应商名称")
            if not order.products:
                order_errors.append("订单没有产品")

            # 验证产品
            for i, product in enumerate(order.products):
                if not product.product_name:
                    order_errors.append(f"产品 {i+1} 缺少名称")
                if product.quantity <= 0:
                    order_errors.append(f"产品 {i+1} 数量无效")
                if product.unit_price < 0:
                    order_errors.append(f"产品 {i+1} 单价无效")

            if order_errors:
                errors.extend([f"订单 {order.po_number}: {error}" for error in order_errors])
            else:
                valid_orders.append(order)

        return valid_orders, errors

    def get_analysis_summary(self, orders: List[CruiseOrderHeader]) -> Dict[str, Any]:
        """
        获取订单分析摘要
        与CruiseExcelParser保持一致
        """
        if not orders:
            return {}

        total_orders = len(orders)
        total_products = sum(len(order.products) for order in orders)
        total_value = sum(order.total_amount for order in orders)

        # 按供应商统计
        suppliers = {}
        for order in orders:
            supplier = order.supplier_name
            if supplier not in suppliers:
                suppliers[supplier] = 0
            suppliers[supplier] += 1

        # 按船只统计
        ships = {}
        for order in orders:
            ship = order.ship_name
            if ship not in ships:
                ships[ship] = 0
            ships[ship] += 1

        # 货币统计
        currencies = {}
        for order in orders:
            currency = order.currency
            if currency not in currencies:
                currencies[currency] = 0.0
            currencies[currency] += order.total_amount

        return {
            "total_orders": total_orders,
            "total_products": total_products,
            "total_value": total_value,
            "orders_by_supplier": suppliers,
            "orders_by_ship": ships,
            "value_by_currency": currencies,
            "average_order_value": total_value / total_orders if total_orders > 0 else 0,
            "average_products_per_order": total_products / total_orders if total_orders > 0 else 0
        }

    def _record_api_usage(
        self,
        db: Session,
        user_id: Optional[int],
        upload_id: Optional[int],
        file_name: str,
        token_usage: Optional[Dict[str, Any]] = None,
        processing_time: float = 0,
        pdf_pages: int = 0,
        products_extracted: int = 0,
        status: str = "success",
        error_message: Optional[str] = None
    ):
        """
        记录Gemini API使用到数据库

        Args:
            db: 数据库Session
            user_id: 用户ID
            upload_id: 上传记录ID
            file_name: 文件名
            token_usage: Token使用信息字典
            processing_time: 处理时间（秒）
            pdf_pages: PDF页数
            products_extracted: 提取的产品数
            status: 状态（success/error）
            error_message: 错误信息

        Returns:
            GeminiAPIUsage对象
        """
        from app.models.models import GeminiAPIUsage

        # 提取token信息
        input_tokens = token_usage.get('input_tokens', 0) if token_usage else 0
        output_tokens = token_usage.get('output_tokens', 0) if token_usage else 0
        total_tokens = token_usage.get('total_tokens', 0) if token_usage else 0
        input_cost = token_usage.get('input_cost', 0.0) if token_usage else 0.0
        output_cost = token_usage.get('output_cost', 0.0) if token_usage else 0.0
        total_cost = token_usage.get('total_cost', 0.0) if token_usage else 0.0

        # 获取当前月份
        now = datetime.utcnow()
        month_year = now.strftime("%Y-%m")

        usage = GeminiAPIUsage(
            user_id=user_id,
            upload_id=upload_id,
            file_name=file_name,
            request_type="pdf_parse",
            model_name="gemini-2.5-flash",
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            total_tokens=total_tokens,
            input_cost=input_cost,
            output_cost=output_cost,
            total_cost=total_cost,
            processing_time=processing_time,
            pdf_pages=pdf_pages,
            products_extracted=products_extracted,
            status=status,
            error_message=error_message,
            month_year=month_year
        )

        db.add(usage)
        db.commit()
        db.refresh(usage)

        logger.info(
            f"✓ 记录API使用: ID={usage.id}, 文件={file_name}, "
            f"Tokens={total_tokens}, 成本=${total_cost:.6f}, 状态={status}"
        )

        return usage
