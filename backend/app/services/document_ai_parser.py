"""
Document AI Parser Service
Google Document AI OCR 文本提取服务

提供 PDF 文档的 OCR 文本提取功能，使用 Google Document AI API。

Author: Claude Code AI Assistant
Date: 2025-01-28
"""

import time
import logging
from typing import Dict, Any, List, Tuple, Optional
from dataclasses import dataclass
from google.cloud import documentai
from google.api_core.client_options import ClientOptions
from google.api_core.exceptions import GoogleAPIError, RetryError

from app.core.config import settings

logger = logging.getLogger(__name__)


@dataclass
class OCRResult:
    """OCR 提取结果数据类"""
    texts: List[str]
    confidences: List[float]
    pages: List[Dict[str, Any]]
    full_text: str
    processing_time: float
    avg_confidence: float


class DocumentAIParserError(Exception):
    """Document AI 解析异常基类"""
    pass


class ConfigurationError(DocumentAIParserError):
    """配置错误"""
    pass


class ProcessingError(DocumentAIParserError):
    """处理错误"""
    pass


class DocumentAIParser:
    """
    Google Document AI OCR 解析器

    负责调用 Document AI API 提取 PDF 文档中的文本内容。
    支持多页 PDF，返回结构化的文本和置信度信息。

    Usage:
        parser = DocumentAIParser()
        result = parser.parse_pdf("/path/to/document.pdf")
        print(result.texts)  # 所有提取的文本
        print(result.avg_confidence)  # 平均置信度
    """

    # 重试配置
    MAX_RETRIES = 3
    RETRY_DELAY_BASE = 2  # 秒

    def __init__(self):
        """初始化 Document AI 解析器"""
        self._validate_config()
        self._client: Optional[documentai.DocumentProcessorServiceClient] = None
        self._processor_name: Optional[str] = None

    def _validate_config(self) -> None:
        """验证 Document AI 配置"""
        if not settings.DOCUMENT_AI_PROJECT_ID:
            raise ConfigurationError(
                "DOCUMENT_AI_PROJECT_ID environment variable is not set. "
                "Please configure Google Cloud project ID."
            )
        if not settings.DOCUMENT_AI_PROCESSOR_ID:
            raise ConfigurationError(
                "DOCUMENT_AI_PROCESSOR_ID environment variable is not set. "
                "Please configure Document AI processor ID."
            )

    def _get_client(self) -> documentai.DocumentProcessorServiceClient:
        """获取或创建 Document AI 客户端 (懒加载)"""
        if self._client is None:
            location = settings.DOCUMENT_AI_LOCATION
            client_options = ClientOptions(
                api_endpoint=f"{location}-documentai.googleapis.com"
            )
            self._client = documentai.DocumentProcessorServiceClient(
                client_options=client_options
            )
            self._processor_name = self._client.processor_path(
                settings.DOCUMENT_AI_PROJECT_ID,
                location,
                settings.DOCUMENT_AI_PROCESSOR_ID
            )
            logger.info(f"Document AI client initialized for location: {location}")
        return self._client

    def parse_pdf(self, pdf_path: str) -> OCRResult:
        """
        解析 PDF 文件并提取文本

        Args:
            pdf_path: PDF 文件路径

        Returns:
            OCRResult: 包含提取文本、置信度等信息的结果对象

        Raises:
            ProcessingError: 处理失败时抛出
            ConfigurationError: 配置错误时抛出
        """
        logger.info(f"Starting Document AI OCR for: {pdf_path}")

        # 读取 PDF 文件
        try:
            with open(pdf_path, 'rb') as f:
                pdf_content = f.read()
        except IOError as e:
            raise ProcessingError(f"Failed to read PDF file: {e}")

        # 调用 Document AI 并重试
        result = self._call_document_ai_with_retry(pdf_content)

        return result

    def _call_document_ai_with_retry(self, pdf_content: bytes) -> OCRResult:
        """
        调用 Document AI API (带重试机制)

        Args:
            pdf_content: PDF 文件内容

        Returns:
            OCRResult: OCR 结果
        """
        client = self._get_client()

        # 创建请求
        raw_document = documentai.RawDocument(
            content=pdf_content,
            mime_type="application/pdf"
        )
        request = documentai.ProcessRequest(
            name=self._processor_name,
            raw_document=raw_document
        )

        last_error = None
        for attempt in range(self.MAX_RETRIES + 1):
            try:
                start_time = time.time()
                logger.info(f"Calling Document AI (attempt {attempt + 1}/{self.MAX_RETRIES + 1})...")

                result = client.process_document(request=request)
                processing_time = time.time() - start_time

                logger.info(f"Document AI completed in {processing_time:.2f}s")

                # 解析结果
                return self._parse_document_response(result.document, processing_time)

            except (GoogleAPIError, RetryError) as e:
                last_error = e
                if attempt < self.MAX_RETRIES:
                    wait_time = self.RETRY_DELAY_BASE * (2 ** attempt)
                    logger.warning(
                        f"Document AI call failed (attempt {attempt + 1}): {e}. "
                        f"Retrying in {wait_time}s..."
                    )
                    time.sleep(wait_time)
                else:
                    logger.error(f"Document AI failed after {self.MAX_RETRIES + 1} attempts: {e}")

        raise ProcessingError(f"Document AI processing failed: {last_error}")

    def _parse_document_response(
        self,
        document: documentai.Document,
        processing_time: float
    ) -> OCRResult:
        """
        解析 Document AI 响应

        Args:
            document: Document AI 返回的文档对象
            processing_time: 处理耗时

        Returns:
            OCRResult: 结构化的 OCR 结果
        """
        all_texts: List[str] = []
        all_scores: List[float] = []
        pages_data: List[Dict[str, Any]] = []

        full_text = document.text

        for page_idx, page in enumerate(document.pages):
            page_texts, page_scores = self._extract_page_content(page, full_text)

            all_texts.extend(page_texts)
            all_scores.extend(page_scores)

            pages_data.append({
                'page': page_idx + 1,
                'texts': page_texts,
                'confidences': page_scores,
                'text_count': len(page_texts)
            })

        # 计算平均置信度
        avg_confidence = 0.0
        if all_scores:
            avg_confidence = (sum(all_scores) / len(all_scores)) * 100

        logger.info(
            f"Extracted {len(all_texts)} text blocks from {len(pages_data)} pages, "
            f"avg confidence: {avg_confidence:.1f}%"
        )

        return OCRResult(
            texts=all_texts,
            confidences=all_scores,
            pages=pages_data,
            full_text=full_text,
            processing_time=processing_time,
            avg_confidence=avg_confidence
        )

    def _extract_page_content(
        self,
        page: documentai.Document.Page,
        full_text: str
    ) -> Tuple[List[str], List[float]]:
        """
        从单个页面提取文本内容

        优先提取段落级文本，如果没有段落则提取行级文本。

        Args:
            page: Document AI 页面对象
            full_text: 完整文档文本

        Returns:
            Tuple[List[str], List[float]]: (文本列表, 置信度列表)
        """
        page_texts: List[str] = []
        page_scores: List[float] = []

        # 优先提取段落
        for paragraph in page.paragraphs:
            text = self._extract_text_from_layout(paragraph.layout, full_text)
            if text:
                page_texts.append(text)
                confidence = paragraph.layout.confidence if paragraph.layout.confidence else 0.95
                page_scores.append(confidence)

        # 如果没有段落，提取行
        if not page_texts:
            for line in page.lines:
                text = self._extract_text_from_layout(line.layout, full_text)
                if text:
                    page_texts.append(text)
                    confidence = line.layout.confidence if line.layout.confidence else 0.95
                    page_scores.append(confidence)

        return page_texts, page_scores

    def _extract_text_from_layout(
        self,
        layout: documentai.Document.Page.Layout,
        full_text: str
    ) -> str:
        """
        从布局对象提取文本

        Args:
            layout: Document AI 布局对象
            full_text: 完整文档文本

        Returns:
            str: 提取的文本
        """
        text_anchor = layout.text_anchor
        if not text_anchor.text_segments:
            return ""

        extracted_text = ""
        for segment in text_anchor.text_segments:
            start_idx = int(segment.start_index) if segment.start_index else 0
            end_idx = int(segment.end_index) if segment.end_index else 0
            extracted_text += full_text[start_idx:end_idx]

        return extracted_text.strip()
