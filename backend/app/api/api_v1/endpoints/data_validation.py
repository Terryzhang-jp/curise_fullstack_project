"""
数据验证API端点
用于Excel数据与数据库数据的对比验证
"""

from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api import deps
from app.services.data_validation_service import DataValidationService
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


class ValidationOptions(BaseModel):
    """验证选项"""
    check_uniqueness: bool = True
    check_foreign_keys: bool = True
    strict_mode: bool = False


class ValidationRequest(BaseModel):
    """验证请求"""
    table_name: str
    excel_data: List[Dict[str, Any]]
    validation_options: Optional[ValidationOptions] = None


class ConflictData(BaseModel):
    """冲突数据"""
    row_index: int
    excel_row: Dict[str, Any]
    database_row: Dict[str, Any]
    conflict_fields: List[str]
    conflict_type: str  # 'duplicate' | 'reference_error' | 'business_rule' | 'duplicate_full_row'
    suggestion: str
    specific_error_message: str = ""
    affected_columns: List[str] = []
    suggested_action: str = ""
    severity_level: str = "medium"


class ValidationSummary(BaseModel):
    """验证摘要"""
    uniqueness_conflicts: int
    foreign_key_conflicts: int
    business_rule_conflicts: int
    duplicate_full_row_conflicts: int = 0


class ValidationReport(BaseModel):
    """验证报告"""
    is_valid: bool
    total_rows: int
    valid_rows: int
    conflict_rows: int
    conflicts: List[ConflictData]
    summary: ValidationSummary
    recommendations: List[str]


@router.post("/compare-with-database", response_model=ValidationReport)
async def compare_with_database(
    request: ValidationRequest,
    db: Session = Depends(deps.get_db)
) -> ValidationReport:
    """
    与数据库对比验证Excel数据
    
    Args:
        request: 验证请求，包含表名、Excel数据和验证选项
        db: 数据库会话
        
    Returns:
        ValidationReport: 详细的验证报告
    """
    try:
        logger.info(f"开始数据验证: 表={request.table_name}, 行数={len(request.excel_data)}")
        
        # 获取验证选项，使用默认值如果未提供
        options = request.validation_options or ValidationOptions()
        
        # 创建验证服务实例
        validation_service = DataValidationService(
            db=db,
            table_name=request.table_name,
            excel_data=request.excel_data,
            options=options
        )
        
        # 执行验证
        service_report = await validation_service.validate()
        
        # 转换为API响应格式
        api_report = ValidationReport(
            is_valid=service_report.is_valid,
            total_rows=service_report.total_rows,
            valid_rows=service_report.valid_rows,
            conflict_rows=service_report.conflict_rows,
            conflicts=[ConflictData(**conflict.to_dict()) for conflict in service_report.conflicts],
            summary=ValidationSummary(**service_report.summary),
            recommendations=service_report.recommendations
        )
        
        logger.info(f"验证完成: 有效={api_report.valid_rows}/{api_report.total_rows}, 冲突={api_report.conflict_rows}")
        
        return api_report
        
    except ValueError as e:
        logger.error(f"验证参数错误: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"验证过程中发生错误: {str(e)}")
        raise HTTPException(status_code=500, detail=f"验证失败: {str(e)}")


@router.get("/table-rules/{table_name}")
async def get_table_validation_rules(
    table_name: str,
    db: Session = Depends(deps.get_db)
) -> Dict[str, Any]:
    """
    获取指定表的验证规则
    
    Args:
        table_name: 表名
        db: 数据库会话
        
    Returns:
        Dict: 包含唯一性规则、外键规则等
    """
    try:
        validation_service = DataValidationService(
            db=db,
            table_name=table_name,
            excel_data=[],
            options=ValidationOptions()
        )
        
        rules = validation_service.get_table_rules()
        
        return {
            "table_name": table_name,
            "unique_fields": rules.get("unique_fields", []),
            "foreign_keys": rules.get("foreign_keys", {}),
            "required_fields": rules.get("required_fields", []),
            "business_rules": rules.get("business_rules", [])
        }
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"获取表规则失败: {str(e)}")
        raise HTTPException(status_code=500, detail=f"获取表规则失败: {str(e)}")