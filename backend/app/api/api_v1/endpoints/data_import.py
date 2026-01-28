"""
数据导入API端点
用于将验证过的Excel数据导入到数据库
"""

from typing import List, Dict, Any, AsyncGenerator
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime
import json
import asyncio

from app.api import deps
from app.services.data_import_service import DataImportService, ImportResult, ImportValidationResult, ImportProgress
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


class ImportRequest(BaseModel):
    """导入请求"""
    table_name: str
    excel_data: List[Dict[str, Any]]
    import_mode: str = "insert_only"  # insert_only, skip_duplicates, upsert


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


@router.post("/import-stream")
async def stream_import_progress(
    request: ImportRequest,
    db: Session = Depends(deps.get_db)
) -> StreamingResponse:
    """
    流式导入端点 - 实时推送导入进度

    使用Server-Sent Events (SSE)推送实时进度更新

    Args:
        request: 导入请求，包含表名和Excel数据
        db: 数据库会话

    Returns:
        StreamingResponse: SSE格式的流式响应
    """

    async def event_stream() -> AsyncGenerator[str, None]:
        """生成SSE格式的事件流"""
        # 创建事件队列用于回调和主循环之间的通信
        event_queue = asyncio.Queue()

        try:
            logger.info(f"开始流式导入: 表={request.table_name}, 行数={len(request.excel_data)}, 模式={request.import_mode}")

            # 创建导入服务实例
            import_service = DataImportService(db, request.table_name, request.import_mode)

            # 获取当前事件循环，用于线程安全通信
            loop = asyncio.get_event_loop()

            # 定义进度回调函数（同步，将在工作线程中调用）
            def progress_callback(progress: ImportProgress):
                """导入过程中调用此回调，将事件添加到队列"""
                event_data = {
                    "type": "progress",
                    "row_index": progress.row_index,
                    "total_rows": progress.total_rows,
                    "status": progress.status,
                    "progress_percent": progress.progress_percent,
                    "message": f"正在导入第 {progress.row_index}/{progress.total_rows} 行...",
                    "error": progress.error,
                    "timestamp": datetime.utcnow().isoformat()
                }
                # 使用线程安全的方式将数据放入队列
                # call_soon_threadsafe 可以从任何线程安全地向事件循环提交任务
                loop.call_soon_threadsafe(event_queue.put_nowait, ("progress", event_data))

            # 注册回调到导入服务
            import_service.set_progress_callback(progress_callback)

            # 在后台运行导入
            async def run_import():
                try:
                    # 注意：import_data_with_callback 是同步函数，需要在线程池中运行
                    import asyncio
                    loop = asyncio.get_event_loop()
                    result = await loop.run_in_executor(
                        None,
                        import_service.import_data_simple,
                        request.excel_data
                    )
                    await event_queue.put(("import_complete", result))
                except Exception as e:
                    await event_queue.put(("import_error", e))

            # 启动导入任务
            import_task = asyncio.create_task(run_import())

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

                    elif event_type == "import_complete":
                        # 导入完成，转换并发送最终结果
                        service_result = event_data

                        # 转换为API响应格式
                        api_result = ImportResultResponse(
                            is_success=service_result.is_success,
                            total_rows=service_result.total_rows,
                            success_rows=service_result.success_rows,
                            error_rows=service_result.error_rows,
                            errors=service_result.errors
                        )

                        # 发送最终结果事件
                        complete_data = {
                            "type": "complete",
                            "result": {
                                "is_success": api_result.is_success,
                                "total_rows": api_result.total_rows,
                                "success_rows": api_result.success_rows,
                                "error_rows": api_result.error_rows,
                                "errors": api_result.errors
                            },
                            "timestamp": datetime.utcnow().isoformat()
                        }

                        yield f"event: complete\n"
                        yield f"data: {json.dumps(complete_data, ensure_ascii=False)}\n\n"

                        logger.info(f"流式导入完成: 成功={api_result.success_rows}/{api_result.total_rows}")
                        break  # 导入完成，退出循环

                    elif event_type == "import_error":
                        # 导入过程中发生错误
                        error = event_data
                        raise error

                except asyncio.TimeoutError:
                    # 超时，发送心跳保持连接
                    yield f": heartbeat\n\n"
                    continue

        except ValueError as e:
            logger.error(f"导入参数错误: {str(e)}")
            error_data = {
                "type": "error",
                "error_code": "IMPORT_ERROR",
                "message": str(e),
                "timestamp": datetime.utcnow().isoformat()
            }
            yield f"event: error\n"
            yield f"data: {json.dumps(error_data, ensure_ascii=False)}\n\n"

        except Exception as e:
            logger.error(f"导入过程中发生错误: {str(e)}")
            error_data = {
                "type": "error",
                "error_code": "INTERNAL_ERROR",
                "message": f"导入失败: {str(e)}",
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