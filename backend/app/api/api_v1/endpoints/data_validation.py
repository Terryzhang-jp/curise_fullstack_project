"""
数据验证API端点
用于Excel数据与数据库数据的对比验证
"""

from typing import List, Dict, Any, Optional, AsyncGenerator
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime
import json
import asyncio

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


@router.post("/compare-with-database-stream")
async def stream_validation_progress(
    request: ValidationRequest,
    db: Session = Depends(deps.get_db)
) -> StreamingResponse:
    """
    流式验证端点 - 实时推送验证进度

    使用Server-Sent Events (SSE)推送实时进度更新

    Args:
        request: 验证请求，包含表名、Excel数据和验证选项
        db: 数据库会话

    Returns:
        StreamingResponse: SSE格式的流式响应
    """

    async def event_stream() -> AsyncGenerator[str, None]:
        """生成SSE格式的事件流"""
        # 创建事件队列用于回调和主循环之间的通信
        event_queue = asyncio.Queue()

        try:
            logger.info(f"开始流式验证: 表={request.table_name}, 行数={len(request.excel_data)}")

            # 获取验证选项
            options = request.validation_options or ValidationOptions()

            # 创建验证服务实例
            validation_service = DataValidationService(
                db=db,
                table_name=request.table_name,
                excel_data=request.excel_data,
                options=options
            )

            # 定义进度回调函数
            async def progress_callback(
                current: int,
                total: int,
                step: str,
                step_name: str,
                message: str
            ):
                """验证过程中调用此回调，将事件添加到队列"""
                event_data = {
                    "type": "progress",
                    "current": current,
                    "total": total,
                    "step": step,
                    "step_name": step_name,
                    "message": message,
                    "timestamp": datetime.utcnow().isoformat()
                }
                await event_queue.put(("progress", event_data))

            # 定义步骤完成回调
            async def step_complete_callback(
                step: str,
                step_name: str,
                conflicts_found: int
            ):
                """验证步骤完成时调用，将事件添加到队列"""
                event_data = {
                    "type": "step_complete",
                    "step": step,
                    "step_name": step_name,
                    "conflicts_found": conflicts_found,
                    "message": f"{step_name}完成，发现 {conflicts_found} 个冲突",
                    "timestamp": datetime.utcnow().isoformat()
                }
                await event_queue.put(("step_complete", event_data))

            # 注册回调到验证服务
            validation_service.set_progress_callback(progress_callback)
            validation_service.set_step_complete_callback(step_complete_callback)

            # 在后台运行验证
            async def run_validation():
                try:
                    report = await validation_service.validate()
                    await event_queue.put(("validation_complete", report))
                except Exception as e:
                    await event_queue.put(("validation_error", e))

            # 启动验证任务
            validation_task = asyncio.create_task(run_validation())

            # 持续从队列中读取事件并发送
            while True:
                try:
                    # 等待事件（超时5秒）
                    event_type, event_data = await asyncio.wait_for(
                        event_queue.get(),
                        timeout=5.0
                    )

                    if event_type == "progress":
                        # 发送进度事件
                        yield f"event: progress\n"
                        yield f"data: {json.dumps(event_data, ensure_ascii=False)}\n\n"

                    elif event_type == "step_complete":
                        # 发送步骤完成事件
                        yield f"event: step_complete\n"
                        yield f"data: {json.dumps(event_data, ensure_ascii=False)}\n\n"

                    elif event_type == "validation_complete":
                        # 验证完成，转换并发送最终结果
                        service_report = event_data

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

                        # 发送最终结果事件
                        complete_data = {
                            "type": "complete",
                            "report": {
                                "is_valid": api_report.is_valid,
                                "total_rows": api_report.total_rows,
                                "valid_rows": api_report.valid_rows,
                                "conflict_rows": api_report.conflict_rows,
                                "conflicts": [c.dict() for c in api_report.conflicts],
                                "summary": api_report.summary.dict(),
                                "recommendations": api_report.recommendations
                            },
                            "timestamp": datetime.utcnow().isoformat()
                        }

                        yield f"event: complete\n"
                        yield f"data: {json.dumps(complete_data, ensure_ascii=False)}\n\n"

                        logger.info(f"流式验证完成: 有效={api_report.valid_rows}/{api_report.total_rows}")
                        break  # 验证完成，退出循环

                    elif event_type == "validation_error":
                        # 验证过程中发生错误
                        error = event_data
                        raise error

                except asyncio.TimeoutError:
                    # 超时，发送心跳保持连接
                    yield f": heartbeat\n\n"
                    continue

        except ValueError as e:
            logger.error(f"验证参数错误: {str(e)}")
            error_data = {
                "type": "error",
                "error_code": "VALIDATION_ERROR",
                "message": str(e),
                "timestamp": datetime.utcnow().isoformat()
            }
            yield f"event: error\n"
            yield f"data: {json.dumps(error_data, ensure_ascii=False)}\n\n"

        except Exception as e:
            logger.error(f"验证过程中发生错误: {str(e)}")
            error_data = {
                "type": "error",
                "error_code": "INTERNAL_ERROR",
                "message": f"验证失败: {str(e)}",
                "timestamp": datetime.utcnow().isoformat()
            }
            yield f"event: error\n"
            yield f"data: {json.dumps(error_data, ensure_ascii=False)}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"  # 禁用nginx缓冲
        }
    )