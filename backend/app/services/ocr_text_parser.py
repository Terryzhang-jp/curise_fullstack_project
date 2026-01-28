"""
OCR Text Parser Service
使用 Gemini 将 OCR 文本结构化为订单数据

将 Document AI 提取的原始文本转换为结构化的订单头部和产品明细。

Author: Claude Code AI Assistant
Date: 2025-01-28
"""

import json
import re
import time
import logging
from typing import Dict, Any, List, Optional
from dataclasses import dataclass, field
from decimal import Decimal

import google.generativeai as genai
from google.api_core.exceptions import DeadlineExceeded, ServiceUnavailable, GoogleAPIError
from requests.exceptions import ConnectionError, Timeout

from app.core.config import settings

logger = logging.getLogger(__name__)


@dataclass
class OrderHeader:
    """订单头部数据"""
    po_number: str
    order_date: Optional[str] = None
    ship_name: Optional[str] = None
    loading_date: Optional[str] = None
    destination_port: Optional[str] = None
    port_code: Optional[str] = None
    vendor_name: Optional[str] = None
    vendor_currency: Optional[str] = None
    delivery_date: Optional[str] = None
    delivery_location: Optional[str] = None
    vendor_address: Optional[str] = None
    phone: Optional[str] = None
    fax: Optional[str] = None
    reference_number: Optional[str] = None
    comments: Optional[str] = None
    # Gemini 认为重要的额外字段
    extra_fields: Dict[str, Any] = field(default_factory=dict)


@dataclass
class ProductItem:
    """产品明细数据"""
    line_number: int
    product_code: Optional[str] = None
    product_name: str = ""
    quantity: Decimal = Decimal("0")
    unit: Optional[str] = None
    unit_price: Decimal = Decimal("0")
    extended_value: Optional[Decimal] = None
    confidence: float = 0.0


@dataclass
class ParsedOrder:
    """解析后的完整订单"""
    header: OrderHeader
    products: List[ProductItem]
    raw_response: Dict[str, Any]
    processing_time: float
    gemini_extra_insights: Dict[str, Any] = field(default_factory=dict)


class OCRTextParserError(Exception):
    """OCR 文本解析异常基类"""
    pass


class GeminiAPIError(OCRTextParserError):
    """Gemini API 调用错误"""
    pass


class ParseError(OCRTextParserError):
    """解析错误"""
    pass


class OCRTextParser:
    """
    OCR 文本结构化解析器

    使用 Gemini AI 将 Document AI 提取的原始文本转换为结构化的订单数据。

    Features:
        - 提取必须字段 (po_number, products 等)
        - 允许 Gemini 自由发挥提取额外重要信息
        - 智能重试机制
        - 动态参数调整 (根据产品数量)
        - 详细的日志记录

    Usage:
        parser = OCRTextParser()
        result = parser.parse_to_order(texts, confidences)
        print(result.header.po_number)
        print(len(result.products))
    """

    # 重试配置
    MAX_RETRIES = 3
    RETRY_DELAY_BASE = 2

    # 动态参数配置
    # 每个产品约需 250 tokens，header + insights 约 1500 tokens
    TOKENS_PER_PRODUCT = 250
    BASE_OUTPUT_TOKENS = 1500
    MIN_OUTPUT_TOKENS = 4096
    MAX_OUTPUT_TOKENS = 65536  # gemini-3-flash-preview 最大支持 64K

    # Timeout 配置 (秒)
    BASE_TIMEOUT = 60  # 基础 60 秒
    TIMEOUT_PER_10_PRODUCTS = 5
    MAX_TIMEOUT = 120  # 2 分钟最大

    # Gemini 安全设置
    SAFETY_SETTINGS = [
        {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
        {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
        {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
        {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE"},
    ]

    def __init__(self):
        """初始化 Gemini 模型"""
        self._validate_config()
        self._model: Optional[genai.GenerativeModel] = None

    def _validate_config(self) -> None:
        """验证 Gemini API 配置"""
        if not settings.GOOGLE_API_KEY:
            raise OCRTextParserError(
                "GOOGLE_API_KEY environment variable is not set. "
                "Please configure Google API key for Gemini."
            )

    def _get_model(self) -> genai.GenerativeModel:
        """获取或创建 Gemini 模型 (懒加载)"""
        if self._model is None:
            genai.configure(api_key=settings.GOOGLE_API_KEY)
            # 使用 gemini-2.5-flash: 稳定快速，65536 output tokens
            # gemini-3-flash-preview 的 thinking 功能会消耗大量 tokens，不适合数据提取
            self._model = genai.GenerativeModel('gemini-2.5-flash')
            logger.info("Gemini model initialized: gemini-2.5-flash (65K output tokens)")
        return self._model

    def _estimate_product_count(self, texts: List[str]) -> int:
        """
        估算 OCR 文本中的产品数量

        通过识别常见的产品代码模式来估算:
        - 99PRD 开头的代码
        - 纯数字行 (可能是数量或价格)
        - 产品名称模式

        Args:
            texts: OCR 文本列表

        Returns:
            int: 估算的产品数量
        """
        product_patterns = [
            r'99PRD\d+',           # 产品代码模式
            r'^[A-Z]{2,}\d{5,}$',  # 其他产品代码模式
        ]

        count = 0
        seen_codes = set()

        for text in texts:
            text = text.strip()
            for pattern in product_patterns:
                if re.match(pattern, text):
                    if text not in seen_codes:
                        seen_codes.add(text)
                        count += 1
                    break

        # 如果没有找到产品代码，用文本块数量估算 (每 5-6 个文本块约 1 个产品)
        if count == 0:
            count = max(10, len(texts) // 5)

        logger.info(f"Estimated product count: {count} (from {len(texts)} text blocks)")
        return count

    def _calculate_output_tokens(self, product_count: int) -> int:
        """
        根据产品数量计算所需的 output tokens

        公式: base + (product_count * tokens_per_product)
        然后向上取整到 2 的幂次

        Args:
            product_count: 产品数量

        Returns:
            int: 所需的 output tokens
        """
        estimated = self.BASE_OUTPUT_TOKENS + (product_count * self.TOKENS_PER_PRODUCT)

        # 向上取整到 2 的幂次
        power = 1
        while power < estimated:
            power *= 2

        # 应用最小和最大限制
        result = max(self.MIN_OUTPUT_TOKENS, min(power, self.MAX_OUTPUT_TOKENS))

        logger.info(
            f"Calculated output tokens: {result} "
            f"(estimated: {estimated}, products: {product_count})"
        )
        return result

    def _calculate_timeout(self, product_count: int) -> int:
        """
        根据产品数量计算 API 超时时间

        公式: base + (product_count / 10) * timeout_per_10

        Args:
            product_count: 产品数量

        Returns:
            int: 超时时间 (秒)
        """
        timeout = self.BASE_TIMEOUT + (product_count // 10) * self.TIMEOUT_PER_10_PRODUCTS
        result = min(timeout, self.MAX_TIMEOUT)

        logger.info(f"Calculated timeout: {result}s (products: {product_count})")
        return result

    def parse_to_order(
        self,
        texts: List[str],
        confidences: Optional[List[float]] = None
    ) -> ParsedOrder:
        """
        将 OCR 文本解析为结构化订单

        Args:
            texts: OCR 提取的文本列表
            confidences: 对应的置信度列表 (可选)

        Returns:
            ParsedOrder: 结构化的订单数据

        Raises:
            ParseError: 解析失败时抛出
            GeminiAPIError: Gemini API 调用失败时抛出
        """
        if not texts:
            raise ParseError("No texts provided for parsing")

        logger.info(f"Starting OCR text parsing with {len(texts)} text blocks")

        # 估算产品数量，动态计算参数
        estimated_products = self._estimate_product_count(texts)
        max_tokens = self._calculate_output_tokens(estimated_products)
        timeout = self._calculate_timeout(estimated_products)

        # 构建提示词
        prompt = self._build_extraction_prompt(texts)

        # 调用 Gemini (使用动态参数)
        start_time = time.time()
        raw_response = self._call_gemini_with_retry(
            prompt,
            max_output_tokens=max_tokens,
            timeout=timeout
        )
        processing_time = time.time() - start_time

        # 解析响应 (传入 texts 和 confidences 用于计算真实置信度)
        parsed = self._parse_gemini_response(raw_response, texts, confidences or [])
        parsed.processing_time = processing_time
        parsed.raw_response = raw_response

        logger.info(
            f"Parsed order: PO={parsed.header.po_number}, "
            f"{len(parsed.products)} products, {processing_time:.2f}s"
        )

        return parsed

    def _build_extraction_prompt(self, texts: List[str]) -> str:
        """
        构建 Gemini 提取提示词
        """
        combined_text = "\n".join(texts)

        return f"""Parse this cruise ship purchase order OCR text. Return JSON only.

{combined_text}

HEADER FIELDS:
- po_number: from "Purchase Order #:"
- order_date: from "Purchase Order Date:"
- ship_name: from Comments section, pattern "CELEBRITY EDGE: EG-0317" -> extract "CELEBRITY EDGE"
- loading_date: from Comments "LOADING DATE: JAN 05 2026" -> keep original format
- destination_port: from Comments "FINAL DESTINATION:"
- port_code: from Comments "PORT CODE:"
- vendor_name: from Vendor section
- vendor_currency: from "Vendor Currency:"
- delivery_date: from "Expected Delivery Date:"
- vendor_address: full address under vendor name
- phone: vendor phone
- fax: vendor fax

PRODUCTS: Extract ALL items (99PRD codes)
- product_code: IMPORTANT - preserve EXACT format including leading zeros (e.g., "99PRD010588" not "99PRD10588")
- product_name, quantity (number), unit, unit_price (number)
- confidence: 85-100 based on OCR clarity. If text is blurry/unclear, use 85-90. If clear, use 95-100.

JSON format:
{{"header":{{"po_number":"","order_date":null,"ship_name":null,"loading_date":null,"destination_port":null,"port_code":null,"vendor_name":null,"vendor_currency":null,"delivery_date":null,"vendor_address":null,"phone":null,"fax":null}},"products":[{{"line_number":1,"product_code":"","product_name":"","quantity":0,"unit":"","unit_price":0,"confidence":95}}]}}"""

    def _call_gemini_with_retry(
        self,
        prompt: str,
        max_output_tokens: int = 8192,
        timeout: int = 60
    ) -> Dict[str, Any]:
        """
        调用 Gemini API (带重试机制和动态参数)

        Args:
            prompt: 提示词
            max_output_tokens: 最大输出 token 数 (动态计算)
            timeout: API 超时时间 (秒, 动态计算)

        Returns:
            Dict: 解析后的 JSON 响应
        """
        model = self._get_model()
        last_error = None

        for attempt in range(self.MAX_RETRIES + 1):
            try:
                logger.info(
                    f"Calling Gemini (attempt {attempt + 1}/{self.MAX_RETRIES + 1}, "
                    f"max_tokens={max_output_tokens}, timeout={timeout}s)..."
                )

                # 配置生成参数 - 使用动态计算的 token 限制
                generation_config = {
                    "max_output_tokens": max_output_tokens,
                    "temperature": 0.1,  # 低温度以获得一致的结构化输出
                }

                # 使用 request_options 设置超时
                response = model.generate_content(
                    prompt,
                    safety_settings=self.SAFETY_SETTINGS,
                    generation_config=generation_config,
                    request_options={"timeout": timeout}
                )

                # 检查响应
                if not response.candidates:
                    raise GeminiAPIError(
                        f"Gemini returned no candidates. Feedback: {response.prompt_feedback}"
                    )

                candidate = response.candidates[0]

                # 获取文本内容
                # finish_reason: 1=STOP(正常), 2=MAX_TOKENS(截断), 3=SAFETY, 4=RECITATION, 5=OTHER
                if candidate.finish_reason == 2:  # MAX_TOKENS
                    logger.warning(
                        f"Gemini response truncated (MAX_TOKENS). "
                        f"Consider increasing max_output_tokens (current: {max_output_tokens})"
                    )
                    # 尝试使用截断的响应
                    if candidate.content and candidate.content.parts:
                        response_text = candidate.content.parts[0].text
                    else:
                        raise GeminiAPIError("Gemini response truncated with no content")
                elif candidate.finish_reason != 1:  # 非正常完成
                    if candidate.content and candidate.content.parts:
                        response_text = candidate.content.parts[0].text
                        logger.warning(f"Gemini partial response, finish_reason: {candidate.finish_reason}")
                    else:
                        raise GeminiAPIError(
                            f"Gemini blocked response, finish_reason: {candidate.finish_reason}"
                        )
                else:
                    response_text = response.text

                logger.info(f"Gemini response length: {len(response_text)} chars")

                # 解析 JSON
                return self._extract_json(response_text)

            except (GeminiAPIError, json.JSONDecodeError) as e:
                last_error = e
                if attempt < self.MAX_RETRIES:
                    wait_time = self.RETRY_DELAY_BASE * (2 ** attempt)
                    logger.warning(
                        f"Gemini call failed (attempt {attempt + 1}): {e}. "
                        f"Retrying in {wait_time}s..."
                    )
                    time.sleep(wait_time)
                else:
                    logger.error(f"Gemini failed after {self.MAX_RETRIES + 1} attempts: {e}")

            except (DeadlineExceeded, ServiceUnavailable, GoogleAPIError) as e:
                # 超时和服务不可用可以重试，但增加超时时间
                last_error = e
                if attempt < self.MAX_RETRIES:
                    # 每次重试增加 50% 的超时时间
                    timeout = int(timeout * 1.5)
                    wait_time = self.RETRY_DELAY_BASE * (2 ** attempt)
                    logger.warning(
                        f"Gemini API error (attempt {attempt + 1}): {e}. "
                        f"Retrying with timeout={timeout}s in {wait_time}s..."
                    )
                    time.sleep(wait_time)
                else:
                    logger.error(f"Gemini API error after {self.MAX_RETRIES + 1} attempts: {e}")

            except (ConnectionError, Timeout, OSError) as e:
                # 网络错误可以重试
                last_error = e
                if attempt < self.MAX_RETRIES:
                    wait_time = self.RETRY_DELAY_BASE * (2 ** attempt)
                    logger.warning(
                        f"Network error (attempt {attempt + 1}): {e}. "
                        f"Retrying in {wait_time}s..."
                    )
                    time.sleep(wait_time)
                else:
                    logger.error(f"Network error after {self.MAX_RETRIES + 1} attempts: {e}")

            except Exception as e:
                # 其他未知异常不重试，直接抛出
                logger.error(f"Unexpected error calling Gemini: {type(e).__name__}: {e}")
                raise GeminiAPIError(f"Unexpected error: {type(e).__name__}: {e}")

        raise GeminiAPIError(f"Gemini parsing failed: {last_error}")

    def _extract_json(self, response_text: str) -> Dict[str, Any]:
        """
        从 Gemini 响应中提取 JSON

        Args:
            response_text: Gemini 响应文本

        Returns:
            Dict: 解析后的 JSON

        Raises:
            ParseError: JSON 解析失败
        """
        # 尝试直接解析
        try:
            return json.loads(response_text)
        except json.JSONDecodeError:
            pass

        # 尝试提取 JSON 块
        json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
        if json_match:
            try:
                return json.loads(json_match.group())
            except json.JSONDecodeError as e:
                raise ParseError(f"Failed to parse extracted JSON: {e}")

        raise ParseError("No valid JSON found in Gemini response")

    def _calculate_real_confidence(
        self,
        product_code: Optional[str],
        quantity: Decimal,
        unit_price: Decimal,
        ocr_texts: List[str],
        ocr_confidences: List[float]
    ) -> float:
        """
        通过反向匹配 OCR 文本块计算产品的真实置信度

        策略：
        1. 匹配 product_code 的文本块 -> 获取其 confidence (权重 30%)
        2. 匹配 quantity 的文本块 -> 获取其 confidence (权重 35%)
        3. 匹配 unit_price 的文本块 -> 获取其 confidence (权重 35%)
        4. 加权平均得到最终置信度

        Args:
            product_code: 产品代码 (如 99PRD010588)
            quantity: 数量
            unit_price: 单价
            ocr_texts: OCR 文本块列表
            ocr_confidences: 对应的置信度列表

        Returns:
            float: 0-100 的置信度分数
        """
        matched = []  # (confidence, weight)

        # 1. 匹配 product_code (权重 30%)
        if product_code:
            for text, conf in zip(ocr_texts, ocr_confidences):
                if product_code in text:
                    matched.append((conf, 0.30))
                    break

        # 2. 匹配 quantity (权重 35%)
        # 尝试多种格式匹配: "246.00", "246.0", "246"
        qty_float = float(quantity)
        qty_patterns = [
            f"{qty_float:.2f}",      # 246.00
            f"{qty_float:.1f}",      # 246.0
            f"{qty_float:.0f}",      # 246
            str(quantity),           # 原始值
        ]
        for text, conf in zip(ocr_texts, ocr_confidences):
            for pattern in qty_patterns:
                if pattern in text:
                    matched.append((conf, 0.35))
                    break
            else:
                continue
            break

        # 3. 匹配 unit_price (权重 35%)
        # 尝试多种格式: "1.7200", "1.72", "1.7"
        price_float = float(unit_price)
        price_patterns = [
            f"{price_float:.4f}",    # 1.7200
            f"{price_float:.2f}",    # 1.72
            f"{price_float:.1f}",    # 1.7
            str(unit_price),         # 原始值
        ]
        for text, conf in zip(ocr_texts, ocr_confidences):
            for pattern in price_patterns:
                if pattern in text:
                    matched.append((conf, 0.35))
                    break
            else:
                continue
            break

        # 计算加权平均
        if matched:
            total_weight = sum(w for _, w in matched)
            weighted_sum = sum(c * w for c, w in matched)
            return (weighted_sum / total_weight) * 100
        else:
            # 没有匹配到，使用 OCR 平均置信度
            return (sum(ocr_confidences) / len(ocr_confidences)) * 100 if ocr_confidences else 85.0

    def _parse_gemini_response(
        self,
        raw_response: Dict[str, Any],
        ocr_texts: List[str],
        ocr_confidences: List[float]
    ) -> ParsedOrder:
        """
        将 Gemini 响应转换为结构化对象

        Args:
            raw_response: Gemini 返回的原始 JSON
            ocr_texts: OCR 文本块列表 (用于计算真实置信度)
            ocr_confidences: OCR 置信度列表

        Returns:
            ParsedOrder: 结构化订单数据
        """
        # 解析头部
        header_data = raw_response.get('header', {})
        header = OrderHeader(
            po_number=header_data.get('po_number', 'UNKNOWN'),
            order_date=header_data.get('order_date'),
            ship_name=header_data.get('ship_name'),
            loading_date=header_data.get('loading_date'),
            destination_port=header_data.get('destination_port'),
            port_code=header_data.get('port_code'),
            vendor_name=header_data.get('vendor_name'),
            vendor_currency=header_data.get('vendor_currency'),
            delivery_date=header_data.get('delivery_date'),
            delivery_location=header_data.get('delivery_location'),
            vendor_address=header_data.get('vendor_address'),
            phone=header_data.get('phone'),
            fax=header_data.get('fax'),
            reference_number=header_data.get('reference_number'),
            comments=header_data.get('comments'),
            extra_fields={}
        )

        # 解析产品
        products_data = raw_response.get('products', [])
        products: List[ProductItem] = []

        for idx, p in enumerate(products_data):
            try:
                quantity = Decimal(str(p.get('quantity', 0) or 0))
                unit_price = Decimal(str(p.get('unit_price', 0) or 0))
                extended = p.get('extended_value')
                product_code = p.get('product_code')

                # 使用 OCR 文本块反向匹配计算真实置信度
                product_confidence = self._calculate_real_confidence(
                    product_code=product_code,
                    quantity=quantity,
                    unit_price=unit_price,
                    ocr_texts=ocr_texts,
                    ocr_confidences=ocr_confidences
                )

                product = ProductItem(
                    line_number=p.get('line_number', idx + 1),
                    product_code=product_code,
                    product_name=p.get('product_name', ''),
                    quantity=quantity,
                    unit=p.get('unit'),
                    unit_price=unit_price,
                    extended_value=Decimal(str(extended)) if extended else None,
                    confidence=product_confidence
                )
                products.append(product)
            except Exception as e:
                logger.warning(f"Failed to parse product {idx + 1}: {e}")
                continue

        # Gemini 额外洞察
        gemini_insights = raw_response.get('gemini_insights', {})

        return ParsedOrder(
            header=header,
            products=products,
            raw_response=raw_response,
            processing_time=0.0,  # 由调用方设置
            gemini_extra_insights=gemini_insights
        )
