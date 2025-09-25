"""
数据处理管道

负责数据层面的验证和转换：
1. 数据类型转换和标准化
2. 基础格式验证（邮箱、电话、日期等）
3. 必需列检查
4. 数据清洗和标准化
5. 字段映射和转换
"""

import re
from datetime import datetime, date
from typing import Dict, List, Any, Optional, Union, Callable
from decimal import Decimal, InvalidOperation
import logging

from ..core.validation_result import DataValidationResult
from ..core.validation_rules import ValidationRules
from ..core.exceptions import DataValidationError

# 设置日志
logger = logging.getLogger(__name__)


class DataPipeline:
    """数据处理管道"""
    
    # 默认配置
    DEFAULT_CONFIG = {
        'strict_mode': False,           # 严格模式：类型转换失败时报错
        'auto_type_conversion': True,   # 自动类型转换
        'normalize_strings': True,      # 标准化字符串（去空格、统一大小写等）
        'validate_formats': True,       # 验证格式（邮箱、电话等）
        'remove_empty_strings': True,   # 将空字符串转为None
        'date_format': '%Y-%m-%d',      # 默认日期格式
        'datetime_format': '%Y-%m-%d %H:%M:%S',  # 默认日期时间格式
        'decimal_precision': 2,         # 小数精度
        'max_string_length': 1000,      # 最大字符串长度
    }
    
    # 数据类型转换器
    TYPE_CONVERTERS = {
        'string': lambda x: str(x).strip() if x is not None else None,
        'integer': lambda x: int(float(x)) if x is not None and str(x).strip() else None,
        'float': lambda x: float(x) if x is not None and str(x).strip() else None,
        'decimal': lambda x: Decimal(str(x)) if x is not None and str(x).strip() else None,
        'boolean': lambda x: str(x).lower() in ('true', '1', 'yes', 'y', 'on') if x is not None else None,
        'date': lambda x: datetime.strptime(str(x), '%Y-%m-%d').date() if x is not None and str(x).strip() else None,
        'datetime': lambda x: datetime.strptime(str(x), '%Y-%m-%d %H:%M:%S') if x is not None and str(x).strip() else None,
    }
    
    def __init__(self, config: Optional[Dict[str, Any]] = None):
        """
        初始化数据管道
        
        Args:
            config: 配置参数
        """
        self.config = {**self.DEFAULT_CONFIG, **(config or {})}
        self.validation_rules = ValidationRules()
        
    def validate(self, raw_data: List[Dict[str, Any]], 
                table_name: str,
                field_configs: Optional[Dict[str, Dict[str, Any]]] = None) -> DataValidationResult:
        """
        验证和清理数据
        
        Args:
            raw_data: 原始数据列表
            table_name: 目标表名
            field_configs: 字段配置信息
            
        Returns:
            DataValidationResult: 数据验证结果
        """
        logger.info(f"开始数据管道处理: {table_name}, {len(raw_data)} 行数据")
        
        # 初始化结果
        result = DataValidationResult(is_valid=True)
        
        if not raw_data:
            result.add_error(
                field="data",
                message="数据为空",
                error_code="EMPTY_DATA",
                suggestion="请提供包含数据的文件"
            )
            return result
        
        try:
            # 获取字段配置
            configs = field_configs or self._get_default_field_configs(table_name)
            
            # 处理每行数据
            clean_data = []
            transformations = []
            
            for i, row_data in enumerate(raw_data):
                row_number = i + 1
                
                # 数据已在UploadPipeline层完成映射，直接使用
                logger.debug(f"行 {row_number} 接收数据: {row_data}")
                
                # 清理单行数据
                cleaned_row, row_transformations = self._process_single_row(
                    row_data, configs, row_number, result
                )
                logger.debug(f"行 {row_number} 处理结果: {cleaned_row}")
                
                if cleaned_row is not None:
                    clean_data.append(cleaned_row)
                    transformations.extend(row_transformations)
            
            # 设置结果
            result.clean_data = clean_data
            result.transformations = list(set(transformations))  # 去重
            result.data_types = self._analyze_data_types(clean_data)
            
            # 如果有清理后的数据，验证通过
            if clean_data:
                result.data = {'processed_rows': len(clean_data), 'skipped_rows': len(raw_data) - len(clean_data)}
            
            logger.info(f"数据管道处理完成: {len(clean_data)} 行有效数据")
            
        except Exception as e:
            logger.error(f"数据管道处理失败: {str(e)}")
            result.add_error(
                field="data_processing",
                message=f"数据处理过程出现异常: {str(e)}",
                error_code="DATA_PROCESS_ERROR",
                suggestion="请检查数据格式是否正确"
            )
        
        return result
    
    def _process_single_row(self, row_data: Dict[str, Any], 
                          field_configs: Dict[str, Dict[str, Any]],
                          row_number: int,
                          result: DataValidationResult) -> tuple[Optional[Dict[str, Any]], List[str]]:
        """处理单行数据"""
        cleaned_row = {}
        transformations = []
        has_critical_error = False
        
        for field_name, field_config in field_configs.items():
            raw_value = row_data.get(field_name)
            
            try:
                # 数据转换和清理
                cleaned_value, field_transformations = self._process_field_value(
                    raw_value, field_config, field_name, row_number
                )
                
                cleaned_row[field_name] = cleaned_value
                transformations.extend(field_transformations)
                
                # 字段级验证
                field_errors = self._validate_field_value(
                    cleaned_value, field_config, field_name, row_number
                )
                
                for error in field_errors:
                    result.add_error(
                        field=error['field'],
                        message=error['message'],
                        value=error.get('value'),
                        row_number=row_number,
                        error_code=error.get('error_code'),
                        suggestion=error.get('suggestion')
                    )
                    
                    # 检查是否为关键错误
                    if field_config.get('required', False) and cleaned_value is None:
                        has_critical_error = True
                
            except Exception as e:
                logger.warning(f"字段 {field_name} 处理失败 (行{row_number}): {str(e)}")
                result.add_error(
                    field=field_name,
                    message=f"字段处理失败: {str(e)}",
                    value=raw_value,
                    row_number=row_number,
                    error_code="FIELD_PROCESS_ERROR"
                )
                
                # 设置默认值或None
                cleaned_row[field_name] = field_config.get('default_value')
                
                if field_config.get('required', False):
                    has_critical_error = True
        
        # 如果有关键错误，返回None表示跳过此行
        if has_critical_error and self.config.get('strict_mode', False):
            return None, transformations
        
        return cleaned_row, transformations
    
    def _process_field_value(self, value: Any, field_config: Dict[str, Any], 
                           field_name: str, row_number: int) -> tuple[Any, List[str]]:
        """处理单个字段值"""
        transformations = []
        
        # 处理空值
        if value is None or (isinstance(value, str) and not value.strip()):
            if self.config['remove_empty_strings']:
                return None, ['empty_to_none']
            return value, []
        
        # 获取字段类型
        field_type = field_config.get('type', 'string')
        
        try:
            # 字符串标准化
            if isinstance(value, str) and self.config['normalize_strings']:
                original_value = value
                value = value.strip()
                
                # 大小写标准化
                case_mode = field_config.get('case', None)
                if case_mode == 'upper':
                    value = value.upper()
                    transformations.append('to_uppercase')
                elif case_mode == 'lower':
                    value = value.lower()
                    transformations.append('to_lowercase')
                elif case_mode == 'title':
                    value = value.title()
                    transformations.append('to_titlecase')
                
                if original_value != value:
                    transformations.append('string_normalized')
            
            # 类型转换
            if self.config['auto_type_conversion'] and field_type != 'string':
                converted_value = self._convert_type(value, field_type, field_config)
                if converted_value != value:
                    transformations.append(f'converted_to_{field_type}')
                value = converted_value
            
            # 特殊字段处理
            value, special_transformations = self._apply_special_processing(
                value, field_config, field_name
            )
            transformations.extend(special_transformations)
            
        except Exception as e:
            if self.config.get('strict_mode', False):
                raise DataValidationError(
                    f"字段 {field_name} 值转换失败: {str(e)}", 
                    row_number=row_number
                )
            # 非严格模式下保持原值
            logger.debug(f"字段 {field_name} 转换失败，保持原值: {str(e)}")
        
        return value, transformations
    
    def _convert_type(self, value: Any, target_type: str, 
                     field_config: Dict[str, Any]) -> Any:
        """转换数据类型"""
        if value is None:
            return None
        
        try:
            if target_type in self.TYPE_CONVERTERS:
                converter = self.TYPE_CONVERTERS[target_type]
                return converter(value)
            elif target_type == 'date':
                # 自定义日期转换
                date_format = field_config.get('date_format', self.config['date_format'])
                if isinstance(value, str):
                    return datetime.strptime(value, date_format).date()
                elif isinstance(value, datetime):
                    return value.date()
                elif isinstance(value, date):
                    return value
            elif target_type == 'datetime':
                # 自定义日期时间转换
                datetime_format = field_config.get('datetime_format', self.config['datetime_format'])
                if isinstance(value, str):
                    return datetime.strptime(value, datetime_format)
                elif isinstance(value, datetime):
                    return value
            elif target_type == 'decimal':
                # 自定义小数转换
                precision = field_config.get('precision', self.config['decimal_precision'])
                decimal_value = Decimal(str(value))
                return decimal_value.quantize(Decimal('0.' + '0' * precision))
            
        except (ValueError, TypeError, InvalidOperation) as e:
            logger.debug(f"类型转换失败 {target_type}: {value} -> {str(e)}")
            raise
        
        return value
    
    def _apply_special_processing(self, value: Any, field_config: Dict[str, Any], 
                                field_name: str) -> tuple[Any, List[str]]:
        """应用特殊处理"""
        transformations = []
        
        if value is None:
            return value, transformations
        
        # 电话号码标准化
        if field_config.get('is_phone', False) and isinstance(value, str):
            # 移除常见的电话号码分隔符
            cleaned_phone = re.sub(r'[\s\-\(\)]', '', value)
            if cleaned_phone != value:
                transformations.append('phone_normalized')
            value = cleaned_phone
        
        # 邮箱标准化
        if field_config.get('is_email', False) and isinstance(value, str):
            normalized_email = value.lower().strip()
            if normalized_email != value:
                transformations.append('email_normalized')
            value = normalized_email
        
        # URL标准化
        if field_config.get('is_url', False) and isinstance(value, str):
            if not value.startswith(('http://', 'https://')):
                value = 'https://' + value
                transformations.append('url_protocol_added')
        
        # 货币代码标准化
        if field_config.get('is_currency', False) and isinstance(value, str):
            normalized_currency = value.upper().strip()
            if normalized_currency != value:
                transformations.append('currency_normalized')
            value = normalized_currency
        
        # 国家代码标准化
        if field_config.get('is_country_code', False) and isinstance(value, str):
            normalized_code = value.upper().strip()
            if normalized_code != value:
                transformations.append('country_code_normalized')
            value = normalized_code
        
        # 自定义转换函数
        custom_processor = field_config.get('custom_processor')
        if custom_processor and callable(custom_processor):
            try:
                processed_value = custom_processor(value)
                if processed_value != value:
                    transformations.append('custom_processed')
                value = processed_value
            except Exception as e:
                logger.debug(f"自定义处理器失败: {str(e)}")
        
        return value, transformations
    
    def _validate_field_value(self, value: Any, field_config: Dict[str, Any],
                            field_name: str, row_number: int) -> List[Dict[str, Any]]:
        """验证字段值"""
        errors = []
        
        # 必填字段验证
        if field_config.get('required', False):
            if not self.validation_rules.is_required_field(value):
                errors.append({
                    'field': field_name,
                    'message': f"必填字段 '{field_name}' 不能为空",
                    'value': value,
                    'error_code': 'REQUIRED_FIELD',
                    'suggestion': f"请为字段 '{field_name}' 提供有效值"
                })
                return errors  # 必填字段为空时，跳过其他验证
        
        # 如果值为空且不是必填，跳过其他验证
        if value is None:
            return errors
        
        # 字符串长度验证
        if isinstance(value, str):
            max_length = field_config.get('max_length', self.config['max_string_length'])
            if len(value) > max_length:
                errors.append({
                    'field': field_name,
                    'message': f"字段 '{field_name}' 长度超过限制 ({len(value)} > {max_length})",
                    'value': value,
                    'error_code': 'FIELD_TOO_LONG',
                    'suggestion': f"请将字段 '{field_name}' 的长度控制在 {max_length} 个字符以内"
                })
            
            min_length = field_config.get('min_length', 0)
            if len(value) < min_length:
                errors.append({
                    'field': field_name,
                    'message': f"字段 '{field_name}' 长度不足 ({len(value)} < {min_length})",
                    'value': value,
                    'error_code': 'FIELD_TOO_SHORT',
                    'suggestion': f"请确保字段 '{field_name}' 至少包含 {min_length} 个字符"
                })
        
        # 数值范围验证
        if isinstance(value, (int, float, Decimal)):
            min_value = field_config.get('min_value')
            max_value = field_config.get('max_value')
            
            if min_value is not None and value < min_value:
                errors.append({
                    'field': field_name,
                    'message': f"字段 '{field_name}' 值过小 ({value} < {min_value})",
                    'value': value,
                    'error_code': 'VALUE_TOO_SMALL',
                    'suggestion': f"请确保字段 '{field_name}' 的值不小于 {min_value}"
                })
            
            if max_value is not None and value > max_value:
                errors.append({
                    'field': field_name,
                    'message': f"字段 '{field_name}' 值过大 ({value} > {max_value})",
                    'value': value,
                    'error_code': 'VALUE_TOO_LARGE',
                    'suggestion': f"请确保字段 '{field_name}' 的值不大于 {max_value}"
                })
        
        # 格式验证
        if self.config['validate_formats'] and isinstance(value, str):
            # 邮箱格式验证
            if field_config.get('is_email', False):
                if not self.validation_rules.is_valid_email(value):
                    errors.append({
                        'field': field_name,
                        'message': f"字段 '{field_name}' 邮箱格式无效",
                        'value': value,
                        'error_code': 'INVALID_EMAIL_FORMAT',
                        'suggestion': "请输入有效的邮箱地址，如: example@company.com"
                    })
            
            # 电话格式验证
            if field_config.get('is_phone', False):
                if not self.validation_rules.is_valid_phone(value):
                    errors.append({
                        'field': field_name,
                        'message': f"字段 '{field_name}' 电话号码格式无效",
                        'value': value,
                        'error_code': 'INVALID_PHONE_FORMAT',
                        'suggestion': "请输入有效的电话号码"
                    })
            
            # URL格式验证
            if field_config.get('is_url', False):
                if not self.validation_rules.is_valid_url(value):
                    errors.append({
                        'field': field_name,
                        'message': f"字段 '{field_name}' URL格式无效",
                        'value': value,
                        'error_code': 'INVALID_URL_FORMAT',
                        'suggestion': "请输入有效的URL，如: https://example.com"
                    })
        
        # 选择列表验证
        choices = field_config.get('choices')
        if choices and value not in choices:
            errors.append({
                'field': field_name,
                'message': f"字段 '{field_name}' 值不在允许的选择中",
                'value': value,
                'error_code': 'INVALID_CHOICE',
                'suggestion': f"请选择以下值之一: {', '.join(map(str, choices))}"
            })
        
        # 正则表达式验证
        pattern = field_config.get('pattern')
        if pattern and isinstance(value, str):
            if not re.match(pattern, value):
                errors.append({
                    'field': field_name,
                    'message': f"字段 '{field_name}' 格式不符合要求",
                    'value': value,
                    'error_code': 'PATTERN_MISMATCH',
                    'suggestion': f"请确保字段 '{field_name}' 符合指定格式"
                })
        
        return errors
    
    def _analyze_data_types(self, data: List[Dict[str, Any]]) -> Dict[str, str]:
        """分析数据类型"""
        if not data:
            return {}
        
        data_types = {}
        first_row = data[0]
        
        for field_name, value in first_row.items():
            if value is None:
                # 检查其他行来确定类型
                for row in data[1:]:
                    if row.get(field_name) is not None:
                        value = row[field_name]
                        break
            
            if value is None:
                data_types[field_name] = 'null'
            elif isinstance(value, bool):
                data_types[field_name] = 'boolean'
            elif isinstance(value, int):
                data_types[field_name] = 'integer'
            elif isinstance(value, float):
                data_types[field_name] = 'float'
            elif isinstance(value, Decimal):
                data_types[field_name] = 'decimal'
            elif isinstance(value, date):
                data_types[field_name] = 'date'
            elif isinstance(value, datetime):
                data_types[field_name] = 'datetime'
            elif isinstance(value, str):
                data_types[field_name] = 'string'
            else:
                data_types[field_name] = 'unknown'
        
        return data_types
    
    def _get_default_field_configs(self, table_name: str) -> Dict[str, Dict[str, Any]]:
        """获取默认字段配置"""
        # 这里可以根据表名返回默认配置
        # 在实际实现中，这些配置应该来自配置文件或数据库
        default_configs = {
            'products': {
                'product_name_en': {'type': 'string', 'required': True, 'max_length': 100},
                'product_name_jp': {'type': 'string', 'max_length': 100},
                'code': {'type': 'string', 'max_length': 50},
                'country_name': {'type': 'string', 'required': True, 'max_length': 100},
                'category_name': {'type': 'string', 'required': True, 'max_length': 100},
                'supplier_name': {'type': 'string', 'max_length': 100},
                'port_name': {'type': 'string', 'max_length': 100},
                'unit': {'type': 'string', 'max_length': 20},
                'price': {'type': 'decimal', 'min_value': 0, 'precision': 2},
                'unit_size': {'type': 'string', 'max_length': 50},
                'pack_size': {'type': 'string', 'max_length': 50},
                'country_of_origin': {'type': 'string', 'max_length': 50},
                'brand': {'type': 'string', 'max_length': 100},
                'currency': {'type': 'string', 'max_length': 3, 'is_currency': True, 'case': 'upper'},
                'effective_from': {'type': 'date', 'required': True},
                'effective_to': {'type': 'date'},
                'status': {'type': 'boolean', 'default_value': True}
            },
            'countries': {
                'name': {'type': 'string', 'required': True, 'max_length': 100},
                'code': {'type': 'string', 'required': True, 'max_length': 3, 'is_country_code': True, 'case': 'upper'},
                'status': {'type': 'boolean', 'default_value': True}
            },
            'suppliers': {
                'name': {'type': 'string', 'required': True, 'max_length': 100},
                'country_name': {'type': 'string', 'required': True, 'max_length': 100},
                'contact': {'type': 'string', 'max_length': 100},
                'email': {'type': 'string', 'max_length': 100, 'is_email': True},
                'phone': {'type': 'string', 'max_length': 20, 'is_phone': True},
                'status': {'type': 'boolean', 'default_value': True}
            },
            'categories': {
                'name': {'type': 'string', 'required': True, 'max_length': 100},
                'code': {'type': 'string', 'max_length': 50, 'case': 'upper'},
                'description': {'type': 'string', 'max_length': 1000},
                'status': {'type': 'boolean', 'default_value': True}
            }
        }
        
        return default_configs.get(table_name, {})
    
    def _apply_column_mapping(self, row_data: Dict[str, Any], table_name: str) -> Dict[str, Any]:
        """应用列映射，将Excel列名映射为标准字段名"""
        # 直接使用内置映射表，避免循环依赖
        mapping = self._get_chinese_field_mapping(table_name)
        
        mapped_data = {}
        
        # 首先处理直接映射
        for excel_col, standard_field in mapping.items():
            if excel_col in row_data:
                mapped_data[standard_field] = row_data[excel_col]
                logger.debug(f"映射: '{excel_col}' -> '{standard_field}' = {row_data[excel_col]}")
        
        # 处理未映射的列（保持原样）
        for col, value in row_data.items():
            if col not in mapping:
                # 如果没有直接映射，尝试标准化匹配
                normalized_col = col.strip().replace('*', '').replace('(', '').replace(')', '').replace('（', '').replace('）', '').replace(' ', '').lower()
                
                found_mapping = False
                for map_col, field in mapping.items():
                    normalized_map_col = map_col.strip().replace('*', '').replace('(', '').replace(')', '').replace('（', '').replace('）', '').replace(' ', '').lower()
                    if normalized_col == normalized_map_col:
                        mapped_data[field] = value
                        logger.debug(f"标准化映射: '{col}' -> '{field}' = {value}")
                        found_mapping = True
                        break
                
                if not found_mapping:
                    # 保持原始列名
                    mapped_data[col] = value
        
        logger.debug(f"列映射结果: {mapped_data}")
        return mapped_data
    
    def _get_chinese_field_mapping(self, table_name: str) -> Dict[str, str]:
        """获取中文字段映射表"""
        mappings = {
            'categories': {
                '名称': 'name',
                '分类名称': 'name',
                '分类名称*': 'name',  # 带星号的版本
                '商品名称': 'name',
                '代码': 'code',
                '分类代码': 'code',
                '编码': 'code',
                '描述': 'description',
                '说明': 'description',
                '状态': 'status',
                '启用': 'status',
                '是否启用': 'status'
            },
            'products': {
                '产品编码': 'code',
                '产品名称(英文)*': 'product_name_en',
                '产品名称（英文）*': 'product_name_en',
                '产品名称(日文)': 'product_name_jp',
                '产品名称（日文）': 'product_name_jp',
                '国家*': 'country_name',
                '分类*': 'category_name',
                '供应商': 'supplier_name',
                '港口': 'port_name',
                '单位': 'unit',
                '价格': 'price',
                '货币': 'currency',
                '品牌': 'brand',
                '原产地': 'country_of_origin',
                '包装规格': 'pack_size',
                '单位规格': 'unit_size',
                '生效日期': 'effective_from',
                '失效日期': 'effective_to'
            },
            'suppliers': {
                '供应商名称*': 'name',
                '国家': 'country_name',
                '联系人': 'contact',
                '邮箱': 'email',
                '电话': 'phone',
                '状态': 'status'
            },
            'countries': {
                '国家名称*': 'name',
                '国家代码': 'code',
                '大陆': 'continent',
                '状态': 'status'
            }
        }
        return mappings.get(table_name, {})
    
    @classmethod
    def create_for_table(cls, table_name: str, strict_mode: bool = False) -> 'DataPipeline':
        """为特定表创建数据管道"""
        config = {'strict_mode': strict_mode}
        return cls(config)