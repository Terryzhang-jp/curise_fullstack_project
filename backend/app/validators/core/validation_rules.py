"""
通用验证规则库

提供可复用的验证规则，包括：
- 基础数据类型验证
- 格式验证（邮箱、电话、日期等）
- 范围验证
- 长度验证
- 正则表达式验证
- 自定义验证规则注册
"""

import re
import datetime
from typing import Any, Optional, Union, List, Dict, Callable
from decimal import Decimal, InvalidOperation
# 导入可选依赖，如果不存在则使用基础验证
try:
    import email_validator
    HAS_EMAIL_VALIDATOR = True
except ImportError:
    HAS_EMAIL_VALIDATOR = False

try:
    from phonenumbers import parse, is_valid_number, NumberParseException
    HAS_PHONENUMBERS = True
except ImportError:
    HAS_PHONENUMBERS = False


class ValidationRules:
    """通用验证规则类"""
    
    # 存储自定义验证规则
    _custom_rules: Dict[str, Callable[[Any], bool]] = {}
    
    # 常用正则表达式模式
    PATTERNS = {
        'email': r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
        'phone_simple': r'^[\d\s\-\+\(\)]{7,20}$',
        'url': r'^https?://(?:[-\w.])+(?:\:[0-9]+)?(?:/(?:[\w/_.])*(?:\?(?:[\w&=%.])*)?(?:\#(?:[\w.])*)?)?$',
        'ipv4': r'^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$',
        'credit_card': r'^(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|3[0-9]{13}|6(?:011|5[0-9]{2})[0-9]{12})$',
        'chinese_id': r'^[1-9]\d{5}(18|19|([23]\d))\d{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$',
        'chinese_phone': r'^1[3-9]\d{9}$',
        'japanese_postal': r'^\d{3}-\d{4}$',
        'iso_country_code': r'^[A-Z]{2,3}$',
        'iso_currency_code': r'^[A-Z]{3}$',
    }
    
    @classmethod
    def is_required_field(cls, value: Any) -> bool:
        """检查是否为必填字段（非空且非纯空格）"""
        if value is None:
            return False
        if isinstance(value, str):
            return value.strip() != ""
        if isinstance(value, (list, dict, tuple)):
            return len(value) > 0
        return True
    
    @classmethod
    def is_valid_string(cls, value: Any, min_length: int = 0, max_length: Optional[int] = None) -> bool:
        """验证字符串长度"""
        if not isinstance(value, str):
            return False
        
        length = len(value.strip())
        if length < min_length:
            return False
        if max_length is not None and length > max_length:
            return False
        return True
    
    @classmethod
    def is_valid_number(cls, value: Any, min_value: Optional[Union[int, float]] = None, 
                       max_value: Optional[Union[int, float]] = None) -> bool:
        """验证数字范围"""
        try:
            if isinstance(value, str):
                # 尝试转换字符串为数字
                if '.' in value:
                    num = float(value)
                else:
                    num = int(value)
            elif isinstance(value, (int, float, Decimal)):
                num = float(value)
            else:
                return False
                
            if min_value is not None and num < min_value:
                return False
            if max_value is not None and num > max_value:
                return False
            return True
        except (ValueError, TypeError, InvalidOperation):
            return False
    
    @classmethod
    def is_valid_decimal(cls, value: Any, max_digits: int = 10, decimal_places: int = 2) -> bool:
        """验证小数格式和精度"""
        try:
            if isinstance(value, str):
                decimal_val = Decimal(value)
            elif isinstance(value, (int, float)):
                decimal_val = Decimal(str(value))
            elif isinstance(value, Decimal):
                decimal_val = value
            else:
                return False
            
            # 检查总位数
            sign, digits, exponent = decimal_val.as_tuple()
            if len(digits) > max_digits:
                return False
            
            # 检查小数位数
            if exponent < -decimal_places:
                return False
                
            return True
        except (ValueError, TypeError, InvalidOperation):
            return False
    
    @classmethod
    def is_valid_date(cls, value: Any, date_format: str = '%Y-%m-%d') -> bool:
        """验证日期格式"""
        if isinstance(value, datetime.date):
            return True
        if isinstance(value, datetime.datetime):
            return True
        if isinstance(value, str):
            try:
                datetime.datetime.strptime(value, date_format)
                return True
            except ValueError:
                return False
        return False
    
    @classmethod
    def is_valid_date_range(cls, start_date: Any, end_date: Any, 
                           allow_equal: bool = True) -> bool:
        """验证日期范围"""
        try:
            if isinstance(start_date, str):
                start = datetime.datetime.strptime(start_date, '%Y-%m-%d').date()
            elif isinstance(start_date, datetime.datetime):
                start = start_date.date()
            elif isinstance(start_date, datetime.date):
                start = start_date
            else:
                return False
                
            if isinstance(end_date, str):
                end = datetime.datetime.strptime(end_date, '%Y-%m-%d').date()
            elif isinstance(end_date, datetime.datetime):
                end = end_date.date()
            elif isinstance(end_date, datetime.date):
                end = end_date
            else:
                return False
            
            if allow_equal:
                return start <= end
            else:
                return start < end
        except (ValueError, TypeError):
            return False
    
    @classmethod
    def is_valid_email(cls, value: Any) -> bool:
        """验证邮箱格式"""
        if not isinstance(value, str):
            return False
        
        if HAS_EMAIL_VALIDATOR:
            try:
                # 使用专业的邮箱验证库
                email_validator.validate_email(value)
                return True
            except email_validator.EmailNotValidError:
                return False
        else:
            # 回退到正则表达式验证
            return bool(re.match(cls.PATTERNS['email'], value))
    
    @classmethod
    def is_valid_phone(cls, value: Any, country_code: Optional[str] = None) -> bool:
        """验证电话号码格式"""
        if not isinstance(value, str):
            return False
        
        # 如果提供了国家代码且有phonenumbers库，使用精确验证
        if country_code and HAS_PHONENUMBERS:
            try:
                phone = parse(value, country_code)
                return is_valid_number(phone)
            except NumberParseException:
                return False
        
        # 否则使用简单的正则表达式验证
        return bool(re.match(cls.PATTERNS['phone_simple'], value))
    
    @classmethod
    def is_valid_url(cls, value: Any) -> bool:
        """验证URL格式"""
        if not isinstance(value, str):
            return False
        return bool(re.match(cls.PATTERNS['url'], value))
    
    @classmethod
    def is_valid_pattern(cls, value: Any, pattern: str, flags: int = 0) -> bool:
        """使用自定义正则表达式验证"""
        if not isinstance(value, str):
            return False
        return bool(re.match(pattern, value, flags))
    
    @classmethod
    def is_in_choices(cls, value: Any, choices: List[Any], case_sensitive: bool = True) -> bool:
        """验证值是否在选择列表中"""
        if not case_sensitive and isinstance(value, str):
            choices_lower = [str(choice).lower() for choice in choices]
            return value.lower() in choices_lower
        return value in choices
    
    @classmethod
    def is_valid_enum(cls, value: Any, enum_class) -> bool:
        """验证枚举值"""
        try:
            if hasattr(enum_class, '__members__'):
                return value in enum_class.__members__.values() or value in enum_class.__members__.keys()
            return False
        except (TypeError, AttributeError):
            return False
    
    # 特定业务规则验证
    @classmethod
    def is_valid_chinese_phone(cls, value: Any) -> bool:
        """验证中国手机号"""
        if not isinstance(value, str):
            return False
        return bool(re.match(cls.PATTERNS['chinese_phone'], value))
    
    @classmethod
    def is_valid_chinese_id(cls, value: Any) -> bool:
        """验证中国身份证号"""
        if not isinstance(value, str):
            return False
        return bool(re.match(cls.PATTERNS['chinese_id'], value))
    
    @classmethod
    def is_valid_japanese_postal(cls, value: Any) -> bool:
        """验证日本邮政编码"""
        if not isinstance(value, str):
            return False
        return bool(re.match(cls.PATTERNS['japanese_postal'], value))
    
    @classmethod
    def is_valid_iso_country_code(cls, value: Any) -> bool:
        """验证ISO国家代码"""
        if not isinstance(value, str):
            return False
        return bool(re.match(cls.PATTERNS['iso_country_code'], value.upper()))
    
    @classmethod
    def is_valid_iso_currency_code(cls, value: Any) -> bool:
        """验证ISO货币代码"""
        if not isinstance(value, str):
            return False
        return bool(re.match(cls.PATTERNS['iso_currency_code'], value.upper()))
    
    @classmethod
    def is_valid_price(cls, value: Any, currency: str = 'JPY') -> bool:
        """验证价格格式（根据货币类型）"""
        if not cls.is_valid_number(value, min_value=0):
            return False
        
        price = float(value)
        
        # 不同货币的价格范围检查
        currency_limits = {
            'JPY': 10000000,    # 日元：1000万
            'USD': 100000,      # 美元：10万  
            'EUR': 100000,      # 欧元：10万
            'CNY': 1000000,     # 人民币：100万
        }
        
        max_price = currency_limits.get(currency.upper(), 1000000)
        return price <= max_price
    
    # 自定义规则注册系统
    @classmethod
    def register_custom_rule(cls, rule_name: str, rule_func: Callable[[Any], bool]) -> None:
        """注册自定义验证规则"""
        cls._custom_rules[rule_name] = rule_func
    
    @classmethod
    def validate_custom_rule(cls, rule_name: str, value: Any) -> bool:
        """执行自定义验证规则"""
        if rule_name not in cls._custom_rules:
            raise ValueError(f"Custom rule '{rule_name}' not found")
        return cls._custom_rules[rule_name](value)
    
    @classmethod
    def get_available_rules(cls) -> List[str]:
        """获取所有可用的验证规则名称"""
        built_in_rules = [
            'is_required_field', 'is_valid_string', 'is_valid_number',
            'is_valid_decimal', 'is_valid_date', 'is_valid_date_range',
            'is_valid_email', 'is_valid_phone', 'is_valid_url',
            'is_valid_pattern', 'is_in_choices', 'is_valid_enum',
            'is_valid_chinese_phone', 'is_valid_chinese_id',
            'is_valid_japanese_postal', 'is_valid_iso_country_code',
            'is_valid_iso_currency_code', 'is_valid_price'
        ]
        custom_rules = list(cls._custom_rules.keys())
        return built_in_rules + custom_rules


# 便利函数：创建常用验证器
def create_string_validator(min_length: int = 0, max_length: Optional[int] = None):
    """创建字符串长度验证器"""
    def validator(value: Any) -> bool:
        return ValidationRules.is_valid_string(value, min_length, max_length)
    return validator


def create_number_validator(min_value: Optional[Union[int, float]] = None,
                          max_value: Optional[Union[int, float]] = None):
    """创建数字范围验证器"""
    def validator(value: Any) -> bool:
        return ValidationRules.is_valid_number(value, min_value, max_value)
    return validator


def create_choices_validator(choices: List[Any], case_sensitive: bool = True):
    """创建选择列表验证器"""
    def validator(value: Any) -> bool:
        return ValidationRules.is_in_choices(value, choices, case_sensitive)
    return validator


def create_pattern_validator(pattern: str, flags: int = 0):
    """创建正则表达式验证器"""
    def validator(value: Any) -> bool:
        return ValidationRules.is_valid_pattern(value, pattern, flags)
    return validator


# 常用验证器实例
EMAIL_VALIDATOR = ValidationRules.is_valid_email
PHONE_VALIDATOR = ValidationRules.is_valid_phone
URL_VALIDATOR = ValidationRules.is_valid_url
CHINESE_PHONE_VALIDATOR = ValidationRules.is_valid_chinese_phone
ISO_COUNTRY_VALIDATOR = ValidationRules.is_valid_iso_country_code
ISO_CURRENCY_VALIDATOR = ValidationRules.is_valid_iso_currency_code