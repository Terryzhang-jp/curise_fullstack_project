"""
验证器基类

定义了所有验证器的统一接口和通用行为：
- 抽象验证方法
- 通用验证逻辑
- 参考数据预加载
- 批量验证支持
- 错误处理和日志记录
"""

from abc import ABC, abstractmethod
from typing import Dict, List, Any, Optional, Set
from sqlalchemy.orm import Session
import logging
from datetime import datetime

from .validation_result import ValidationResult, BatchValidationResult
from .validation_rules import ValidationRules
from .exceptions import (
    ValidationException, RequiredFieldError, FieldFormatError, 
    FieldLengthError, ForeignKeyError, UniqueConstraintError,
    BusinessRuleError
)

# 设置日志
logger = logging.getLogger(__name__)


class BaseValidator(ABC):
    """验证器基类
    
    所有具体验证器都应继承此类并实现validate_single方法。
    提供了通用的验证功能和错误处理机制。
    """
    
    def __init__(self, db: Session, table_name: Optional[str] = None):
        """
        初始化验证器
        
        Args:
            db: 数据库会话
            table_name: 表名（用于日志和错误信息）
        """
        self.db = db
        self.table_name = table_name or self.__class__.__name__.replace('Validator', '').lower()
        self.reference_data: Dict[str, Dict[str, Any]] = {}
        self.validation_rules = ValidationRules()
        self._is_reference_data_loaded = False
        
        # 验证器配置
        self.config = self._load_config()
    
    def _load_config(self) -> Dict[str, Any]:
        """加载验证器配置（子类可覆盖）"""
        return {
            'strict_mode': False,      # 严格模式：警告也会阻止保存
            'skip_warnings': False,    # 跳过警告
            'batch_size': 1000,       # 批量处理大小
            'max_errors': 100,        # 最大错误数量
            'preload_cache': True,    # 是否预加载缓存
        }
    
    @abstractmethod
    def validate_single(self, data: Dict[str, Any], row_number: Optional[int] = None) -> ValidationResult:
        """
        验证单条数据（抽象方法，子类必须实现）
        
        Args:
            data: 要验证的数据字典
            row_number: 行号（用于错误定位）
            
        Returns:
            ValidationResult: 验证结果
        """
        pass
    
    def preload_reference_data(self) -> None:
        """
        预加载参考数据（子类可覆盖）
        
        用于加载外键表数据到内存，避免N+1查询问题。
        默认实现为空，具体验证器根据需要实现。
        """
        self._is_reference_data_loaded = True
        logger.debug(f"{self.__class__.__name__}: Reference data preloaded")
    
    def validate_batch(self, data_list: List[Dict[str, Any]]) -> BatchValidationResult:
        """
        批量验证数据
        
        Args:
            data_list: 数据列表
            
        Returns:
            BatchValidationResult: 批量验证结果
        """
        start_time = datetime.now()
        logger.info(f"{self.__class__.__name__}: Starting batch validation of {len(data_list)} rows")
        
        # 预加载参考数据
        if not self._is_reference_data_loaded:
            self.preload_reference_data()
        
        # 初始化批量结果
        batch_result = BatchValidationResult(
            is_valid=True,
            total_rows=len(data_list)
        )
        
        # 逐行验证
        for index, row_data in enumerate(data_list):
            row_number = index + 1
            
            try:
                # 验证单行
                row_result = self.validate_single(row_data, row_number)
                
                # 添加到批量结果
                batch_result.add_result(row_result, row_data, row_number)
                
                # 检查是否达到最大错误数量
                if (batch_result.get_error_count() >= self.config.get('max_errors', 100) and 
                    not self.config.get('ignore_error_limit', False)):
                    logger.warning(f"Reached maximum error limit ({self.config['max_errors']}), stopping validation")
                    break
                    
            except Exception as e:
                logger.error(f"Unexpected error validating row {row_number}: {str(e)}")
                # 创建一个错误结果
                error_result = ValidationResult(is_valid=False)
                error_result.add_error(
                    field="system",
                    message=f"验证过程出现异常: {str(e)}",
                    row_number=row_number,
                    error_code="VALIDATION_EXCEPTION"
                )
                batch_result.add_result(error_result, row_data, row_number)
        
        # 记录验证统计
        end_time = datetime.now()
        duration = (end_time - start_time).total_seconds()
        
        logger.info(f"{self.__class__.__name__}: Batch validation completed in {duration:.2f}s")
        logger.info(f"Results: {batch_result.valid_rows} valid, {batch_result.error_rows} errors, "
                   f"{batch_result.warning_rows} warnings")
        
        return batch_result
    
    # 通用验证辅助方法
    def validate_required_fields(self, data: Dict[str, Any], required_fields: List[str], 
                                result: ValidationResult, row_number: Optional[int] = None) -> None:
        """验证必填字段"""
        for field in required_fields:
            value = data.get(field)
            if not self.validation_rules.is_required_field(value):
                result.add_error(
                    field=field,
                    message=f"必填字段 '{field}' 不能为空",
                    value=value,
                    row_number=row_number,
                    error_code="REQUIRED_FIELD",
                    suggestion=f"请为字段 '{field}' 提供有效值"
                )
    
    def validate_field_length(self, data: Dict[str, Any], field_configs: Dict[str, int], 
                             result: ValidationResult, row_number: Optional[int] = None) -> None:
        """验证字段长度"""
        for field, max_length in field_configs.items():
            value = data.get(field)
            if value is not None and not self.validation_rules.is_valid_string(value, max_length=max_length):
                result.add_error(
                    field=field,
                    message=f"字段 '{field}' 长度不能超过 {max_length} 个字符",
                    value=value,
                    row_number=row_number,
                    error_code="FIELD_LENGTH",
                    suggestion=f"请将字段 '{field}' 的长度控制在 {max_length} 个字符以内"
                )
    
    def validate_field_format(self, data: Dict[str, Any], format_configs: Dict[str, str], 
                             result: ValidationResult, row_number: Optional[int] = None) -> None:
        """验证字段格式"""
        for field, format_type in format_configs.items():
            value = data.get(field)
            if value is not None:
                is_valid = False
                error_message = ""
                suggestion = ""
                
                if format_type == 'email':
                    is_valid = self.validation_rules.is_valid_email(value)
                    error_message = f"字段 '{field}' 邮箱格式无效"
                    suggestion = "请输入有效的邮箱地址，如: example@company.com"
                elif format_type == 'phone':
                    is_valid = self.validation_rules.is_valid_phone(value)
                    error_message = f"字段 '{field}' 电话号码格式无效"
                    suggestion = "请输入有效的电话号码"
                elif format_type == 'date':
                    is_valid = self.validation_rules.is_valid_date(value)
                    error_message = f"字段 '{field}' 日期格式无效"
                    suggestion = "请使用 YYYY-MM-DD 格式，如: 2024-01-01"
                elif format_type == 'url':
                    is_valid = self.validation_rules.is_valid_url(value)
                    error_message = f"字段 '{field}' URL格式无效"
                    suggestion = "请输入有效的URL，如: https://example.com"
                
                if not is_valid:
                    result.add_error(
                        field=field,
                        message=error_message,
                        value=value,
                        row_number=row_number,
                        error_code="FIELD_FORMAT",
                        suggestion=suggestion
                    )
    
    def validate_foreign_keys(self, data: Dict[str, Any], fk_configs: Dict[str, Dict[str, str]], 
                             result: ValidationResult, row_number: Optional[int] = None) -> None:
        """验证外键关联"""
        for field, config in fk_configs.items():
            value = data.get(field)
            if value is not None and str(value).strip():
                reference_table = config['table']
                reference_field = config.get('field', 'name')
                is_required = config.get('required', True)
                
                # 检查参考数据是否存在
                if reference_table in self.reference_data:
                    ref_data = self.reference_data[reference_table]
                    if value not in ref_data:
                        if is_required:
                            result.add_error(
                                field=field,
                                message=f"外键 '{field}' 引用无效，在表 '{reference_table}' 中找不到值: {value}",
                                value=value,
                                row_number=row_number,
                                error_code="FOREIGN_KEY",
                                suggestion=f"请确认 '{value}' 在 {reference_table} 表中存在"
                            )
                        else:
                            result.add_warning(
                                field=field,
                                message=f"外键 '{field}' 引用建议，在表 '{reference_table}' 中未找到值: {value}",
                                value=value,
                                row_number=row_number,
                                suggestion=f"建议确认 '{value}' 在 {reference_table} 表中是否存在"
                            )
    
    def validate_unique_constraints(self, data: Dict[str, Any], unique_configs: List[List[str]], 
                                   result: ValidationResult, row_number: Optional[int] = None) -> None:
        """验证唯一性约束（子类需要具体实现数据库查询逻辑）"""
        # 这里只做基础检查，具体的数据库查询由子类实现
        for constraint_fields in unique_configs:
            values = []
            missing_fields = []
            
            for field in constraint_fields:
                value = data.get(field)
                if value is None or (isinstance(value, str) and not value.strip()):
                    missing_fields.append(field)
                else:
                    values.append(value)
            
            # 如果约束字段有缺失，跳过此约束检查
            if missing_fields:
                continue
            
            # 子类需要重写此方法来实现具体的唯一性检查
            if self._check_uniqueness_in_database(constraint_fields, values):
                if len(constraint_fields) == 1:
                    result.add_error(
                        field=constraint_fields[0],
                        message=f"字段 '{constraint_fields[0]}' 值 '{values[0]}' 已存在",
                        value=values[0],
                        row_number=row_number,
                        error_code="UNIQUE_CONSTRAINT",
                        suggestion=f"请为字段 '{constraint_fields[0]}' 提供唯一值"
                    )
                else:
                    field_value_pairs = [f"{f}='{v}'" for f, v in zip(constraint_fields, values)]
                    result.add_error(
                        field=", ".join(constraint_fields),
                        message=f"字段组合 ({', '.join(field_value_pairs)}) 已存在",
                        value=values,
                        row_number=row_number,
                        error_code="UNIQUE_CONSTRAINT",
                        suggestion=f"请修改字段组合 ({', '.join(constraint_fields)}) 的值"
                    )
    
    def _check_uniqueness_in_database(self, fields: List[str], values: List[Any]) -> bool:
        """检查数据库中的唯一性（子类必须实现）"""
        # 默认返回False，子类需要重写此方法
        return False
    
    def validate_business_rules(self, data: Dict[str, Any], result: ValidationResult, 
                              row_number: Optional[int] = None) -> None:
        """验证业务规则（子类实现具体逻辑）"""
        # 基类提供空实现，子类根据需要重写
        pass
    
    def clean_data(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """清理数据（子类可重写）"""
        cleaned = {}
        for key, value in data.items():
            if isinstance(value, str):
                # 去除首尾空格
                cleaned[key] = value.strip()
            else:
                cleaned[key] = value
        return cleaned
    
    def get_reference_value(self, table: str, key: str) -> Optional[Any]:
        """获取参考数据值"""
        return self.reference_data.get(table, {}).get(key)
    
    def has_reference_data(self, table: str) -> bool:
        """检查是否有参考数据"""
        return table in self.reference_data and len(self.reference_data[table]) > 0
    
    def get_validator_info(self) -> Dict[str, Any]:
        """获取验证器信息"""
        return {
            'validator_name': self.__class__.__name__,
            'table_name': self.table_name,
            'reference_tables': list(self.reference_data.keys()),
            'config': self.config,
            'reference_data_loaded': self._is_reference_data_loaded
        }