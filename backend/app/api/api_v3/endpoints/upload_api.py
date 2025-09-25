"""
上传API端点

提供文件上传和处理相关的RESTful接口：
1. 单纯文件上传
2. 上传+验证一体化接口
3. 批量文件上传
4. 上传进度跟踪
5. 上传历史记录
"""

from typing import Dict, List, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query, BackgroundTasks
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
import logging
from datetime import datetime
import uuid
import os
import tempfile

from ....db.session import get_db
from ....services.validation import UploadValidationService
from ....validators import ValidationLevel, ProcessingMode
from ....core.config import settings

logger = logging.getLogger(__name__)

router = APIRouter(tags=["upload"])


# Pydantic模型
class UploadConfigModel(BaseModel):
    """上传配置模型"""
    validation_level: Optional[str] = Field("normal", description="验证级别")
    auto_validate: Optional[bool] = Field(True, description="是否自动验证")
    save_file: Optional[bool] = Field(False, description="是否保存文件到服务器")
    notification_email: Optional[str] = Field(None, description="通知邮箱")


class BatchUploadRequest(BaseModel):
    """批量上传请求"""
    table_name: str = Field(..., description="目标表名")
    config: Optional[UploadConfigModel] = Field(None, description="上传配置")


# 内存中的上传状态管理（生产环境应使用Redis等）
upload_status = {}


@router.post("/single", summary="单文件上传")
async def upload_single_file(
    table_name: str = Form(..., description="目标表名"),
    validation_level: Optional[str] = Form("normal", description="验证级别"),
    auto_validate: Optional[bool] = Form(True, description="是否自动验证"),
    save_file: Optional[bool] = Form(False, description="是否保存到服务器"),
    file: UploadFile = File(..., description="上传文件"),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db)
):
    """
    单文件上传接口
    
    支持的操作：
    - 仅上传文件
    - 上传+验证
    - 上传+验证+保存
    """
    try:
        # 生成上传ID
        upload_id = str(uuid.uuid4())
        
        # 初始化上传状态
        upload_status[upload_id] = {
            "status": "uploading",
            "filename": file.filename,
            "table_name": table_name,
            "progress": 0,
            "message": "文件上传中...",
            "created_at": datetime.now().isoformat(),
            "validation_result": None,
            "file_path": None
        }
        
        # 检查文件
        if not file.filename:
            raise HTTPException(status_code=400, detail="文件名不能为空")
        
        # 读取文件内容
        file_content = await file.read()
        upload_status[upload_id]["progress"] = 30
        upload_status[upload_id]["message"] = "文件读取完成"
        
        # 保存文件（如果需要）
        file_path = None
        if save_file:
            upload_status[upload_id]["message"] = "保存文件中..."
            file_path = await _save_uploaded_file(file.filename, file_content)
            upload_status[upload_id]["file_path"] = file_path
            upload_status[upload_id]["progress"] = 50
        
        # 自动验证（如果需要）
        validation_result = None
        if auto_validate:
            upload_status[upload_id]["message"] = "验证文件中..."
            upload_status[upload_id]["progress"] = 60
            
            # 异步执行验证
            if len(file_content) > 1024 * 1024:  # 文件大于1MB，使用后台任务
                background_tasks.add_task(
                    _validate_file_background, 
                    upload_id, file_content, file.filename, table_name, validation_level, db
                )
                validation_result = {"status": "processing", "message": "大文件验证中，请稍后查询结果"}
            else:
                # 小文件直接验证
                validation_result = await _validate_file_sync(
                    upload_id, file_content, file.filename, table_name, validation_level, db
                )
        
        # 更新状态
        upload_status[upload_id].update({
            "status": "completed" if not auto_validate or validation_result.get("status") != "processing" else "processing",
            "progress": 100,
            "message": "上传完成",
            "validation_result": validation_result
        })
        
        return {
            "success": True,
            "upload_id": upload_id,
            "filename": file.filename,
            "table_name": table_name,
            "file_size": len(file_content),
            "file_saved": save_file,
            "auto_validated": auto_validate,
            "validation_result": validation_result,
            "status_url": f"/api/v3/upload/status/{upload_id}"
        }
        
    except Exception as e:
        logger.error(f"Single file upload failed: {str(e)}")
        if upload_id in upload_status:
            upload_status[upload_id].update({
                "status": "failed",
                "message": f"上传失败: {str(e)}",
                "progress": 0
            })
        raise HTTPException(status_code=500, detail=f"上传失败: {str(e)}")


@router.post("/batch", summary="批量文件上传")
async def upload_batch_files(
    table_name: str = Form(..., description="目标表名"),
    validation_level: Optional[str] = Form("normal", description="验证级别"),
    files: List[UploadFile] = File(..., description="上传文件列表"),
    background_tasks: BackgroundTasks = BackgroundTasks(),
    db: Session = Depends(get_db)
):
    """
    批量文件上传接口
    """
    try:
        if len(files) > 10:  # 限制批量上传数量
            raise HTTPException(status_code=400, detail="批量上传文件数量不能超过10个")
        
        batch_id = str(uuid.uuid4())
        upload_results = []
        
        # 初始化批量状态
        upload_status[batch_id] = {
            "type": "batch",
            "status": "processing",
            "total_files": len(files),
            "completed_files": 0,
            "failed_files": 0,
            "results": [],
            "created_at": datetime.now().isoformat()
        }
        
        # 处理每个文件
        for i, file in enumerate(files):
            try:
                file_content = await file.read()
                
                # 创建单个上传任务
                single_result = {
                    "filename": file.filename,
                    "status": "completed",
                    "file_size": len(file_content),
                    "validation_result": None
                }
                
                # 添加到后台验证队列
                background_tasks.add_task(
                    _validate_file_for_batch, 
                    batch_id, i, file_content, file.filename, table_name, validation_level, db
                )
                
                upload_results.append(single_result)
                
            except Exception as e:
                logger.error(f"Failed to process file {file.filename}: {str(e)}")
                upload_results.append({
                    "filename": file.filename,
                    "status": "failed",
                    "error": str(e)
                })
                upload_status[batch_id]["failed_files"] += 1
        
        upload_status[batch_id]["results"] = upload_results
        
        return {
            "success": True,
            "batch_id": batch_id,
            "table_name": table_name,
            "total_files": len(files),
            "files": upload_results,
            "status_url": f"/api/v3/upload/batch-status/{batch_id}"
        }
        
    except Exception as e:
        logger.error(f"Batch upload failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"批量上传失败: {str(e)}")


@router.get("/status/{upload_id}", summary="查询上传状态")
async def get_upload_status(upload_id: str):
    """查询上传状态"""
    if upload_id not in upload_status:
        raise HTTPException(status_code=404, detail="上传记录不存在")
    
    status_info = upload_status[upload_id].copy()
    
    # 计算运行时间
    created_at = datetime.fromisoformat(status_info["created_at"])
    elapsed_time = (datetime.now() - created_at).total_seconds()
    status_info["elapsed_time"] = elapsed_time
    
    return {
        "success": True,
        "upload_id": upload_id,
        **status_info
    }


@router.get("/batch-status/{batch_id}", summary="查询批量上传状态")
async def get_batch_upload_status(batch_id: str):
    """查询批量上传状态"""
    if batch_id not in upload_status:
        raise HTTPException(status_code=404, detail="批量上传记录不存在")
    
    status_info = upload_status[batch_id].copy()
    
    return {
        "success": True,
        "batch_id": batch_id,
        **status_info
    }


@router.get("/history", summary="获取上传历史")
async def get_upload_history(
    limit: int = Query(20, description="返回记录数量"),
    table_name: Optional[str] = Query(None, description="筛选表名")
):
    """获取上传历史记录"""
    try:
        # 过滤和排序
        filtered_history = []
        for upload_id, info in upload_status.items():
            if table_name and info.get("table_name") != table_name:
                continue
            
            filtered_history.append({
                "upload_id": upload_id,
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
        logger.error(f"Failed to get upload history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/history/{upload_id}", summary="删除上传记录")
async def delete_upload_record(upload_id: str):
    """删除上传记录"""
    if upload_id not in upload_status:
        raise HTTPException(status_code=404, detail="上传记录不存在")
    
    # 删除文件（如果存在）
    record = upload_status[upload_id]
    if record.get("file_path") and os.path.exists(record["file_path"]):
        try:
            os.remove(record["file_path"])
        except Exception as e:
            logger.warning(f"Failed to delete file {record['file_path']}: {str(e)}")
    
    # 删除记录
    del upload_status[upload_id]
    
    return {
        "success": True,
        "message": f"上传记录 {upload_id} 已删除"
    }


@router.post("/validate-uploaded", summary="验证已上传文件")
async def validate_uploaded_file(
    upload_id: str = Form(..., description="上传ID"),
    table_name: str = Form(..., description="目标表名"),
    validation_level: Optional[str] = Form("normal", description="验证级别"),
    db: Session = Depends(get_db)
):
    """验证已上传的文件"""
    if upload_id not in upload_status:
        raise HTTPException(status_code=404, detail="上传记录不存在")
    
    record = upload_status[upload_id]
    
    # 检查是否有保存的文件
    if not record.get("file_path") or not os.path.exists(record["file_path"]):
        raise HTTPException(status_code=400, detail="文件未保存或已丢失")
    
    try:
        # 读取文件
        with open(record["file_path"], "rb") as f:
            file_content = f.read()
        
        # 验证文件
        service = UploadValidationService(db)
        validation_result = service.validate_file_upload(
            file_content=file_content,
            filename=record["filename"],
            table_name=table_name,
            validation_level=ValidationLevel(validation_level) if validation_level else None
        )
        
        # 更新记录
        upload_status[upload_id]["validation_result"] = validation_result
        
        return JSONResponse(content=validation_result)
        
    except Exception as e:
        logger.error(f"Failed to validate uploaded file: {str(e)}")
        raise HTTPException(status_code=500, detail=f"验证失败: {str(e)}")


# 辅助函数
async def _save_uploaded_file(filename: str, content: bytes) -> str:
    """保存上传文件"""
    # 创建上传目录
    upload_dir = os.path.join(tempfile.gettempdir(), "cruise_uploads")
    os.makedirs(upload_dir, exist_ok=True)
    
    # 生成唯一文件名
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_filename = f"{timestamp}_{filename}"
    file_path = os.path.join(upload_dir, safe_filename)
    
    # 保存文件
    with open(file_path, "wb") as f:
        f.write(content)
    
    return file_path


async def _validate_file_sync(upload_id: str, file_content: bytes, filename: str, 
                            table_name: str, validation_level: str, db: Session) -> Dict[str, Any]:
    """同步验证文件"""
    try:
        service = UploadValidationService(db)
        validation_result = service.validate_file_upload(
            file_content=file_content,
            filename=filename,
            table_name=table_name,
            validation_level=ValidationLevel(validation_level) if validation_level else None
        )
        
        upload_status[upload_id]["progress"] = 100
        upload_status[upload_id]["message"] = "验证完成"
        
        return validation_result
        
    except Exception as e:
        upload_status[upload_id]["status"] = "failed"
        upload_status[upload_id]["message"] = f"验证失败: {str(e)}"
        return {"success": False, "error": str(e)}


def _validate_file_background(upload_id: str, file_content: bytes, filename: str, 
                            table_name: str, validation_level: str, db: Session):
    """后台验证文件"""
    try:
        service = UploadValidationService(db)
        validation_result = service.validate_file_upload(
            file_content=file_content,
            filename=filename,
            table_name=table_name,
            validation_level=ValidationLevel(validation_level) if validation_level else None
        )
        
        upload_status[upload_id].update({
            "status": "completed",
            "progress": 100,
            "message": "验证完成",
            "validation_result": validation_result
        })
        
    except Exception as e:
        logger.error(f"Background validation failed for {upload_id}: {str(e)}")
        upload_status[upload_id].update({
            "status": "failed",
            "message": f"验证失败: {str(e)}",
            "validation_result": {"success": False, "error": str(e)}
        })


def _validate_file_for_batch(batch_id: str, file_index: int, file_content: bytes, 
                           filename: str, table_name: str, validation_level: str, db: Session):
    """批量验证中的单个文件"""
    try:
        service = UploadValidationService(db)
        validation_result = service.validate_file_upload(
            file_content=file_content,
            filename=filename,
            table_name=table_name,
            validation_level=ValidationLevel(validation_level) if validation_level else None
        )
        
        # 更新批量状态
        if batch_id in upload_status:
            upload_status[batch_id]["results"][file_index]["validation_result"] = validation_result
            upload_status[batch_id]["completed_files"] += 1
            
            # 检查是否全部完成
            batch_info = upload_status[batch_id]
            if batch_info["completed_files"] + batch_info["failed_files"] >= batch_info["total_files"]:
                upload_status[batch_id]["status"] = "completed"
        
    except Exception as e:
        logger.error(f"Batch file validation failed: {str(e)}")
        if batch_id in upload_status:
            upload_status[batch_id]["results"][file_index]["validation_result"] = {
                "success": False, "error": str(e)
            }
            upload_status[batch_id]["failed_files"] += 1