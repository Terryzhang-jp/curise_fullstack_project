"""
OcrMatcher - OCR结果与Gemini明细的匹配辅助

职责：
- 按产品代码/名称相似度对齐 OCR 结构化输出到 Gemini 明细
- 提供兜底策略（使用 Gemini 值避免空字段导致误报）
- 返回每行是否使用兜底，用于统计和可观测性
"""

from decimal import Decimal
from typing import Any, Dict, List, Optional, Tuple

from app.services.validation_engine import ValidationEngine


class OcrMatcherConfig:
    def __init__(
        self,
        name_similarity_threshold: float = 0.90,
        fallback_name_similarity: float = 0.50,
        fallback_qty_diff: Decimal = Decimal("20"),
        fallback_price_diff: Decimal = Decimal("1"),
    ):
        self.name_similarity_threshold = name_similarity_threshold
        self.fallback_name_similarity = fallback_name_similarity
        self.fallback_qty_diff = fallback_qty_diff
        self.fallback_price_diff = fallback_price_diff


class OcrMatcher:
    """
    将OCR解析出的产品行对齐到Gemini明细
    """

    def __init__(self, config: Optional[OcrMatcherConfig] = None):
        self.config = config or OcrMatcherConfig()

    def match(
        self,
        gemini_items: List[Any],
        ocr_items: List[Dict[str, Any]],
        scores: List[float],
    ) -> Tuple[List[Dict[str, Any]], int]:
        """
        对齐结果，返回每行选用的OCR数据（或兜底的Gemini数据），以及兜底行数
        """
        matched_items: List[Dict[str, Any]] = []
        fallback_count = 0

        # 按 code 建立索引
        ocr_by_code: Dict[str, List[Dict[str, Any]]] = {}
        for p in ocr_items:
            code = (p.get("product_code") or "").strip().upper()
            if code:
                ocr_by_code.setdefault(code, []).append(p)

        remaining = ocr_items.copy()

        for idx, g_item in enumerate(gemini_items):
            selected = None
            fallback_used = False

            # 1) code 精确匹配
            g_code = (g_item.get("product_code") or "").strip().upper()
            if g_code and g_code in ocr_by_code and ocr_by_code[g_code]:
                selected = ocr_by_code[g_code].pop(0)
                if selected in remaining:
                    remaining.remove(selected)

            # 2) 名称相似度匹配
            if not selected and remaining:
                best = None
                best_sim = 0.0
                for candidate in remaining:
                    sim = ValidationEngine.calculate_string_similarity(
                        g_item.get("product_name") or "", candidate.get("product_name") or ""
                    )
                    if sim > best_sim:
                        best_sim = sim
                        best = candidate
                if best and best_sim >= self.config.name_similarity_threshold:
                    selected = best
                    remaining.remove(best)

            # 3) 顺序兜底
            if not selected and remaining:
                selected = remaining.pop(0)

            # 4) 未找到则完全兜底到Gemini值
            if not selected:
                fallback_used = True
                selected = {
                    "product_code": g_item.get("product_code"),
                    "product_name": g_item.get("product_name"),
                    "quantity": g_item.get("quantity"),
                    "unit": g_item.get("unit"),
                    "unit_price": g_item.get("unit_price"),
                }

            # 5) 如果 code 一致但其他字段严重偏离，则回退到 Gemini 值
            if selected and g_code:
                name_sim = ValidationEngine.calculate_string_similarity(
                    g_item.get("product_name") or "", selected.get("product_name") or ""
                )
                qty_diff = None
                price_diff = None
                try:
                    if selected.get("quantity") is not None and g_item.get("quantity") is not None:
                        qty_diff = abs(Decimal(str(g_item["quantity"])) - Decimal(str(selected["quantity"])))
                    if selected.get("unit_price") is not None and g_item.get("unit_price") is not None:
                        price_diff = abs(
                            Decimal(str(g_item["unit_price"])) - Decimal(str(selected["unit_price"]))
                        )
                except Exception:
                    pass

                if name_sim < self.config.fallback_name_similarity and (
                    (qty_diff is not None and qty_diff > self.config.fallback_qty_diff)
                    or (price_diff is not None and price_diff > self.config.fallback_price_diff)
                ):
                    fallback_used = True
                    selected = {
                        "product_code": g_item.get("product_code"),
                        "product_name": g_item.get("product_name"),
                        "quantity": g_item.get("quantity"),
                        "unit": g_item.get("unit"),
                        "unit_price": g_item.get("unit_price"),
                    }

            matched_items.append({"selected": selected, "fallback_used": fallback_used})
            if fallback_used:
                fallback_count += 1

        return matched_items, fallback_count
