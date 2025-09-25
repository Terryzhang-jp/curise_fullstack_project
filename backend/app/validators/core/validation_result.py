"""
验证结果数据结构

定义了统一的验证结果格式，支持：
- 单条数据验证结果
- 批量数据验证结果  
- 错误和警告分类
- 详细的错误信息（字段、行号、值）
- JSON序列化支持
"""

from typing import List, Dict, Any, Optional, Union
from pydantic import BaseModel, Field
from enum import Enum


class ValidationSeverity(str, Enum):
    """验证问题严重级别"""
    ERROR = "error"      # 错误：阻止数据保存
    WARNING = "warning"  # 警告：不阻止保存，但需要注意
    INFO = "info"        # 信息：提示性信息


class ValidationError(BaseModel):
    """单个验证错误"""
    field: str = Field(..., description="出错的字段名")
    message: str = Field(..., description="错误消息")
    value: Any = Field(default=None, description="导致错误的值")
    row_number: Optional[int] = Field(default=None, description="行号（从1开始）")
    severity: ValidationSeverity = Field(default=ValidationSeverity.ERROR, description="严重级别")
    error_code: Optional[str] = Field(default=None, description="错误代码，便于程序处理")
    suggestion: Optional[str] = Field(default=None, description="修复建议")

    class Config:
        use_enum_values = True
        json_encoders = {
            # 处理特殊类型的JSON序列化
            type(None): lambda v: None
        }


class ValidationWarning(ValidationError):
    """验证警告（继承ValidationError，默认severity为WARNING）"""
    severity: ValidationSeverity = Field(default=ValidationSeverity.WARNING, description="严重级别")


class ValidationResult(BaseModel):
    """单条数据验证结果"""
    is_valid: bool = Field(..., description="是否验证通过")
    errors: List[ValidationError] = Field(default_factory=list, description="错误列表")
    warnings: List[ValidationWarning] = Field(default_factory=list, description="警告列表")
    data: Optional[Dict[str, Any]] = Field(default=None, description="验证通过的清理后数据")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict, description="附加元数据")

    def add_error(self, 
                  field: str, 
                  message: str, 
                  value: Any = None,
                  row_number: Optional[int] = None,
                  error_code: Optional[str] = None,
                  suggestion: Optional[str] = None) -> None:
        """添加错误"""
        self.errors.append(ValidationError(
            field=field,
            message=message,
            value=value,
            row_number=row_number,
            error_code=error_code,
            suggestion=suggestion
        ))
        self.is_valid = False

    def add_warning(self, 
                    field: str, 
                    message: str, 
                    value: Any = None,
                    row_number: Optional[int] = None,
                    suggestion: Optional[str] = None) -> None:
        """添加警告"""
        self.warnings.append(ValidationWarning(
            field=field,
            message=message,
            value=value,
            row_number=row_number,
            suggestion=suggestion
        ))

    def has_errors(self) -> bool:
        """是否有错误"""
        return len(self.errors) > 0

    def has_warnings(self) -> bool:
        """是否有警告"""
        return len(self.warnings) > 0

    def get_error_count(self) -> int:
        """获取错误数量"""
        return len(self.errors)

    def get_warning_count(self) -> int:
        """获取警告数量"""
        return len(self.warnings)


class BatchValidationResult(BaseModel):
    """批量数据验证结果"""
    is_valid: bool = Field(..., description="整体是否验证通过")
    total_rows: int = Field(..., description="总行数")
    valid_rows: int = Field(default=0, description="有效行数")
    error_rows: int = Field(default=0, description="错误行数")
    warning_rows: int = Field(default=0, description="警告行数")
    
    # 数据分类
    valid_data: List[Dict[str, Any]] = Field(default_factory=list, description="有效数据列表")
    invalid_data: List[Dict[str, Any]] = Field(default_factory=list, description="无效数据列表")
    
    # 问题汇总
    errors: List[ValidationError] = Field(default_factory=list, description="所有错误列表")
    warnings: List[ValidationWarning] = Field(default_factory=list, description="所有警告列表")
    
    # 统计信息
    summary: Dict[str, Any] = Field(default_factory=dict, description="验证结果摘要")
    
    # 详细结果
    results: List[Dict[str, Any]] = Field(default_factory=list, description="每行验证结果详情")
    
    def add_result(self, row_result: ValidationResult, row_data: Dict[str, Any], row_number: int) -> None:
        """添加单行验证结果"""
        # 更新行号信息
        for error in row_result.errors:
            error.row_number = row_number
        for warning in row_result.warnings:
            warning.row_number = row_number
            
        # 添加到详细结果列表
        self.results.append({
            'result': row_result,
            'row_number': row_number,
            'row_data': row_data
        })
            
        # 分类数据
        if row_result.is_valid:
            self.valid_rows += 1
            self.valid_data.append(row_result.data or row_data)
        else:
            self.error_rows += 1
            self.invalid_data.append(row_data)
            
        # 汇总问题
        self.errors.extend(row_result.errors)
        if row_result.warnings:
            self.warning_rows += 1
            self.warnings.extend(row_result.warnings)
            
        # 更新整体状态
        self._update_overall_status()
    
    def _update_overall_status(self) -> None:
        """更新整体验证状态"""
        # 如果有有效数据且错误率不超过50%，则认为整体通过
        error_rate = self.error_rows / self.total_rows if self.total_rows > 0 else 0
        self.is_valid = self.valid_rows > 0 and error_rate <= 0.5
        
        # 更新摘要信息
        self.summary = {
            "total_rows": self.total_rows,
            "valid_rows": self.valid_rows,
            "error_rows": self.error_rows,
            "warning_rows": self.warning_rows,
            "error_rate": round(error_rate * 100, 2),
            "success_rate": round((self.valid_rows / self.total_rows * 100), 2) if self.total_rows > 0 else 0
        }

    def get_error_count(self) -> int:
        """获取错误数量"""
        return len(self.errors)
    
    def get_warning_count(self) -> int:
        """获取警告数量"""
        return len(self.warnings)
    
    def add_error(self, row_number: int, field: str, message: str, 
                  error_code: str, suggestion: str = None, value: Any = None) -> None:
        """添加错误"""
        error = ValidationError(
            row_number=row_number,
            field=field,
            message=message,
            error_code=error_code,
            suggestion=suggestion,
            value=value
        )
        self.errors.append(error)
        self.error_rows += 1
        self._update_overall_status()
    
    def add_warning(self, row_number: int, field: str, message: str, 
                   suggestion: str = None, value: Any = None) -> None:
        """添加警告"""
        warning = ValidationWarning(
            row_number=row_number,
            field=field,
            message=message,
            suggestion=suggestion,
            value=value
        )
        self.warnings.append(warning)
        if row_number not in [w.row_number for w in self.warnings[:-1]]:  # 避免重复计数
            self.warning_rows += 1
        self._update_overall_status()

    def get_errors_by_field(self) -> Dict[str, List[ValidationError]]:
        """按字段分组错误"""
        errors_by_field = {}
        for error in self.errors:
            if error.field not in errors_by_field:
                errors_by_field[error.field] = []
            errors_by_field[error.field].append(error)
        return errors_by_field

    def get_errors_by_row(self) -> Dict[int, List[ValidationError]]:
        """按行号分组错误"""
        errors_by_row = {}
        for error in self.errors:
            if error.row_number:
                if error.row_number not in errors_by_row:
                    errors_by_row[error.row_number] = []
                errors_by_row[error.row_number].append(error)
        return errors_by_row

    def to_dict(self) -> Dict[str, Any]:
        """转换为字典，便于API返回"""
        return {
            "success": self.is_valid,
            "summary": self.summary,
            "data": {
                "valid_data": self.valid_data,
                "invalid_data": self.invalid_data
            },
            "issues": {
                "errors": [error.dict() for error in self.errors],
                "warnings": [warning.dict() for warning in self.warnings]
            },
            "statistics": {
                "errors_by_field": {
                    field: len(errors) 
                    for field, errors in self.get_errors_by_field().items()
                },
                "errors_by_row": {
                    str(row): len(errors) 
                    for row, errors in self.get_errors_by_row().items()
                }
            }
        }


class FileValidationResult(ValidationResult):
    """文件验证结果（扩展基础ValidationResult）"""
    filename: Optional[str] = Field(default=None, description="文件名")
    file_size: Optional[int] = Field(default=None, description="文件大小（字节）")
    file_format: Optional[str] = Field(default=None, description="文件格式")
    parsed_data: Optional[List[Dict[str, Any]]] = Field(default_factory=list, description="解析后的数据")
    columns: Optional[List[str]] = Field(default_factory=list, description="列名列表")
    row_count: Optional[int] = Field(default=None, description="数据行数")


class DataValidationResult(ValidationResult):
    """数据验证结果（扩展基础ValidationResult）"""
    clean_data: Optional[List[Dict[str, Any]]] = Field(default_factory=list, description="清理后的数据")
    data_types: Optional[Dict[str, str]] = Field(default_factory=dict, description="数据类型映射")
    transformations: Optional[List[str]] = Field(default_factory=list, description="应用的数据转换")