"""
ValidationEngine - 订单仓库双重解析验证引擎

功能：
- 对比Gemini和PaddleOCR的解析结果
- 计算字段级别的差异
- 标记不匹配的字段
- 生成详细的验证报告

作者: Claude Code AI Assistant
日期: 2025-11-05
"""

from typing import Dict, Any, List, Tuple, Optional
from difflib import SequenceMatcher
from decimal import Decimal
import re


class ValidationEngine:
    """
    验证引擎 - 交叉验证Gemini和PaddleOCR解析结果
    """

    # 验证阈值配置
    THRESHOLDS = {
        'quantity': Decimal('0.01'),      # 数量差异阈值 1%
        'unit_price': Decimal('0.02'),    # 价格差异阈值 2%
        'total_price': Decimal('0.02'),   # 总价差异阈值 2%
        'product_name': 0.85,             # 名称相似度阈值 85%
        'vendor_name': 0.90,              # 供应商名称相似度阈值 90%
        'address': 0.80,                  # 地址相似度阈值 80%
    }

    @classmethod
    def compare_headers(
        cls,
        gemini_header: Dict[str, Any],
        ocr_header: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        对比订单头部信息

        Args:
            gemini_header: Gemini解析的订单头部信息
            ocr_header: OCR识别的订单头部信息

        Returns:
            验证结果字典，包含每个字段的对比状态
        """
        validation_result = {
            'has_issues': False,
            'issues_count': 0,
            'fields': {}
        }

        # 关键字段列表
        header_fields = {
            'po_number': {'type': 'exact', 'weight': 'critical'},
            'vendor_name': {'type': 'similarity', 'threshold': cls.THRESHOLDS['vendor_name']},
            'vendor_address': {'type': 'similarity', 'threshold': cls.THRESHOLDS['address']},
            'ship_name': {'type': 'similarity', 'threshold': cls.THRESHOLDS['vendor_name']},
            'port_name': {'type': 'similarity', 'threshold': cls.THRESHOLDS['address']},
            'purchase_order_date': {'type': 'exact', 'weight': 'important'},
            'delivery_date': {'type': 'exact', 'weight': 'important'},
            'phone': {'type': 'exact', 'weight': 'normal'},
            'fax': {'type': 'exact', 'weight': 'normal'},
        }

        for field_name, config in header_fields.items():
            gemini_value = gemini_header.get(field_name)
            ocr_value = ocr_header.get(field_name)

            if config['type'] == 'exact':
                field_result = cls._compare_exact(gemini_value, ocr_value)
            elif config['type'] == 'similarity':
                field_result = cls._compare_similarity(
                    gemini_value,
                    ocr_value,
                    config['threshold']
                )
            else:
                field_result = {'match': True, 'status': 'unknown'}

            field_result['weight'] = config.get('weight', 'normal')
            field_result['gemini'] = gemini_value
            field_result['ocr'] = ocr_value

            validation_result['fields'][field_name] = field_result

            # 统计问题
            if not field_result['match']:
                validation_result['has_issues'] = True
                validation_result['issues_count'] += 1

        return validation_result

    @classmethod
    def compare_items(
        cls,
        gemini_items: List[Dict[str, Any]],
        ocr_items: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        对比订单明细列表

        Args:
            gemini_items: Gemini解析的产品列表
            ocr_items: OCR识别的产品列表

        Returns:
            明细验证结果
        """
        validation_result = {
            'total_items': max(len(gemini_items), len(ocr_items)),
            'gemini_count': len(gemini_items),
            'ocr_count': len(ocr_items),
            'count_match': len(gemini_items) == len(ocr_items),
            'items': [],
            'has_issues': False,
            'issues_count': 0
        }

        # 逐行对比
        max_items = max(len(gemini_items), len(ocr_items))
        for i in range(max_items):
            gemini_item = gemini_items[i] if i < len(gemini_items) else None
            ocr_item = ocr_items[i] if i < len(ocr_items) else None

            item_validation = cls._compare_single_item(gemini_item, ocr_item, i + 1)
            validation_result['items'].append(item_validation)

            if item_validation['has_mismatch']:
                validation_result['has_issues'] = True
                validation_result['issues_count'] += item_validation['mismatch_count']

        return validation_result

    @classmethod
    def _compare_single_item(
        cls,
        gemini_item: Optional[Dict[str, Any]],
        ocr_item: Optional[Dict[str, Any]],
        line_number: int
    ) -> Dict[str, Any]:
        """
        对比单个产品明细

        Args:
            gemini_item: Gemini识别的产品项
            ocr_item: OCR识别的产品项
            line_number: 行号

        Returns:
            单项验证结果
        """
        item_result = {
            'line_number': line_number,
            'has_mismatch': False,
            'mismatch_count': 0,
            'fields': {},
            'gemini_item': gemini_item,
            'ocr_item': ocr_item
        }

        # 如果一方缺失数据
        if gemini_item is None or ocr_item is None:
            item_result['has_mismatch'] = True
            item_result['mismatch_count'] = 1
            item_result['status'] = 'missing_data'
            return item_result

        # 对比各个字段
        field_configs = {
            'product_code': {'type': 'exact', 'critical': True},
            'product_name': {'type': 'similarity', 'threshold': cls.THRESHOLDS['product_name']},
            'quantity': {'type': 'numeric', 'threshold': cls.THRESHOLDS['quantity']},
            'unit': {'type': 'exact', 'critical': False},
            'unit_price': {'type': 'numeric', 'threshold': cls.THRESHOLDS['unit_price']},
            'total_price': {'type': 'numeric', 'threshold': cls.THRESHOLDS['total_price']},
        }

        for field_name, config in field_configs.items():
            gemini_value = gemini_item.get(field_name)
            ocr_value = ocr_item.get(field_name)

            if config['type'] == 'exact':
                field_result = cls._compare_exact(gemini_value, ocr_value)
            elif config['type'] == 'similarity':
                field_result = cls._compare_similarity(
                    gemini_value,
                    ocr_value,
                    config['threshold']
                )
            elif config['type'] == 'numeric':
                field_result = cls._compare_numeric(
                    gemini_value,
                    ocr_value,
                    config['threshold']
                )
            else:
                field_result = {'match': True, 'status': 'unknown'}

            field_result['critical'] = config.get('critical', False)
            field_result['gemini'] = gemini_value
            field_result['ocr'] = ocr_value

            item_result['fields'][field_name] = field_result

            if not field_result['match']:
                item_result['has_mismatch'] = True
                item_result['mismatch_count'] += 1

        return item_result

    @staticmethod
    def _compare_exact(value1: Any, value2: Any) -> Dict[str, Any]:
        """
        精确匹配对比

        Args:
            value1: 第一个值
            value2: 第二个值

        Returns:
            对比结果
        """
        # 标准化处理
        str1 = str(value1).strip() if value1 is not None else ""
        str2 = str(value2).strip() if value2 is not None else ""

        # 移除空白字符后对比
        str1_normalized = re.sub(r'\s+', '', str1).upper()
        str2_normalized = re.sub(r'\s+', '', str2).upper()

        match = str1_normalized == str2_normalized

        return {
            'match': match,
            'status': 'exact_match' if match else 'exact_mismatch',
            'original_1': str1,
            'original_2': str2,
            'normalized_1': str1_normalized,
            'normalized_2': str2_normalized
        }

    @staticmethod
    def calculate_string_similarity(str1: str, str2: str) -> float:
        """
        计算字符串相似度 (使用SequenceMatcher)

        Args:
            str1: 字符串1
            str2: 字符串2

        Returns:
            相似度 (0.0 - 1.0)
        """
        if not str1 or not str2:
            return 0.0

        # 标准化：转大写，移除多余空白
        s1 = re.sub(r'\s+', ' ', str(str1).strip().upper())
        s2 = re.sub(r'\s+', ' ', str(str2).strip().upper())

        # 使用SequenceMatcher计算相似度
        similarity = SequenceMatcher(None, s1, s2).ratio()

        return round(similarity, 4)

    @classmethod
    def _compare_similarity(
        cls,
        value1: Any,
        value2: Any,
        threshold: float = 0.85
    ) -> Dict[str, Any]:
        """
        相似度对比（用于文本字段）

        Args:
            value1: 值1
            value2: 值2
            threshold: 相似度阈值

        Returns:
            对比结果
        """
        str1 = str(value1) if value1 is not None else ""
        str2 = str(value2) if value2 is not None else ""

        similarity = cls.calculate_string_similarity(str1, str2)
        match = similarity >= threshold

        return {
            'match': match,
            'status': 'similar' if match else 'different',
            'similarity': similarity,
            'threshold': threshold,
            'original_1': str1,
            'original_2': str2
        }

    @staticmethod
    def is_numeric_mismatch(
        val1: Any,
        val2: Any,
        threshold: Decimal = Decimal('0.01')
    ) -> bool:
        """
        判断数值是否超过差异阈值

        Args:
            val1: 数值1
            val2: 数值2
            threshold: 差异阈值 (百分比)

        Returns:
            是否存在差异
        """
        try:
            num1 = Decimal(str(val1)) if val1 is not None else Decimal('0')
            num2 = Decimal(str(val2)) if val2 is not None else Decimal('0')

            # 如果两者都为0
            if num1 == 0 and num2 == 0:
                return False

            # 如果其中一个为0
            if num1 == 0 or num2 == 0:
                return True

            # 计算百分比差异
            diff_pct = abs((num1 - num2) / num1)
            return diff_pct > threshold

        except (ValueError, TypeError, ZeroDivisionError):
            return True  # 无法转换为数字时视为不匹配

    @classmethod
    def _compare_numeric(
        cls,
        value1: Any,
        value2: Any,
        threshold: Decimal = Decimal('0.01')
    ) -> Dict[str, Any]:
        """
        数值对比

        Args:
            value1: 数值1
            value2: 数值2
            threshold: 差异阈值

        Returns:
            对比结果
        """
        try:
            num1 = Decimal(str(value1)) if value1 is not None else Decimal('0')
            num2 = Decimal(str(value2)) if value2 is not None else Decimal('0')

            is_mismatch = cls.is_numeric_mismatch(num1, num2, threshold)
            match = not is_mismatch

            # 计算差异百分比
            if num1 != 0:
                diff_pct = abs((num1 - num2) / num1)
            elif num2 != 0:
                diff_pct = Decimal('1.0')  # 100%差异
            else:
                diff_pct = Decimal('0')

            return {
                'match': match,
                'status': 'numeric_match' if match else 'numeric_mismatch',
                'value_1': float(num1),
                'value_2': float(num2),
                'difference': float(num1 - num2),
                'diff_percentage': float(diff_pct),
                'threshold': float(threshold)
            }

        except (ValueError, TypeError) as e:
            return {
                'match': False,
                'status': 'conversion_error',
                'error': str(e),
                'original_1': value1,
                'original_2': value2
            }

    @classmethod
    def generate_validation_summary(
        cls,
        header_validation: Dict[str, Any],
        items_validation: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        生成完整的验证摘要

        Args:
            header_validation: 头部验证结果
            items_validation: 明细验证结果

        Returns:
            完整验证摘要
        """
        total_issues = (
            header_validation.get('issues_count', 0) +
            items_validation.get('issues_count', 0)
        )

        has_issues = (
            header_validation.get('has_issues', False) or
            items_validation.get('has_issues', False)
        )

        # 统计严重级别
        critical_issues = 0
        for field_name, field_result in header_validation.get('fields', {}).items():
            if not field_result['match'] and field_result.get('weight') == 'critical':
                critical_issues += 1

        for item in items_validation.get('items', []):
            for field_name, field_result in item.get('fields', {}).items():
                if not field_result['match'] and field_result.get('critical', False):
                    critical_issues += 1

        return {
            'has_validation_issues': has_issues,
            'total_issues_count': total_issues,
            'critical_issues_count': critical_issues,
            'header_issues': header_validation.get('issues_count', 0),
            'items_issues': items_validation.get('issues_count', 0),
            'items_count_match': items_validation.get('count_match', True),
            'gemini_items_count': items_validation.get('gemini_count', 0),
            'ocr_items_count': items_validation.get('ocr_count', 0),
            'status': 'critical' if critical_issues > 0 else ('warning' if has_issues else 'ok')
        }
