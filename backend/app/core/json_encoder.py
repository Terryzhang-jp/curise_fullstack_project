"""
自定义 JSON 编码器
处理 Decimal, Timestamp, numpy 等特殊类型的 JSON 序列化
"""

import json
from decimal import Decimal
from datetime import datetime, date
import numpy as np
import pandas as pd


class CustomJSONEncoder(json.JSONEncoder):
    """自定义 JSON 编码器，处理所有特殊类型"""

    def default(self, obj):
        # 优先检查 NaN/NaT/None（必须在其他类型检查之前）
        try:
            if pd.isna(obj):
                return None
        except (TypeError, ValueError):
            pass  # 某些类型不支持 pd.isna 检查

        # Decimal 转换为 float
        if isinstance(obj, Decimal):
            return float(obj)
        # pandas Timestamp 转换为 ISO 格式字符串
        if isinstance(obj, pd.Timestamp):
            return obj.isoformat()
        # numpy datetime64 转换为 ISO 格式字符串
        if isinstance(obj, np.datetime64):
            return pd.Timestamp(obj).isoformat()
        # Python datetime/date 转换为 ISO 格式字符串
        if isinstance(obj, (datetime, date)):
            return obj.isoformat()
        # numpy 整数类型转换为 Python int
        if isinstance(obj, (np.integer, np.int64, np.int32)):
            return int(obj)
        # numpy 浮点类型转换为 Python float（检查 NaN）
        if isinstance(obj, (np.floating, np.float64, np.float32)):
            if np.isnan(obj):
                return None
            return float(obj)
        # numpy 布尔类型转换为 Python bool
        if isinstance(obj, np.bool_):
            return bool(obj)
        # numpy 数组转换为列表
        if isinstance(obj, np.ndarray):
            return obj.tolist()
        return super().default(obj)


def clean_for_json(obj):
    """递归清理数据，将所有特殊类型转换为 JSON 兼容类型"""
    if obj is None:
        return None
    # 检查 NaN/NaT
    try:
        if pd.isna(obj):
            return None
    except (TypeError, ValueError):
        pass
    # 字典递归处理
    if isinstance(obj, dict):
        return {k: clean_for_json(v) for k, v in obj.items()}
    # 列表递归处理
    if isinstance(obj, list):
        return [clean_for_json(item) for item in obj]
    # Decimal
    if isinstance(obj, Decimal):
        return float(obj)
    # pandas Timestamp
    if isinstance(obj, pd.Timestamp):
        return obj.isoformat()
    # numpy datetime64
    if isinstance(obj, np.datetime64):
        return pd.Timestamp(obj).isoformat()
    # Python datetime/date
    if isinstance(obj, (datetime, date)):
        return obj.isoformat()
    # numpy 整数
    if isinstance(obj, (np.integer,)):
        return int(obj)
    # numpy 浮点（检查 NaN）
    if isinstance(obj, (np.floating,)):
        if np.isnan(obj):
            return None
        return float(obj)
    # Python float（检查 NaN/Inf）
    if isinstance(obj, float):
        if np.isnan(obj) or np.isinf(obj):
            return None
        return obj
    # numpy 布尔
    if isinstance(obj, np.bool_):
        return bool(obj)
    # numpy 数组
    if isinstance(obj, np.ndarray):
        return [clean_for_json(item) for item in obj.tolist()]
    return obj
