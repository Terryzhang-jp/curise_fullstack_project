"""
简化导入API - 基于Database Architecture最佳实践

仅替换V3复杂导入逻辑，保留文件选择、验证、预览功能
"""

from typing import Dict, List, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
import logging
import uuid
import time
from datetime import datetime
from threading import Lock

from ....api.deps import get_db
from ....crud.crud_product import product as crud_product
from ....schemas.product import ProductCreate
from ....db.session import SessionLocal

logger = logging.getLogger(__name__)
router = APIRouter(tags=["simple-import"])

# 全局进度跟踪
import_progress = {}
progress_lock = Lock()

# 数据模型
class ProductImportItem(BaseModel):
    """产品导入项 - 与V3验证后数据格式匹配"""
    product_name_en: str = Field(..., description="产品英文名")
    product_name_jp: Optional[str] = None
    code: Optional[str] = None
    country_id: int = Field(..., description="国家ID")
    category_id: int = Field(..., description="分类ID") 
    supplier_id: Optional[int] = None
    port_id: Optional[int] = None
    unit: Optional[str] = None
    price: Optional[float] = None
    unit_size: Optional[str] = None
    pack_size: Optional[str] = None
    country_of_origin: Optional[str] = None
    brand: Optional[str] = None
    currency: Optional[str] = None
    effective_from: Optional[str] = None
    effective_to: Optional[str] = None
    status: Optional[bool] = True

class SimplifiedImportRequest(BaseModel):
    """简化导入请求"""
    products: List[ProductImportItem] = Field(..., description="已验证的产品列表")
    import_mode: str = Field("insert_only", description="导入模式：insert_only, skip_duplicates")
    batch_size: Optional[int] = Field(50, description="批处理大小")

def update_progress(import_id: str, **kwargs):
    """线程安全的进度更新"""
    with progress_lock:
        if import_id in import_progress:
            import_progress[import_id].update(kwargs)
            # 自动计算进度百分比
            if 'processed' in kwargs and import_progress[import_id]['total'] > 0:
                progress_pct = int((kwargs['processed'] / import_progress[import_id]['total']) * 100)
                import_progress[import_id]['progress'] = min(progress_pct, 100)

def process_import_task(import_id: str, products: List[ProductImportItem], 
                       import_mode: str, batch_size: int):
    """后台导入任务 - 遵循Database Architecture最佳实践"""
    start_time = time.time()
    
    try:
        total_count = len(products)
        
        # 初始化进度
        with progress_lock:
            import_progress[import_id] = {
                'status': 'processing',
                'progress': 0,
                'total': total_count,
                'processed': 0,
                'successful': 0,
                'failed': 0,
                'message': '正在处理...',
                'errors': [],
                'start_time': datetime.now().isoformat()
            }
        
        logger.info(f"开始简化导入 {import_id}: {total_count} 个产品")
        
        # 分批处理
        successful_count = 0
        failed_count = 0
        
        for i in range(0, total_count, batch_size):
            batch_end = min(i + batch_size, total_count)
            batch_products = products[i:batch_end]
            batch_num = (i // batch_size) + 1
            
            # 更新批次信息
            update_progress(import_id, 
                message=f'正在处理第 {batch_num} 批 ({len(batch_products)} 个产品)...'
            )
            
            # 创建独立的数据库会话 - Database Architecture最佳实践
            db = SessionLocal()
            
            try:
                batch_successful = 0
                batch_failed = 0
                
                for product_data in batch_products:
                    try:
                        if import_mode == "insert_only":
                            # 检查重复
                            existing = None
                            if product_data.code:
                                existing = crud_product.get_by_code_country_and_port(
                                    db, 
                                    code=product_data.code,
                                    country_id=product_data.country_id,
                                    port_id=product_data.port_id
                                )
                            
                            if existing:
                                with progress_lock:
                                    import_progress[import_id]['errors'].append(
                                        f"产品 '{product_data.product_name_en}' 已存在"
                                    )
                                batch_failed += 1
                                continue
                        
                        elif import_mode == "skip_duplicates":
                            # 静默跳过重复
                            existing = None
                            if product_data.code:
                                existing = crud_product.get_by_code_country_and_port(
                                    db,
                                    code=product_data.code,
                                    country_id=product_data.country_id,
                                    port_id=product_data.port_id
                                )
                            if existing:
                                continue  # 跳过，不计入失败
                        
                        # 创建产品
                        product_create = ProductCreate(**product_data.dict())
                        crud_product.create(db, obj_in=product_create)
                        batch_successful += 1
                        
                    except Exception as item_error:
                        logger.error(f"单个产品创建失败: {str(item_error)}")
                        with progress_lock:
                            import_progress[import_id]['errors'].append(
                                f"产品 '{product_data.product_name_en}': {str(item_error)}"
                            )
                        batch_failed += 1
                
                # 批量提交 - Database Architecture显式事务管理
                db.commit()
                logger.info(f"批次 {batch_num} 提交成功: +{batch_successful} 成功, +{batch_failed} 失败")
                
                successful_count += batch_successful
                failed_count += batch_failed
                
            except Exception as batch_error:
                # 批次失败时回滚 - Database Architecture最佳实践
                db.rollback()
                logger.error(f"批次 {batch_num} 整体失败: {str(batch_error)}")
                with progress_lock:
                    import_progress[import_id]['errors'].append(
                        f"批次 {batch_num} 失败: {str(batch_error)}"
                    )
                failed_count += len(batch_products)
                
            finally:
                # 确保Session关闭 - Database Architecture最佳实践
                db.close()
            
            # 更新整体进度
            processed_count = i + len(batch_products)
            update_progress(import_id,
                processed=processed_count,
                successful=successful_count,
                failed=failed_count
            )
            
            # 小延迟让前端看到进度
            time.sleep(0.05)
        
        # 完成导入
        elapsed_time = time.time() - start_time
        final_message = f'导入完成！成功: {successful_count}, 失败: {failed_count} ({elapsed_time:.1f}秒)'
        
        update_progress(import_id,
            status='completed' if failed_count == 0 else 'completed_with_errors',
            message=final_message,
            progress=100
        )
        
        logger.info(f"简化导入 {import_id} 完成: {successful_count}/{total_count}")
        
    except Exception as e:
        logger.error(f"导入任务 {import_id} 异常: {str(e)}")
        update_progress(import_id,
            status='failed',
            message=f'导入失败: {str(e)}'
        )

@router.post("/products", summary="简化产品导入")
async def import_products_simplified(
    request: SimplifiedImportRequest,
    background_tasks: BackgroundTasks
):
    """
    简化的产品导入API
    
    专门为V3页面设计：
    - 接收已验证的产品数据
    - 基于Database Architecture最佳实践
    - 实时进度跟踪
    - 批量处理优化
    """
    
    if not request.products:
        raise HTTPException(status_code=400, detail="产品列表不能为空")
    
    # 生成导入ID
    import_id = str(uuid.uuid4())
    
    logger.info(f"启动简化导入 {import_id}, {len(request.products)} 个产品")
    
    # 启动后台任务
    background_tasks.add_task(
        process_import_task,
        import_id,
        request.products,
        request.import_mode,
        request.batch_size or 50
    )
    
    return {
        "success": True,
        "import_id": import_id,
        "total": len(request.products),
        "message": "简化导入已启动",
        "status_url": f"/api/v3/simple-import/status/{import_id}"
    }

@router.get("/status/{import_id}", summary="查询导入进度")
async def get_import_status(import_id: str):
    """查询简化导入进度"""
    
    with progress_lock:
        if import_id not in import_progress:
            raise HTTPException(status_code=404, detail="导入任务不存在")
        
        progress_data = import_progress[import_id].copy()
    
    return {
        "success": True,
        "import_id": import_id,
        **progress_data
    }

@router.get("/health", summary="简化导入服务健康检查")
async def simple_import_health():
    """健康检查"""
    return {
        "service": "简化产品导入",
        "status": "healthy", 
        "version": "1.0.0",
        "active_imports": len(import_progress),
        "features": [
            "基于Database Architecture最佳实践",
            "显式事务管理", 
            "实时进度跟踪",
            "批量处理优化"
        ]
    }