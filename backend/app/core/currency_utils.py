"""
货币代码标准化工具

将各种格式的货币名称转换为标准ISO 4217货币代码。
例如：
- "S-US Dollar" -> "USD"
- "US-Dollar" -> "USD"
- "Japanese Yen" -> "JPY"
"""

import re
import logging

logger = logging.getLogger(__name__)

# 货币映射表：支持多种输入格式
CURRENCY_MAPPING = {
    # 美元 (USD)
    'usd': 'USD',
    'us dollar': 'USD',
    'us-dollar': 'USD',
    's-us dollar': 'USD',
    'u.s. dollar': 'USD',
    'united states dollar': 'USD',
    'dollar': 'USD',
    '$': 'USD',

    # 日元 (JPY)
    'jpy': 'JPY',
    'yen': 'JPY',
    'japanese yen': 'JPY',
    'japan yen': 'JPY',
    '円': 'JPY',
    '¥': 'JPY',

    # 欧元 (EUR)
    'eur': 'EUR',
    'euro': 'EUR',
    'euros': 'EUR',
    '€': 'EUR',

    # 英镑 (GBP)
    'gbp': 'GBP',
    'pound': 'GBP',
    'british pound': 'GBP',
    'pound sterling': 'GBP',
    '£': 'GBP',

    # 澳元 (AUD)
    'aud': 'AUD',
    'australian dollar': 'AUD',
    'a$': 'AUD',

    # 加元 (CAD)
    'cad': 'CAD',
    'canadian dollar': 'CAD',
    'c$': 'CAD',

    # 港币 (HKD)
    'hkd': 'HKD',
    'hong kong dollar': 'HKD',
    'hk$': 'HKD',

    # 新加坡元 (SGD)
    'sgd': 'SGD',
    'singapore dollar': 'SGD',
    's$': 'SGD',

    # 人民币 (CNY)
    'cny': 'CNY',
    'rmb': 'CNY',
    'yuan': 'CNY',
    'chinese yuan': 'CNY',
    'renminbi': 'CNY',

    # 韩元 (KRW)
    'krw': 'KRW',
    'won': 'KRW',
    'korean won': 'KRW',
    '₩': 'KRW',

    # 泰铢 (THB)
    'thb': 'THB',
    'baht': 'THB',
    'thai baht': 'THB',
    '฿': 'THB',

    # 印度卢比 (INR)
    'inr': 'INR',
    'rupee': 'INR',
    'indian rupee': 'INR',
    '₹': 'INR',

    # 新西兰元 (NZD)
    'nzd': 'NZD',
    'new zealand dollar': 'NZD',
    'nz$': 'NZD',
}

# 默认货币代码（当无法识别时使用）
DEFAULT_CURRENCY = 'USD'


def normalize_currency(currency_input: str, default: str = DEFAULT_CURRENCY) -> str:
    """
    将货币名称或代码标准化为ISO 4217格式

    Args:
        currency_input: 输入的货币名称或代码
        default: 无法识别时返回的默认值

    Returns:
        标准化的三字母货币代码

    Examples:
        >>> normalize_currency("S-US Dollar")
        'USD'
        >>> normalize_currency("Japanese Yen")
        'JPY'
        >>> normalize_currency("USD")
        'USD'
        >>> normalize_currency("unknown")
        'USD'
    """
    if not currency_input:
        logger.debug(f"空货币输入，使用默认值: {default}")
        return default

    # 转为小写并清理空白
    cleaned = str(currency_input).lower().strip()

    # 移除特殊字符但保留连字符和空格
    cleaned = re.sub(r'[^\w\s\-$€£¥₩฿₹]', '', cleaned)
    cleaned = cleaned.strip()

    # 直接查找映射
    if cleaned in CURRENCY_MAPPING:
        result = CURRENCY_MAPPING[cleaned]
        logger.debug(f"货币转换: '{currency_input}' -> '{result}'")
        return result

    # 尝试部分匹配（检查输入是否包含映射中的关键词）
    for pattern, code in CURRENCY_MAPPING.items():
        if pattern in cleaned or cleaned in pattern:
            logger.debug(f"货币部分匹配: '{currency_input}' -> '{code}'")
            return code

    # 检查输入是否已经是标准3字母代码
    if len(cleaned) == 3 and cleaned.isalpha():
        result = cleaned.upper()
        logger.debug(f"货币代码已标准化: '{currency_input}' -> '{result}'")
        return result

    # 无法识别，使用默认值
    logger.warning(f"无法识别的货币 '{currency_input}'，使用默认值 '{default}'")
    return default


def get_currency_symbol(currency_code: str) -> str:
    """
    获取货币符号

    Args:
        currency_code: ISO 4217货币代码

    Returns:
        货币符号
    """
    symbols = {
        'USD': '$',
        'JPY': '¥',
        'EUR': '€',
        'GBP': '£',
        'CNY': '¥',
        'KRW': '₩',
        'THB': '฿',
        'INR': '₹',
        'AUD': 'A$',
        'CAD': 'C$',
        'HKD': 'HK$',
        'SGD': 'S$',
        'NZD': 'NZ$',
    }
    return symbols.get(currency_code.upper(), currency_code)
