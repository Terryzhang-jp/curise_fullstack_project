"""
Order Repository API Endpoints - 订单仓库API端点

提供完整的订单仓库功能API：
- 订单上传
- Gemini解析
- OCR验证
- 交叉验证
- 订单列表和详情
- 用户审核

作者: Claude Code AI Assistant
日期: 2025-11-05
"""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, or_
from typing import List, Optional
import os
import shutil
import logging
from datetime import datetime, timezone
from pathlib import Path

logger = logging.getLogger(__name__)

# ==================== 安全配置 ====================
MAX_FILE_SIZE_MB = 50  # 最大文件大小 (MB)
MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024  # 转换为字节

from app.api import deps
from app.models.models import CruiseOrder, CruiseOrderItem, FileUpload, User
from app.schemas.order_repository import (
    OrderUploadResponse,
    GeminiParseResponse,
    OCRValidationResponse,
    CrossValidationResponse,
    OrderListResponse,
    OrderListItem,
    OrderDetailResponse,
    OrderItemDetail,
    OrderReviewRequest,
    OrderReviewResponse,
    QuickConfirmResponse,
    CancelVerificationResponse,
    OrderRepositoryStats,
    ErrorResponse,
    OrderMatchResponse,
    ProductMatchResult,
    OrderHeaderUpdateRequest,
    OrderHeaderUpdateResponse
)
from app.services.order_repository_service import OrderRepositoryService
from app.core.config import settings
from app.schemas.cruise_order import (
    CruiseOrderUploadResponse,
    CruiseOrderHeader,
    CruiseOrderProduct
)
# 导入cruise_orders的临时存储
from app.api.api_v1.endpoints.cruise_orders import _temp_storage

router = APIRouter()


# ==================== 辅助函数 ====================

def save_uploaded_file(upload_file: UploadFile, destination: str) -> str:
    """
    保存上传的文件

    Args:
        upload_file: 上传的文件
        destination: 目标路径

    Returns:
        保存的文件路径
    """
    os.makedirs(os.path.dirname(destination), exist_ok=True)

    with open(destination, "wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)

    return destination


def background_ocr_validation(order_id: int, pdf_path: str):
    """
    后台OCR验证任务

    Args:
        order_id: 订单ID
        pdf_path: PDF文件路径

    注意：此函数在后台任务中运行，需要创建独立的数据库会话
    """
    from app.db.session import SessionLocal

    db = SessionLocal()
    try:
        service = OrderRepositoryService(db)
        service.validate_with_ocr(order_id, pdf_path)
        # OCR完成后自动执行交叉验证
        service.cross_validate(order_id)

    except Exception as e:
        # 记录错误日志（包含完整堆栈信息）
        logger.error(
            f"❌ Background OCR validation failed for order {order_id}: {str(e)}",
            exc_info=True
        )

        # 更新数据库状态为error（确保用户能看到错误信息）
        try:
            order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
            if order:
                order.processing_status = 'ocr_error'
                order.ocr_error_message = str(e)
                order.ocr_completed_at = datetime.now(timezone.utc)
                db.commit()
                logger.info(f"✅ Order {order_id} status updated to ocr_error")
            else:
                logger.warning(f"⚠️  Order {order_id} not found when trying to update error status")
        except Exception as db_error:
            logger.error(f"❌ Failed to update order {order_id} error status: {str(db_error)}")

    finally:
        db.close()


# ==================== API端点 ====================

@router.post("/upload", response_model=OrderUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_order(
    file: UploadFile = File(..., description="PDF订单文件"),
    country_id: int = Form(..., description="国家ID"),
    port_id: int = Form(..., description="港口ID"),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    上传订单文件并处理 (新流程)

    **流程**:
    1. 保存上传文件
    2. 创建 FileUpload 和 CruiseOrder 记录
    3. Document AI OCR 提取文本 (同步)
    4. Gemini 结构化解析 (同步)
    5. 返回解析结果

    **状态流转**: uploading → ocr_processing → gemini_parsing → parsed
    """
    # 验证文件类型
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="只支持PDF文件格式 / Only PDF files are supported"
        )

    # ==================== 安全检查: 文件大小验证 ====================
    # 读取文件内容以检查大小（FastAPI 的 UploadFile 不直接提供大小）
    file_content = await file.read()
    file_size = len(file_content)

    if file_size > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"文件过大 / File too large. 最大允许 {MAX_FILE_SIZE_MB}MB / Max allowed {MAX_FILE_SIZE_MB}MB"
        )

    if file_size == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="文件为空 / File is empty"
        )

    # 重置文件指针，以便后续保存
    await file.seek(0)

    # ==================== 安全检查: 文件名清理 ====================
    # 移除路径分隔符和特殊字符，防止路径遍历
    safe_filename = os.path.basename(file.filename or "upload.pdf")
    safe_filename = "".join(c for c in safe_filename if c.isalnum() or c in "._-")
    if not safe_filename.lower().endswith('.pdf'):
        safe_filename += '.pdf'

    # 生成文件路径
    timestamp = datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')
    filename = f"order_repo_{timestamp}_{safe_filename}"
    upload_dir = os.path.join(settings.UPLOAD_DIR, "order_repository")
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, filename)

    # ==================== 安全检查: 路径遍历防护 ====================
    # 确保最终路径在上传目录内
    upload_dir_resolved = Path(upload_dir).resolve()
    file_path_resolved = Path(file_path).resolve()
    if not str(file_path_resolved).startswith(str(upload_dir_resolved)):
        logger.warning(f"路径遍历尝试被阻止: {file_path}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="无效的文件名 / Invalid filename"
        )

    try:
        # 保存文件
        save_uploaded_file(file, file_path)

        # 创建 FileUpload 记录
        file_upload = FileUpload(
            filename=filename,
            original_filename=file.filename,
            file_path=file_path,
            file_type='pdf',
            file_size=os.path.getsize(file_path),
            country_id=country_id,
            upload_user_id=current_user.id,
            status='uploaded'
        )
        db.add(file_upload)
        db.commit()
        db.refresh(file_upload)

        # 创建订单记录
        service = OrderRepositoryService(db)
        order = service.create_order_from_upload(
            file_upload=file_upload,
            country_id=country_id,
            port_id=port_id,
            user_id=current_user.id
        )

        # 新流程: Document AI OCR + Gemini 结构化 (同步)
        result = service.process_order(
            order_id=order.id,
            pdf_path=file_path
        )

        return OrderUploadResponse(
            order_id=order.id,
            status="success",
            message=f"订单处理完成，识别到 {result['total_products']} 个产品 / "
                    f"Order processed, {result['total_products']} products found",
            processing_status=result['status']
        )

    except Exception as e:
        # 记录详细错误（服务器端日志，不暴露给客户端）
        import traceback
        error_detail = traceback.format_exc()
        logger.error(f"订单上传失败: {str(e)}\n{error_detail}")

        # 清理文件
        if os.path.exists(file_path):
            os.remove(file_path)

        # 返回通用错误消息，不暴露内部错误详情
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="订单处理失败，请稍后重试 / Order processing failed, please try again later"
        )


@router.post("/parse-gemini/{order_id}", response_model=GeminiParseResponse)
async def parse_order_with_gemini(
    order_id: int,
    country_id: int = Form(..., description="国家ID"),
    port_id: int = Form(..., description="港口ID"),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    手动触发Gemini解析（通常由upload端点自动调用）

    **使用场景**:
    - 重新解析失败的订单
    - 手动触发解析流程
    """
    # 查询订单
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"订单 {order_id} 不存在"
        )

    # 获取文件路径
    file_upload = db.query(FileUpload).filter(FileUpload.id == order.file_upload_id).first()
    if not file_upload or not os.path.exists(file_upload.file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="订单文件不存在"
        )

    try:
        service = OrderRepositoryService(db)
        result = service.parse_with_gemini(
            order_id=order_id,
            pdf_path=file_upload.file_path,
            country_id=country_id,
            port_id=port_id,
            user_id=current_user.id
        )

        return GeminiParseResponse(**result)

    except Exception as e:
        logger.error(f"Gemini解析失败 order_id={order_id}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Gemini解析失败，请稍后重试 / Gemini parsing failed, please try again later"
        )


@router.post("/validate-ocr/{order_id}", response_model=OCRValidationResponse)
async def validate_order_with_ocr(
    order_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    手动触发OCR验证（通常在后台自动执行）

    **注意**: OCR处理时间较长（约5分钟），建议使用后台任务

    **使用场景**:
    - 重新验证失败的订单
    - 手动触发验证流程
    """
    # 查询订单
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"订单 {order_id} 不存在"
        )

    # 检查Gemini解析是否完成
    if order.processing_status not in ['gemini_parsed', 'ocr_error', 'validation_complete']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="必须先完成Gemini解析才能进行OCR验证"
        )

    # 获取文件路径
    file_upload = db.query(FileUpload).filter(FileUpload.id == order.file_upload_id).first()
    if not file_upload or not os.path.exists(file_upload.file_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="订单文件不存在"
        )

    try:
        service = OrderRepositoryService(db)
        result = service.validate_with_ocr(order_id, file_upload.file_path)

        # 自动触发交叉验证
        background_tasks.add_task(background_cross_validate, order_id)

        return OCRValidationResponse(**result)

    except Exception as e:
        logger.error(f"OCR验证失败 order_id={order_id}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="OCR验证失败，请稍后重试 / OCR validation failed, please try again later"
        )


def background_cross_validate(order_id: int):
    """
    后台执行交叉验证任务，使用独立的数据库会话避免主请求session被关闭
    """
    from app.db.session import SessionLocal

    db = SessionLocal()
    try:
        service = OrderRepositoryService(db)
        service.cross_validate(order_id)
    except Exception as e:
        logger.error(
            f"❌ Background cross validation failed for order {order_id}: {str(e)}",
            exc_info=True
        )
    finally:
        db.close()


@router.post("/cross-validate/{order_id}", response_model=CrossValidationResponse)
async def cross_validate_order(
    order_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    交叉验证Gemini和OCR结果

    **前置条件**:
    - Gemini解析已完成
    - OCR验证已完成

    **功能**:
    - 逐字段对比两个解析结果
    - 标记不匹配字段
    - 生成详细验证报告
    """
    # 查询订单
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"订单 {order_id} 不存在"
        )

    # 检查状态
    if order.processing_status not in ['ocr_validated', 'validation_complete']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="必须先完成Gemini解析和OCR验证才能进行交叉验证"
        )

    try:
        service = OrderRepositoryService(db)
        result = service.cross_validate(order_id)

        return CrossValidationResponse(**result)

    except Exception as e:
        logger.error(f"交叉验证失败 order_id={order_id}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="交叉验证失败，请稍后重试 / Cross-validation failed, please try again later"
        )


@router.get("/orders", response_model=OrderListResponse)
async def get_orders(
    page: int = 1,
    page_size: int = 20,
    status: Optional[str] = None,
    search: Optional[str] = None,
    has_issues: Optional[bool] = None,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    获取订单列表

    **查询参数**:
    - page: 页码（从1开始）
    - page_size: 每页数量（1-100）
    - status: 处理状态筛选 (uploading, gemini_parsing, gemini_parsed, ocr_validating, ocr_validated, validation_complete, reviewed)
    - search: 搜索关键词（订单号）
    - has_issues: 是否有验证问题（true/false）

    **返回**: 分页的订单列表
    """
    # 验证分页参数
    if page < 1:
        page = 1
    if page_size < 1 or page_size > 100:
        page_size = 20

    # 构建查询
    query = db.query(CruiseOrder)

    # 状态筛选
    if status:
        query = query.filter(CruiseOrder.processing_status == status)

    # 搜索
    if search:
        query = query.filter(
            or_(
                CruiseOrder.order_number.ilike(f"%{search}%"),
                CruiseOrder.id == int(search) if search.isdigit() else False
            )
        )

    # 问题筛选
    if has_issues is not None:
        query = query.filter(CruiseOrder.has_validation_issues == has_issues)

    # 总数
    total = query.count()

    # 分页和排序
    orders = query.order_by(desc(CruiseOrder.created_at)).offset((page - 1) * page_size).limit(page_size).all()

    # 转换为响应格式
    items = []
    for order in orders:
        # 计算产品数量
        total_items = db.query(func.count(CruiseOrderItem.id)).filter(
            CruiseOrderItem.cruise_order_id == order.id
        ).scalar() or 0

        items.append(OrderListItem(
            id=order.id,
            order_number=order.order_number,
            processing_status=order.processing_status,
            has_validation_issues=order.has_validation_issues,
            validation_issues_count=order.validation_issues_count,
            created_at=order.created_at,
            gemini_completed_at=order.gemini_completed_at,
            ocr_completed_at=order.ocr_completed_at,
            validation_completed_at=order.validation_completed_at,
            reviewed_at=order.reviewed_at,
            gemini_processing_time=float(order.gemini_processing_time) if order.gemini_processing_time else None,
            ocr_processing_time=float(order.ocr_processing_time) if order.ocr_processing_time else None,
            # 新增订单级别字段
            ship_name=order.ship_name,
            ship_code=order.ship_code,
            destination=order.destination,
            port_code=order.port_code,
            loading_date=order.loading_date,
            supplier_name=order.supplier_name,
            total_items=total_items
        ))

    return OrderListResponse(
        total=total,
        page=page,
        page_size=page_size,
        items=items
    )


@router.get("/orders/{order_id}", response_model=OrderDetailResponse)
async def get_order_detail(
    order_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    获取订单详细信息

    **包含内容**:
    - 订单基本信息
    - 处理状态和时间线
    - 性能指标（处理时间、置信度）
    - 验证结果摘要
    - 所有订单明细（包含Gemini、OCR、Validation数据）
    - 原始JSON结果（可选）
    - 错误信息（如果有）
    """
    # 查询订单
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"订单 {order_id} 不存在"
        )

    # 查询订单明细
    items = db.query(CruiseOrderItem).filter(
        CruiseOrderItem.cruise_order_id == order_id
    ).order_by(CruiseOrderItem.line_number).all()

    # 转换明细为响应格式
    item_details = []
    for item in items:
        item_details.append(OrderItemDetail(
            id=item.id,
            line_number=item.line_number,
            # 原始字段
            product_code=item.product_code,
            product_name=item.product_name,
            quantity=item.quantity,
            unit=item.unit,
            unit_price=item.unit_price,
            # Gemini字段
            gemini_product_code=item.gemini_product_code,
            gemini_product_name=item.gemini_product_name,
            gemini_quantity=item.gemini_quantity,
            gemini_unit=item.gemini_unit,
            gemini_unit_price=item.gemini_unit_price,
            gemini_confidence=float(item.gemini_confidence) if item.gemini_confidence else None,
            # OCR字段
            ocr_product_code=item.ocr_product_code,
            ocr_product_name=item.ocr_product_name,
            ocr_quantity=item.ocr_quantity,
            ocr_unit=item.ocr_unit,
            ocr_unit_price=item.ocr_unit_price,
            ocr_confidence=float(item.ocr_confidence) if item.ocr_confidence else None,
            # Validation标记
            has_code_mismatch=item.has_code_mismatch,
            has_name_mismatch=item.has_name_mismatch,
            has_quantity_mismatch=item.has_quantity_mismatch,
            has_price_mismatch=item.has_price_mismatch,
            validation_details=item.validation_details,
            # 确认值
            confirmed_product_code=item.confirmed_product_code,
            confirmed_product_name=item.confirmed_product_name,
            confirmed_quantity=item.confirmed_quantity,
            confirmed_unit_price=item.confirmed_unit_price,
            is_manually_corrected=item.is_manually_corrected,
            correction_note=item.correction_note
        ))

    # 从file_upload获取country_id和port_id（如果存在）
    country_id = None
    port_id = None
    if order.file_upload:
        country_id = order.file_upload.country_id
        # FileUpload可能没有port_id，暂时设为None
        port_id = None

    # 构建响应
    return OrderDetailResponse(
        id=order.id,
        order_number=order.order_number,
        processing_status=order.processing_status,
        status=order.status,
        country_id=country_id,
        port_id=port_id,
        # 时间线
        created_at=order.created_at,
        gemini_started_at=order.gemini_started_at,
        gemini_completed_at=order.gemini_completed_at,
        ocr_started_at=order.ocr_started_at,
        ocr_completed_at=order.ocr_completed_at,
        validation_completed_at=order.validation_completed_at,
        reviewed_at=order.reviewed_at,
        # 性能指标
        gemini_processing_time=float(order.gemini_processing_time) if order.gemini_processing_time else None,
        ocr_processing_time=float(order.ocr_processing_time) if order.ocr_processing_time else None,
        gemini_avg_confidence=float(order.gemini_avg_confidence) if order.gemini_avg_confidence else None,
        ocr_avg_confidence=float(order.ocr_avg_confidence) if order.ocr_avg_confidence else None,
        # 验证结果
        has_validation_issues=order.has_validation_issues,
        validation_issues_count=order.validation_issues_count,
        validation_summary=order.validation_summary,
        # 原始数据
        gemini_raw_result=order.gemini_raw_result,
        ocr_raw_result=order.ocr_raw_result,
        # 错误信息
        gemini_error_message=order.gemini_error_message,
        ocr_error_message=order.ocr_error_message,
        # 明细
        items=item_details
    )


@router.patch("/orders/{order_id}/header", response_model=OrderHeaderUpdateResponse)
async def update_order_header(
    order_id: int,
    request: OrderHeaderUpdateRequest,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    更新订单头部信息

    **功能**:
    - 更新订单的 gemini_raw_result 中的头部信息
    - 支持部分更新，只更新提供的字段

    **可更新字段**:
    - ship_name: 船名
    - destination_port: 目的港
    - loading_date: 装货日期
    - port_code: 港口代码
    - vendor_name: 供应商名称
    - vendor_currency: 货币
    - phone: 电话
    - fax: 传真
    - po_number: PO号
    - order_date: 订单日期
    - delivery_location: 交货地点
    - delivery_date: 交货日期

    **权限**: 需要登录
    """
    # 查询订单
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"订单 {order_id} 不存在"
        )

    # 获取当前的 gemini_raw_result
    current_raw = order.gemini_raw_result or {}
    raw_gemini_data = current_raw.get('raw_gemini_data', {})

    # 确保 header 对象存在（前端从 raw_gemini_data.header 读取数据）
    if 'header' not in raw_gemini_data:
        raw_gemini_data['header'] = {}
    header_data = raw_gemini_data['header']

    # 更新字段（写入到 header 子对象）
    updated_fields = []
    update_data = request.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        if value is not None:
            header_data[field] = value
            updated_fields.append(field)

    # 同步更新数据库字段（gemini_raw_result 和 order 表字段保持一致）
    if 'po_number' in updated_fields and request.po_number:
        order.order_number = request.po_number
    if 'ship_name' in updated_fields:
        order.ship_name = request.ship_name
    if 'destination_port' in updated_fields:
        order.destination = request.destination_port
    if 'loading_date' in updated_fields:
        # 解析日期字符串
        if request.loading_date:
            try:
                from datetime import datetime
                # 尝试多种日期格式
                for fmt in ['%Y-%m-%d', '%Y/%m/%d', '%d/%m/%Y', '%m/%d/%Y']:
                    try:
                        order.loading_date = datetime.strptime(request.loading_date, fmt).date()
                        break
                    except ValueError:
                        continue
            except Exception as e:
                logger.warning(f"解析 loading_date 失败: {request.loading_date}, 错误: {e}")
        else:
            order.loading_date = None
    if 'vendor_name' in updated_fields:
        order.supplier_name = request.vendor_name
    if 'vendor_currency' in updated_fields:
        order.currency = request.vendor_currency
    if 'port_code' in updated_fields:
        order.port_code = request.port_code

    # 保存更新后的数据
    current_raw['raw_gemini_data'] = raw_gemini_data
    order.gemini_raw_result = current_raw

    # 标记为已手动修改
    from sqlalchemy.orm.attributes import flag_modified
    flag_modified(order, 'gemini_raw_result')

    db.commit()
    db.refresh(order)

    logger.info(f"订单 {order_id} 头部信息已更新: {updated_fields}")

    return OrderHeaderUpdateResponse(
        order_id=order_id,
        status="success",
        message=f"已更新 {len(updated_fields)} 个字段",
        updated_fields=updated_fields
    )


@router.patch("/orders/{order_id}/review", response_model=OrderReviewResponse)
async def review_order(
    order_id: int,
    request: OrderReviewRequest,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    用户审核订单并确认数据

    **功能**:
    - 接受用户对订单明细的修正
    - 更新confirmed_*字段
    - 标记is_manually_corrected
    - 更新订单状态为reviewed

    **请求体**:
    ```json
    {
      "items": [
        {
          "item_id": 456,
          "confirmed_product_code": "99PRD010586",
          "confirmed_product_name": "APPLE GOLD DELICIOUS",
          "confirmed_quantity": 115.00,
          "confirmed_unit_price": 4.40,
          "correction_note": "确认Gemini解析结果"
        }
      ]
    }
    ```
    """
    # 查询订单
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"订单 {order_id} 不存在"
        )

    # 检查状态 - 允许 parsed, validation_complete, manually_verified 状态的订单进行编辑
    if order.processing_status not in ['parsed', 'validation_complete', 'manually_verified']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="只有解析完成或已验证的订单才能编辑"
        )

    try:
        service = OrderRepositoryService(db)
        result = service.review_order(
            order_id=order_id,
            user_id=current_user.id,
            corrections=[item.dict() for item in request.items]
        )

        return OrderReviewResponse(
            order_id=result['order_id'],
            status=result['status'],
            corrected_items=result['corrected_items'],
            message=f"订单审核完成，已修正 {result['corrected_items']} 个明细"
        )

    except Exception as e:
        logger.error(f"订单审核失败 order_id={order_id}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="订单审核失败，请稍后重试 / Order review failed, please try again later"
        )


@router.post("/orders/{order_id}/quick-confirm", response_model=QuickConfirmResponse)
async def quick_confirm_order(
    order_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    快速确认订单（用于无差异订单的一键确认）

    **使用场景**:
    - 订单验证完成后无差异
    - 用户确认数据正确，无需修正

    **状态变更**: validation_complete → manually_verified
    """
    # 查询订单
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"订单 {order_id} 不存在"
        )

    # 检查状态
    if order.processing_status not in ['validation_complete', 'manually_verified']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="只有完成验证的订单才能确认"
        )

    try:
        service = OrderRepositoryService(db)
        result = service.quick_confirm_order(
            order_id=order_id,
            user_id=current_user.id
        )

        return QuickConfirmResponse(
            order_id=result['order_id'],
            status=result['status'],
            message=result['message']
        )

    except Exception as e:
        logger.error(f"订单确认失败 order_id={order_id}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="订单确认失败，请稍后重试 / Order confirmation failed, please try again later"
        )


@router.post("/orders/{order_id}/cancel-verification", response_model=CancelVerificationResponse)
async def cancel_verification(
    order_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    取消人工核验，将订单状态恢复为验证完成

    **使用场景**:
    - 人工核验后发现需要重新处理
    - 需要撤销已确认的数据

    **状态变更**: manually_verified → validation_complete
    """
    # 查询订单
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"订单 {order_id} 不存在"
        )

    # 检查状态
    if order.processing_status != 'manually_verified':
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="只有已人工核验的订单才能取消核验"
        )

    try:
        service = OrderRepositoryService(db)
        result = service.cancel_verification(
            order_id=order_id,
            user_id=current_user.id
        )

        return CancelVerificationResponse(
            order_id=result['order_id'],
            status=result['status'],
            message=result['message']
        )

    except Exception as e:
        logger.error(f"取消核验失败 order_id={order_id}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="取消核验失败，请稍后重试 / Cancel verification failed, please try again later"
        )


@router.delete("/orders/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_order(
    order_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    删除订单及其所有关联数据

    **删除内容**:
    - 订单记录 (CruiseOrder)
    - 订单明细 (CruiseOrderItem) - 级联删除
    - 上传的PDF文件 (物理文件)
    - 文件上传记录 (FileUpload)

    **权限要求**:
    - 需要登录
    - 建议限制为管理员权限（可选）
    """
    # 查询订单
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"订单 {order_id} 不存在"
        )

    try:
        # 1. 获取文件路径（删除前）
        file_upload = db.query(FileUpload).filter(FileUpload.id == order.file_upload_id).first()
        file_path = file_upload.file_path if file_upload else None

        # 2. 删除订单明细（如果有外键约束，会自动级联删除）
        db.query(CruiseOrderItem).filter(CruiseOrderItem.cruise_order_id == order_id).delete()

        # 3. 删除订单记录
        db.delete(order)

        # 4. 删除文件上传记录
        if file_upload:
            db.delete(file_upload)

        # 5. 提交数据库更改
        db.commit()

        # 6. 删除物理文件（带路径安全检查）
        if file_path:
            try:
                # 安全检查: 确保文件路径在上传目录内，防止路径遍历攻击
                upload_base_dir = Path(settings.UPLOAD_DIR).resolve()
                file_path_resolved = Path(file_path).resolve()

                if not str(file_path_resolved).startswith(str(upload_base_dir)):
                    logger.warning(f"路径遍历尝试被阻止 (删除): {file_path}")
                elif file_path_resolved.exists():
                    os.remove(file_path_resolved)
                    logger.info(f"已删除文件: {file_path}")
            except Exception as e:
                logger.warning(f"删除文件失败 {file_path}: {str(e)}")

        logger.info(f"订单 {order_id} 已被用户 {current_user.id} 删除")
        return None  # 204 No Content

    except Exception as e:
        db.rollback()
        logger.error(f"删除订单 {order_id} 失败: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="删除订单失败，请稍后重试 / Delete order failed, please try again later"
        )


@router.get("/stats", response_model=OrderRepositoryStats)
async def get_repository_stats(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    获取订单仓库统计信息

    **统计内容**:
    - 订单总数
    - 各状态订单数量
    - 平均处理时间
    - 平均置信度
    """
    # 总订单数
    total_orders = db.query(func.count(CruiseOrder.id)).scalar()

    # 待处理订单（未人工核验）
    pending_orders = db.query(func.count(CruiseOrder.id)).filter(
        CruiseOrder.processing_status != 'manually_verified'
    ).scalar()

    # 已完成订单（人工核验完成）
    completed_orders = db.query(func.count(CruiseOrder.id)).filter(
        CruiseOrder.processing_status == 'manually_verified'
    ).scalar()

    # 有问题的订单
    orders_with_issues = db.query(func.count(CruiseOrder.id)).filter(
        CruiseOrder.has_validation_issues == True
    ).scalar()

    # 平均处理时间
    avg_gemini = db.query(func.avg(CruiseOrder.gemini_processing_time)).scalar()
    avg_ocr = db.query(func.avg(CruiseOrder.ocr_processing_time)).scalar()

    # 平均置信度
    avg_gemini_conf = db.query(func.avg(CruiseOrder.gemini_avg_confidence)).scalar()
    avg_ocr_conf = db.query(func.avg(CruiseOrder.ocr_avg_confidence)).scalar()

    return OrderRepositoryStats(
        total_orders=total_orders or 0,
        pending_orders=pending_orders or 0,
        completed_orders=completed_orders or 0,
        orders_with_issues=orders_with_issues or 0,
        avg_gemini_time=float(avg_gemini) if avg_gemini else None,
        avg_ocr_time=float(avg_ocr) if avg_ocr else None,
        avg_gemini_confidence=float(avg_gemini_conf) if avg_gemini_conf else None,
        avg_ocr_confidence=float(avg_ocr_conf) if avg_ocr_conf else None
    )


@router.get("/orders/{order_id}/match-products", response_model=OrderMatchResponse)
async def match_order_products(
    order_id: int,
    refresh: bool = False,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    匹配订单产品与数据库产品

    根据产品代码和国家ID查找数据库中的匹配产品，
    并比较订单价格与数据库价格。

    **参数**:
    - refresh: 是否强制刷新（忽略缓存重新匹配）

    **返回**:
    - 每个产品的匹配状态
    - 价格对比（高于/低于/等于数据库价格）
    - 统计信息（匹配数、价格差异数等）
    """
    from datetime import datetime

    try:
        # 获取订单
        order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Order {order_id} not found"
            )

        # 如果有缓存且不需要刷新，直接返回缓存
        if not refresh and order.match_result_cache:
            logger.info(f"返回订单 {order_id} 的缓存匹配结果")
            cached = order.match_result_cache
            return OrderMatchResponse(
                order_id=cached['order_id'],
                country_id=cached.get('country_id'),
                total_items=cached['total_items'],
                matched_count=cached['matched_count'],
                unmatched_count=cached['unmatched_count'],
                price_higher_count=cached['price_higher_count'],
                price_lower_count=cached['price_lower_count'],
                price_equal_count=cached['price_equal_count'],
                results=[ProductMatchResult(**r) for r in cached['results']]
            )

        # 执行匹配
        logger.info(f"执行订单 {order_id} 的产品匹配 (refresh={refresh})")
        service = OrderRepositoryService(db)
        result = service.match_products(order_id)

        # 保存到缓存
        order.match_result_cache = result
        order.match_result_updated_at = datetime.now()
        db.commit()
        logger.info(f"订单 {order_id} 的匹配结果已缓存")

        return OrderMatchResponse(
            order_id=result['order_id'],
            country_id=result['country_id'],
            total_items=result['total_items'],
            matched_count=result['matched_count'],
            unmatched_count=result['unmatched_count'],
            price_higher_count=result['price_higher_count'],
            price_lower_count=result['price_lower_count'],
            price_equal_count=result['price_equal_count'],
            results=[ProductMatchResult(**r) for r in result['results']]
        )

    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"产品匹配失败 order_id={order_id}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="产品匹配失败，请稍后重试 / Product matching failed, please try again later"
        )


# ==================== 转换为Cruise Order ====================

@router.post("/orders/{order_id}/convert-to-cruise-order", response_model=CruiseOrderUploadResponse)
async def convert_to_cruise_order(
    order_id: int,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
):
    """
    将订单仓库中的订单转换为邮轮订单格式

    用于在人工核验完成后，将订单数据转入cruise-orders流程
    进行产品匹配、供应商分配和邮件准备

    Returns:
        CruiseOrderUploadResponse格式的数据，可直接用于cruise-orders流程
    """
    try:
        # 获取订单详情
        order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"订单 {order_id} 不存在"
            )

        # 验证订单状态
        if order.processing_status != 'manually_verified':
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"只有已核验的订单才能处理。当前状态: {order.processing_status}"
            )

        # 验证地理位置信息
        if not order.country_id or not order.port_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"订单缺少地理位置信息（国家ID: {order.country_id}, 港口ID: {order.port_id}）。请在数据库中为订单 {order_id} 设置 country_id 和 port_id。"
            )

        # 获取订单项
        items = db.query(CruiseOrderItem).filter(
            CruiseOrderItem.cruise_order_id == order_id
        ).order_by(CruiseOrderItem.line_number).all()

        if not items:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="订单没有产品明细"
            )

        # 从gemini_raw_result提取订单信息
        raw_data = (order.gemini_raw_result or {}).get('raw_gemini_data', {})

        # 转换产品列表
        products = []
        total_amount = 0

        for item in items:
            # 优先使用确认值，其次是Gemini值
            quantity = float(item.confirmed_quantity or item.gemini_quantity or item.quantity or 0)
            unit_price = float(item.confirmed_unit_price or item.gemini_unit_price or item.unit_price or 0)
            total_price = quantity * unit_price
            total_amount += total_price

            product = CruiseOrderProduct(
                product_id=None,
                product_name=item.confirmed_product_name or item.gemini_product_name or item.product_name,
                quantity=quantity,
                unit=item.gemini_unit or item.unit,  # 单位
                unit_price=unit_price,
                total_price=total_price,
                currency=raw_data.get('vendor_currency', 'USD'),
                category_id=None,
                supplier_id=None,
                item_code=item.confirmed_product_code or item.gemini_product_code or item.product_code,
                product_code=item.confirmed_product_code or item.gemini_product_code or item.product_code
            )
            products.append(product)

        # 解析delivery_date
        loading_date_str = raw_data.get('loading_date', '') or (order.loading_date.isoformat() if order.loading_date else '')
        delivery_date = datetime.now(timezone.utc)  # 默认值
        date_parsed = False
        if loading_date_str:
            try:
                # 尝试多种日期格式
                for fmt in ['%Y-%m-%d', '%Y/%m/%d', '%d/%m/%Y', '%Y-%m-%dT%H:%M:%S']:
                    try:
                        delivery_date = datetime.strptime(loading_date_str.split('T')[0] if 'T' in loading_date_str else loading_date_str, fmt.split('T')[0])
                        date_parsed = True
                        break
                    except ValueError:
                        continue

                # 如果所有格式都不匹配，记录警告
                if not date_parsed:
                    logger.warning(f"订单 {order_id}: 无法解析日期 '{loading_date_str}'，使用当前时间作为默认值")
            except Exception as e:
                logger.warning(f"订单 {order_id}: 解析日期异常 '{loading_date_str}': {e}")

        # 创建订单头
        cruise_order_header = CruiseOrderHeader(
            po_number=order.order_number,
            ship_name=raw_data.get('ship_name', order.ship_name or ''),
            ship_code=raw_data.get('ship_code', order.ship_code or ''),
            supplier_name=raw_data.get('vendor_name', order.supplier_name or ''),
            supplier_id=None,
            destination_port=raw_data.get('destination_port', order.destination or ''),
            port_id=order.port_id,
            delivery_date=delivery_date,
            currency=raw_data.get('vendor_currency', 'USD'),
            total_amount=total_amount,
            products=products
        )

        # 生成upload_id
        upload_id = int(datetime.now(timezone.utc).timestamp() * 1000)

        # 存入临时存储，供后续cruise-orders API使用
        _temp_storage[upload_id] = {
            'file_name': f"order_repo_{order.order_number}.pdf",
            'orders': [cruise_order_header],
            'errors': [],
            'country_id': order.country_id,
            'port_id': order.port_id,
            'country_name': '',  # 可以从数据库查询
            'port_name': '',
            'created_at': datetime.now(timezone.utc),
            'source': 'order_repository',
            'source_order_id': order_id
        }

        logger.info(f"订单仓库订单 {order_id} 已转换为cruise-order格式，upload_id={upload_id}")

        return CruiseOrderUploadResponse(
            upload_id=upload_id,
            file_name=f"order_repo_{order.order_number}.pdf",
            total_orders=1,
            total_products=len(products),
            orders=[cruise_order_header],
            status="converted",
            created_at=datetime.now(timezone.utc),
            country_id=order.country_id,  # 返回订单的国家ID
            port_id=order.port_id         # 返回订单的港口ID
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"转换订单失败 order_id={order_id}: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="转换订单失败，请稍后重试 / Convert order failed, please try again later"
        )
