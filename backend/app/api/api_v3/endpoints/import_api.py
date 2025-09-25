"""
导入API端点

提供数据导入相关的RESTful接口：
1. 验证通过数据的导入
2. 完整流程导入（验证+导入）
3. 导入模式选择
4. 导入进度跟踪
5. 导入历史和统计
"""

from typing import Dict, List, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks, Query
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
import logging
from datetime import datetime
import uuid

from ....db.session import get_db
from ....services.validation import DataImportService
from ....services.validation.data_import_service import ImportMode

logger = logging.getLogger(__name__)

router = APIRouter(tags=["import"])


# Pydantic模型
class ImportDataRequest(BaseModel):
    """导入数据请求"""
    data: List[Dict[str, Any]] = Field(..., description="要导入的数据列表")
    table_name: str = Field(..., description="目标表名")
    import_mode: str = Field("insert_only", description="导入模式")
    batch_size: Optional[int] = Field(100, description="批次大小")
    dry_run: Optional[bool] = Field(False, description="是否为测试运行")


class ImportConfigModel(BaseModel):
    """导入配置"""
    import_mode: str = Field("insert_only", description="导入模式")
    batch_size: Optional[int] = Field(100, description="批次大小") 
    dry_run: Optional[bool] = Field(False, description="是否为测试运行")
    notification_email: Optional[str] = Field(None, description="通知邮箱")
    validation_config: Optional[Dict[str, Any]] = Field(None, description="验证配置")


# 导入状态管理
import_status = {}


@router.get("/modes", summary="获取支持的导入模式")
async def get_import_modes():
    """获取支持的导入模式列表"""
    return {
        "success": True,
        "import_modes": [
            {
                "mode": "insert_only",
                "name": "仅插入",
                "description": "只插入新记录，遇到重复记录时报错"
            },
            {
                "mode": "update_only", 
                "name": "仅更新",
                "description": "只更新已存在的记录，不插入新记录"
            },
            {
                "mode": "upsert",
                "name": "插入或更新", 
                "description": "插入新记录或更新已存在的记录"
            },
            {
                "mode": "replace",
                "name": "替换",
                "description": "替换已存在的记录"
            },
            {
                "mode": "skip_duplicates",
                "name": "跳过重复",
                "description": "跳过重复记录，只插入新记录"
            }
        ]
    }


@router.post("/data", summary="导入验证通过的数据")
async def import_validated_data(
    request: ImportDataRequest,
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db)
):
    """
    导入验证通过的数据
    """
    try:
        # 生成导入ID
        import_id = str(uuid.uuid4())
        
        # 验证导入模式
        try:
            import_mode_enum = ImportMode(request.import_mode)
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=f"无效的导入模式: {request.import_mode}"
            )
        
        # 初始化导入状态
        import_status[import_id] = {
            "status": "processing",
            "table_name": request.table_name,
            "import_mode": request.import_mode,
            "total_records": len(request.data),
            "progress": 0,
            "message": "导入处理中...",
            "created_at": datetime.now().isoformat(),
            "result": None
        }
        
        # 创建服务
        service = DataImportService(db)
        
        # 判断是否需要后台处理
        if len(request.data) > 500 or not request.dry_run:  # 大数据量或实际导入使用后台处理
            background_tasks.add_task(
                _import_data_background,
                import_id, service, request.data, request.table_name,
                import_mode_enum, request.batch_size, request.dry_run
            )
            
            return {
                "success": True,
                "import_id": import_id,
                "status": "processing",
                "message": "导入任务已创建，请查询进度",
                "status_url": f"/api/v3/import/status/{import_id}",
                "estimated_time": len(request.data) // 100 + 1  # 估计时间（秒）
            }
        else:
            # 小数据量同步处理
            result = service.import_validated_data(
                validated_data=request.data,
                table_name=request.table_name,
                import_mode=import_mode_enum,
                batch_size=request.batch_size,
                dry_run=request.dry_run
            )
            
            # 更新状态
            import_status[import_id].update({
                "status": "completed" if result.success else "failed",
                "progress": 100,
                "message": "导入完成",
                "result": result.to_dict()
            })
            
            return {
                "success": result.success,
                "import_id": import_id,
                "result": result.to_dict()
            }
        
    except Exception as e:
        logger.error(f"Data import failed: {str(e)}")
        if import_id in import_status:
            import_status[import_id].update({
                "status": "failed",
                "message": f"导入失败: {str(e)}"
            })
        raise HTTPException(status_code=500, detail=f"导入失败: {str(e)}")


@router.post("/file", summary="文件完整导入（验证+导入）")
async def import_from_file(
    table_name: str = Form(..., description="目标表名"),
    import_mode: str = Form("insert_only", description="导入模式"),
    batch_size: Optional[int] = Form(100, description="批次大小"),
    dry_run: Optional[bool] = Form(False, description="是否为测试运行"),
    validation_level: Optional[str] = Form("normal", description="验证级别"),
    file: UploadFile = File(..., description="上传文件"),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db)
):
    """
    文件完整导入（验证+导入一体化）
    """
    try:
        # 生成导入ID
        import_id = str(uuid.uuid4())
        
        # 验证导入模式
        try:
            import_mode_enum = ImportMode(import_mode)
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=f"无效的导入模式: {import_mode}"
            )
        
        # 读取文件
        file_content = await file.read()
        
        # 初始化状态
        import_status[import_id] = {
            "type": "file_import",
            "status": "processing", 
            "filename": file.filename,
            "table_name": table_name,
            "import_mode": import_mode,
            "file_size": len(file_content),
            "progress": 0,
            "message": "文件导入处理中...",
            "created_at": datetime.now().isoformat(),
            "validation_result": None,
            "import_result": None
        }
        
        # 创建配置
        validation_config = {}
        if validation_level:
            validation_config["validation_level"] = validation_level
        
        import_config = {
            "batch_size": batch_size,
            "dry_run": dry_run
        }
        
        # 后台处理
        background_tasks.add_task(
            _import_file_background,
            import_id, file_content, file.filename, table_name,
            import_mode_enum, validation_config, import_config, db
        )
        
        return {
            "success": True,
            "import_id": import_id,
            "filename": file.filename,
            "table_name": table_name,
            "import_mode": import_mode,
            "status": "processing",
            "message": "文件导入任务已创建",
            "status_url": f"/api/v3/import/status/{import_id}"
        }
        
    except Exception as e:
        logger.error(f"File import failed: {str(e)}")
        if import_id in import_status:
            import_status[import_id].update({
                "status": "failed",
                "message": f"文件导入失败: {str(e)}"
            })
        raise HTTPException(status_code=500, detail=f"文件导入失败: {str(e)}")


@router.get("/status/{import_id}", summary="查询导入状态")
async def get_import_status(import_id: str):
    """查询导入状态"""
    if import_id not in import_status:
        raise HTTPException(status_code=404, detail="导入记录不存在")
    
    status_info = import_status[import_id].copy()
    
    # 计算运行时间
    created_at = datetime.fromisoformat(status_info["created_at"])
    elapsed_time = (datetime.now() - created_at).total_seconds()
    status_info["elapsed_time"] = elapsed_time
    
    return {
        "success": True,
        "import_id": import_id,
        **status_info
    }


@router.post("/dry-run", summary="导入测试运行")
async def import_dry_run(
    request: ImportDataRequest,
    db: Session = Depends(get_db)
):
    """
    导入测试运行（不实际写入数据库）
    """
    try:
        # 强制设置为测试模式
        request.dry_run = True
        
        # 验证导入模式
        try:
            import_mode_enum = ImportMode(request.import_mode)
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=f"无效的导入模式: {request.import_mode}"
            )
        
        # 创建服务并执行测试
        service = DataImportService(db)
        result = service.import_validated_data(
            validated_data=request.data,
            table_name=request.table_name,
            import_mode=import_mode_enum,
            batch_size=request.batch_size,
            dry_run=True
        )
        
        return {
            "success": True,
            "dry_run": True,
            "table_name": request.table_name,
            "import_mode": request.import_mode,
            "result": result.to_dict(),
            "message": "测试运行完成，未实际写入数据"
        }
        
    except Exception as e:
        logger.error(f"Import dry run failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"测试运行失败: {str(e)}")


@router.get("/history", summary="获取导入历史")
async def get_import_history(
    limit: int = Query(20, description="返回记录数量"),
    table_name: Optional[str] = Query(None, description="筛选表名"),
    status: Optional[str] = Query(None, description="筛选状态")
):
    """获取导入历史记录"""
    try:
        # 过滤和排序
        filtered_history = []
        for import_id, info in import_status.items():
            if table_name and info.get("table_name") != table_name:
                continue
            if status and info.get("status") != status:
                continue
            
            filtered_history.append({
                "import_id": import_id,
                **info
            })
        
        # 按创建时间排序
        filtered_history.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        
        # 限制数量
        limited_history = filtered_history[:limit]
        
        return {
            "success": True,
            "total": len(filtered_history),
            "limit": limit,
            "history": limited_history
        }
        
    except Exception as e:
        logger.error(f"Failed to get import history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats", summary="获取导入统计")
async def get_import_stats():
    """获取导入统计信息"""
    try:
        # 计算统计信息
        total_imports = len(import_status)
        completed_imports = len([s for s in import_status.values() if s.get("status") == "completed"])
        failed_imports = len([s for s in import_status.values() if s.get("status") == "failed"])
        processing_imports = len([s for s in import_status.values() if s.get("status") == "processing"])
        
        # 按表名统计
        table_stats = {}
        for info in import_status.values():
            table_name = info.get("table_name")
            if table_name:
                if table_name not in table_stats:
                    table_stats[table_name] = {"total": 0, "completed": 0, "failed": 0}
                table_stats[table_name]["total"] += 1
                if info.get("status") == "completed":
                    table_stats[table_name]["completed"] += 1
                elif info.get("status") == "failed":
                    table_stats[table_name]["failed"] += 1
        
        # 按导入模式统计
        mode_stats = {}
        for info in import_status.values():
            mode = info.get("import_mode", "unknown")
            mode_stats[mode] = mode_stats.get(mode, 0) + 1
        
        return {
            "success": True,
            "overall_stats": {
                "total_imports": total_imports,
                "completed_imports": completed_imports,
                "failed_imports": failed_imports,
                "processing_imports": processing_imports,
                "success_rate": round(completed_imports / total_imports * 100, 2) if total_imports > 0 else 0
            },
            "table_stats": table_stats,
            "mode_stats": mode_stats
        }
        
    except Exception as e:
        logger.error(f"Failed to get import stats: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/history/{import_id}", summary="删除导入记录")
async def delete_import_record(import_id: str):
    """删除导入记录"""
    if import_id not in import_status:
        raise HTTPException(status_code=404, detail="导入记录不存在")
    
    # 检查是否正在处理
    if import_status[import_id].get("status") == "processing":
        raise HTTPException(status_code=400, detail="无法删除正在处理的导入记录")
    
    # 删除记录
    del import_status[import_id]
    
    return {
        "success": True,
        "message": f"导入记录 {import_id} 已删除"
    }


# 后台任务函数
def _import_data_background(import_id: str, service: DataImportService, data: List[Dict[str, Any]],
                          table_name: str, import_mode: ImportMode, batch_size: Optional[int], dry_run: bool):
    """后台导入数据"""
    try:
        # 更新进度
        import_status[import_id]["progress"] = 10
        import_status[import_id]["message"] = "开始导入数据..."
        
        # 执行导入
        result = service.import_validated_data(
            validated_data=data,
            table_name=table_name,
            import_mode=import_mode,
            batch_size=batch_size,
            dry_run=dry_run
        )
        
        # 更新状态
        import_status[import_id].update({
            "status": "completed" if result.success else "failed",
            "progress": 100,
            "message": "导入完成" if result.success else "导入失败",
            "result": result.to_dict()
        })
        
    except Exception as e:
        logger.error(f"Background import failed for {import_id}: {str(e)}")
        import_status[import_id].update({
            "status": "failed",
            "message": f"导入失败: {str(e)}",
            "result": {"success": False, "error": str(e)}
        })


def _import_file_background(import_id: str, file_content: bytes, filename: str, table_name: str,
                          import_mode: ImportMode, validation_config: Dict[str, Any], 
                          import_config: Dict[str, Any], db: Session):
    """后台文件导入"""
    try:
        # 更新进度
        import_status[import_id]["progress"] = 10
        import_status[import_id]["message"] = "开始文件导入..."
        
        # 创建服务
        service = DataImportService(db)
        
        # 执行完整导入（验证+导入）
        result = service.import_from_file(
            file_content=file_content,
            filename=filename,
            table_name=table_name,
            import_mode=import_mode,
            validation_config=validation_config,
            import_config=import_config
        )
        
        # 更新状态
        import_status[import_id].update({
            "status": "completed" if result.get("success", False) else "failed",
            "progress": 100,
            "message": "文件导入完成" if result.get("success", False) else "文件导入失败",
            "validation_result": result.get("validation_result"),
            "import_result": result.get("import_result")
        })
        
    except Exception as e:
        logger.error(f"Background file import failed for {import_id}: {str(e)}")
        import_status[import_id].update({
            "status": "failed",
            "message": f"文件导入失败: {str(e)}"
        })