"""
数据导入API端点
用于将验证过的Excel数据导入到数据库
"""

from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api import deps
from app.services.data_import_service import DataImportService, ImportResult, ImportValidationResult
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


class ImportRequest(BaseModel):
    """导入请求"""
    table_name: str
    excel_data: List[Dict[str, Any]]


class ImportResultResponse(BaseModel):
    """导入结果响应"""
    is_success: bool
    total_rows: int
    success_rows: int
    error_rows: int
    errors: List[Dict[str, Any]]


class ValidationResultResponse(BaseModel):
    """验证结果响应"""
    is_valid: bool
    imported_count: int  # 本次导入的数量
    total_count: int     # 数据库总记录数
    missing_records: List[Dict[str, Any]]


@router.post("/import", response_model=ImportResultResponse)
async def import_data(
    request: ImportRequest,
    db: Session = Depends(deps.get_db)
) -> ImportResultResponse:
    """
    导入数据到数据库
    """
    try:
        logger.info(f"开始导入数据: 表={request.table_name}, 行数={len(request.excel_data)}")
        
        # 创建导入服务
        import_service = DataImportService(db, request.table_name)
        
        # 执行导入
        result = import_service.import_data_simple(request.excel_data)
        
        return ImportResultResponse(
            is_success=result.is_success,
            total_rows=result.total_rows,
            success_rows=result.success_rows,
            error_rows=result.error_rows,
            errors=result.errors
        )
        
    except ValueError as e:
        logger.error(f"导入参数错误: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"导入过程中发生错误: {str(e)}")
        raise HTTPException(status_code=500, detail=f"导入失败: {str(e)}")


@router.post("/validate-import", response_model=ValidationResultResponse)
async def validate_import(
    request: ImportRequest,
    db: Session = Depends(deps.get_db)
) -> ValidationResultResponse:
    """
    验证导入的数据是否正确存在于数据库中
    """
    try:
        logger.info(f"开始验证导入结果: 表={request.table_name}, 期望行数={len(request.excel_data)}")
        
        # 创建导入服务
        import_service = DataImportService(db, request.table_name)
        
        # 计算导入前的记录数（导入后总数 - 导入数量）
        current_count = import_service.crud.get_multi(db, limit=None).__len__()
        pre_import_count = current_count - len(request.excel_data)
        
        # 执行验证
        validation_result = import_service.validate_import(request.excel_data, pre_import_count)
        
        return ValidationResultResponse(
            is_valid=validation_result.is_valid,
            imported_count=validation_result.total_expected,  # 本次导入数量
            total_count=validation_result.actual_count,       # 数据库总数量
            missing_records=validation_result.missing_records
        )
        
    except ValueError as e:
        logger.error(f"验证参数错误: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"验证过程中发生错误: {str(e)}")
        raise HTTPException(status_code=500, detail=f"验证失败: {str(e)}")


@router.get("/supported-tables")
async def get_supported_tables():
    """获取支持的数据表列表"""
    return {
        "supported_tables": [
            "products",
            "categories", 
            "suppliers",
            "countries",
            "ports",
            "companies",
            "ships"
        ]
    }