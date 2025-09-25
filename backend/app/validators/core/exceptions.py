"""
验证系统异常定义

定义了验证系统中使用的所有异常类型：
- 基础验证异常
- 配置错误异常
- 文件处理异常
- 数据库相关异常
"""

from typing import Any, Dict, List, Optional


class ValidationException(Exception):
    """验证系统基础异常类"""
    
    def __init__(self, 
                 message: str, 
                 error_code: Optional[str] = None,
                 field: Optional[str] = None,
                 value: Any = None,
                 details: Optional[Dict[str, Any]] = None):
        """
        初始化验证异常
        
        Args:
            message: 错误消息
            error_code: 错误代码
            field: 相关字段名
            value: 导致错误的值
            details: 额外的错误详情
        """
        super().__init__(message)
        self.message = message
        self.error_code = error_code
        self.field = field
        self.value = value
        self.details = details or {}
    
    def to_dict(self) -> Dict[str, Any]:
        """转换为字典格式"""
        return {
            "message": self.message,
            "error_code": self.error_code,
            "field": self.field,
            "value": self.value,
            "details": self.details
        }
    
    def __str__(self) -> str:
        """字符串表示"""
        parts = [self.message]
        if self.field:
            parts.append(f"Field: {self.field}")
        if self.error_code:
            parts.append(f"Code: {self.error_code}")
        return " | ".join(parts)


class ValidationConfigError(ValidationException):
    """验证配置错误"""
    
    def __init__(self, message: str, config_key: Optional[str] = None, **kwargs):
        super().__init__(message, error_code="CONFIG_ERROR", **kwargs)
        self.config_key = config_key


class FileValidationError(ValidationException):
    """文件验证错误"""
    
    def __init__(self, message: str, filename: Optional[str] = None, **kwargs):
        super().__init__(message, error_code="FILE_ERROR", **kwargs)
        self.filename = filename


class FileFormatError(FileValidationError):
    """文件格式错误"""
    
    def __init__(self, message: str, expected_format: Optional[str] = None, 
                 actual_format: Optional[str] = None, **kwargs):
        super().__init__(message, error_code="FILE_FORMAT_ERROR", **kwargs)
        self.expected_format = expected_format
        self.actual_format = actual_format


class FileSizeError(FileValidationError):
    """文件大小错误"""
    
    def __init__(self, message: str, file_size: Optional[int] = None, 
                 max_size: Optional[int] = None, **kwargs):
        super().__init__(message, error_code="FILE_SIZE_ERROR", **kwargs)
        self.file_size = file_size
        self.max_size = max_size


class FileParseError(FileValidationError):
    """文件解析错误"""
    
    def __init__(self, message: str, line_number: Optional[int] = None, **kwargs):
        super().__init__(message, error_code="FILE_PARSE_ERROR", **kwargs)
        self.line_number = line_number


class DataValidationError(ValidationException):
    """数据验证错误"""
    
    def __init__(self, message: str, row_number: Optional[int] = None, **kwargs):
        super().__init__(message, error_code="DATA_ERROR", **kwargs)
        self.row_number = row_number


class RequiredFieldError(DataValidationError):
    """必填字段错误"""
    
    def __init__(self, field: str, row_number: Optional[int] = None, **kwargs):
        message = f"必填字段 '{field}' 不能为空"
        super().__init__(message, error_code="REQUIRED_FIELD", 
                        field=field, row_number=row_number, **kwargs)


class FieldFormatError(DataValidationError):
    """字段格式错误"""
    
    def __init__(self, field: str, value: Any, expected_format: str, 
                 row_number: Optional[int] = None, **kwargs):
        message = f"字段 '{field}' 格式错误，期望: {expected_format}, 实际值: {value}"
        super().__init__(message, error_code="FIELD_FORMAT", 
                        field=field, value=value, row_number=row_number, **kwargs)
        self.expected_format = expected_format


class FieldLengthError(DataValidationError):
    """字段长度错误"""
    
    def __init__(self, field: str, value: Any, max_length: int, 
                 row_number: Optional[int] = None, **kwargs):
        message = f"字段 '{field}' 长度超限，最大长度: {max_length}, 当前长度: {len(str(value))}"
        super().__init__(message, error_code="FIELD_LENGTH", 
                        field=field, value=value, row_number=row_number, **kwargs)
        self.max_length = max_length
        self.actual_length = len(str(value))


class FieldRangeError(DataValidationError):
    """字段值范围错误"""
    
    def __init__(self, field: str, value: Any, min_value: Any = None, 
                 max_value: Any = None, row_number: Optional[int] = None, **kwargs):
        if min_value is not None and max_value is not None:
            message = f"字段 '{field}' 值超出范围 [{min_value}, {max_value}]，当前值: {value}"
        elif min_value is not None:
            message = f"字段 '{field}' 值小于最小值 {min_value}，当前值: {value}"
        elif max_value is not None:
            message = f"字段 '{field}' 值大于最大值 {max_value}，当前值: {value}"
        else:
            message = f"字段 '{field}' 值不在有效范围内，当前值: {value}"
            
        super().__init__(message, error_code="FIELD_RANGE", 
                        field=field, value=value, row_number=row_number, **kwargs)
        self.min_value = min_value
        self.max_value = max_value


class ForeignKeyError(DataValidationError):
    """外键验证错误"""
    
    def __init__(self, field: str, value: Any, reference_table: str, 
                 row_number: Optional[int] = None, **kwargs):
        message = f"外键 '{field}' 引用无效，在表 '{reference_table}' 中找不到值: {value}"
        super().__init__(message, error_code="FOREIGN_KEY", 
                        field=field, value=value, row_number=row_number, **kwargs)
        self.reference_table = reference_table


class UniqueConstraintError(DataValidationError):
    """唯一性约束错误"""
    
    def __init__(self, fields: List[str], values: List[Any], 
                 row_number: Optional[int] = None, **kwargs):
        if len(fields) == 1:
            message = f"字段 '{fields[0]}' 值 '{values[0]}' 已存在，违反唯一性约束"
        else:
            field_value_pairs = [f"{f}={v}" for f, v in zip(fields, values)]
            message = f"字段组合 ({', '.join(field_value_pairs)}) 已存在，违反唯一性约束"
            
        super().__init__(message, error_code="UNIQUE_CONSTRAINT", 
                        row_number=row_number, **kwargs)
        self.fields = fields
        self.values = values


class BusinessRuleError(DataValidationError):
    """业务规则错误"""
    
    def __init__(self, message: str, rule_name: Optional[str] = None, 
                 affected_fields: Optional[List[str]] = None,
                 row_number: Optional[int] = None, **kwargs):
        super().__init__(message, error_code="BUSINESS_RULE", 
                        row_number=row_number, **kwargs)
        self.rule_name = rule_name
        self.affected_fields = affected_fields or []


class DatabaseError(ValidationException):
    """数据库相关错误"""
    
    def __init__(self, message: str, operation: Optional[str] = None, 
                 table: Optional[str] = None, **kwargs):
        super().__init__(message, error_code="DATABASE_ERROR", **kwargs)
        self.operation = operation
        self.table = table


class ValidatorNotFoundError(ValidationConfigError):
    """验证器未找到错误"""
    
    def __init__(self, table_name: str, **kwargs):
        message = f"未找到表 '{table_name}' 的验证器"
        super().__init__(message, error_code="VALIDATOR_NOT_FOUND", **kwargs)
        self.table_name = table_name


class InvalidValidatorError(ValidationConfigError):
    """无效验证器错误"""
    
    def __init__(self, validator_name: str, reason: str, **kwargs):
        message = f"验证器 '{validator_name}' 无效: {reason}"
        super().__init__(message, error_code="INVALID_VALIDATOR", **kwargs)
        self.validator_name = validator_name
        self.reason = reason


# 便利函数：快速创建常见异常
def required_field_error(field: str, row_number: Optional[int] = None) -> RequiredFieldError:
    """创建必填字段错误"""
    return RequiredFieldError(field, row_number)


def format_error(field: str, value: Any, expected_format: str, 
                row_number: Optional[int] = None) -> FieldFormatError:
    """创建格式错误"""
    return FieldFormatError(field, value, expected_format, row_number)


def length_error(field: str, value: Any, max_length: int, 
                row_number: Optional[int] = None) -> FieldLengthError:
    """创建长度错误"""
    return FieldLengthError(field, value, max_length, row_number)


def foreign_key_error(field: str, value: Any, reference_table: str, 
                     row_number: Optional[int] = None) -> ForeignKeyError:
    """创建外键错误"""
    return ForeignKeyError(field, value, reference_table, row_number)


def unique_constraint_error(fields: List[str], values: List[Any], 
                           row_number: Optional[int] = None) -> UniqueConstraintError:
    """创建唯一性约束错误"""
    return UniqueConstraintError(fields, values, row_number)


def business_rule_error(message: str, rule_name: Optional[str] = None, 
                       affected_fields: Optional[List[str]] = None,
                       row_number: Optional[int] = None) -> BusinessRuleError:
    """创建业务规则错误"""
    return BusinessRuleError(message, rule_name, affected_fields, row_number)