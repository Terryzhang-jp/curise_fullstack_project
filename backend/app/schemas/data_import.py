"""
数据导入相关的Schema定义
"""

from enum import Enum
from typing import List, Dict, Any, Optional
from pydantic import BaseModel


class ConflictResolutionMode(str, Enum):
    """冲突处理模式"""
    SKIP = "skip"      # 跳过冲突数据，只导入新数据
    UPDATE = "update"  # 更新现有数据
    FAIL = "fail"      # 遇到冲突就失败（默认行为）


class ImportOptionsSchema(BaseModel):
    """导入选项"""
    conflict_resolution: ConflictResolutionMode = ConflictResolutionMode.FAIL
    check_uniqueness: bool = True
    check_foreign_keys: bool = True


class ImportRequestWithOptions(BaseModel):
    """带选项的导入请求"""
    table_name: str
    excel_data: List[Dict[str, Any]]
    import_options: Optional[ImportOptionsSchema] = None


class ImportRowResult(BaseModel):
    """单行导入结果"""
    row_index: int
    status: str  # 'success' | 'skipped' | 'updated' | 'error'
    message: Optional[str] = None
    data: Optional[Dict[str, Any]] = None


class ImportResultWithOptions(BaseModel):
    """带选项的导入结果"""
    is_success: bool
    total_rows: int
    success_rows: int
    updated_rows: int = 0
    skipped_rows: int = 0
    error_rows: int
    errors: List[Dict[str, Any]] = []
    skipped_details: List[Dict[str, Any]] = []
    updated_details: List[Dict[str, Any]] = []
