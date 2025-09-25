"""
验证系统核心模块

包含验证系统的基础组件：
- validation_result: 验证结果数据结构
- base_validator: 验证器抽象基类  
- validation_rules: 通用验证规则库
- exceptions: 验证异常定义
"""

from .validation_result import ValidationResult, ValidationError, ValidationWarning, BatchValidationResult
from .base_validator import BaseValidator
from .validation_rules import ValidationRules
from .exceptions import ValidationException, ValidationConfigError

__all__ = [
    'ValidationResult',
    'ValidationError',
    'ValidationWarning', 
    'BatchValidationResult',
    'BaseValidator',
    'ValidationRules',
    'ValidationException',
    'ValidationConfigError'
]