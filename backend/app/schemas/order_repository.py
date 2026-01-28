"""
Order Repository Schemas - 订单仓库数据验证模式

定义所有API请求和响应的Pydantic模型

作者: Claude Code AI Assistant
日期: 2025-11-05
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from decimal import Decimal


# ==================== 基础模型 ====================

class OrderRepositoryBase(BaseModel):
    """订单仓库基础模型"""
    order_number: Optional[str] = None
    country_id: Optional[int] = None
    port_id: Optional[int] = None


class OrderItemBase(BaseModel):
    """订单明细基础模型"""
    line_number: int
    product_code: Optional[str] = None
    product_name: str
    quantity: Decimal
    unit: Optional[str] = None
    unit_price: Optional[Decimal] = None


# ==================== 上传相关 ====================

class OrderUploadRequest(BaseModel):
    """订单上传请求"""
    country_id: int = Field(..., description="国家ID")
    port_id: int = Field(..., description="港口ID")

    class Config:
        json_schema_extra = {
            "example": {
                "country_id": 1,
                "port_id": 5
            }
        }


class OrderUploadResponse(BaseModel):
    """订单上传响应"""
    order_id: int
    status: str
    message: str
    processing_status: str

    class Config:
        json_schema_extra = {
            "example": {
                "order_id": 123,
                "status": "success",
                "message": "订单已上传，正在解析...",
                "processing_status": "gemini_parsing"
            }
        }


# ==================== 解析结果相关 ====================

class GeminiParseResponse(BaseModel):
    """Gemini解析结果响应"""
    order_id: int
    status: str
    total_products: int
    processing_time: float
    avg_confidence: Optional[float] = None

    class Config:
        json_schema_extra = {
            "example": {
                "order_id": 123,
                "status": "gemini_parsed",
                "total_products": 10,
                "processing_time": 28.5,
                "avg_confidence": 98.5
            }
        }


class OCRValidationResponse(BaseModel):
    """OCR验证结果响应"""
    order_id: int
    status: str
    total_texts: int
    processing_time: float
    avg_confidence: Optional[float] = None

    class Config:
        json_schema_extra = {
            "example": {
                "order_id": 123,
                "status": "ocr_validated",
                "total_texts": 156,
                "processing_time": 285.3,
                "avg_confidence": 96.8
            }
        }


class CrossValidationResponse(BaseModel):
    """交叉验证响应"""
    order_id: int
    has_issues: bool
    issues_count: int
    validation_summary: Dict[str, Any]

    class Config:
        json_schema_extra = {
            "example": {
                "order_id": 123,
                "has_issues": True,
                "issues_count": 3,
                "validation_summary": {
                    "status": "warning",
                    "critical_issues_count": 0
                }
            }
        }


# ==================== 订单列表和详情 ====================

class OrderListQuery(BaseModel):
    """订单列表查询参数"""
    page: int = Field(default=1, ge=1, description="页码")
    page_size: int = Field(default=20, ge=1, le=100, description="每页数量")
    status: Optional[str] = Field(default=None, description="处理状态筛选")
    search: Optional[str] = Field(default=None, description="搜索关键词")
    has_issues: Optional[bool] = Field(default=None, description="是否有验证问题")

    class Config:
        json_schema_extra = {
            "example": {
                "page": 1,
                "page_size": 20,
                "status": "validation_complete",
                "search": "68007850",
                "has_issues": True
            }
        }


class OrderListItem(BaseModel):
    """订单列表项"""
    id: int
    order_number: str
    processing_status: Optional[str] = None
    has_validation_issues: bool
    validation_issues_count: int
    created_at: datetime
    gemini_completed_at: Optional[datetime] = None
    ocr_completed_at: Optional[datetime] = None
    validation_completed_at: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None
    gemini_processing_time: Optional[float] = None
    ocr_processing_time: Optional[float] = None
    # 订单级别信息
    ship_name: Optional[str] = None
    ship_code: Optional[str] = None
    destination: Optional[str] = None
    port_code: Optional[str] = None
    loading_date: Optional[datetime] = None
    supplier_name: Optional[str] = None
    total_items: Optional[int] = None

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": 123,
                "order_number": "68007850",
                "processing_status": "validation_complete",
                "has_validation_issues": True,
                "validation_issues_count": 3,
                "created_at": "2025-11-05T12:00:00Z",
                "gemini_completed_at": "2025-11-05T12:00:30Z",
                "ocr_completed_at": "2025-11-05T12:05:45Z",
                "validation_completed_at": "2025-11-05T12:05:50Z",
                "reviewed_at": None,
                "gemini_processing_time": 28.5,
                "ocr_processing_time": 285.3,
                "ship_name": "CELEBRITY SOLSTICE",
                "ship_code": "SL-0650",
                "destination": "BANGKOK",
                "port_code": "BKK",
                "loading_date": "2024-11-07T00:00:00Z",
                "supplier_name": "THREE WIN CO LTD",
                "total_items": 12
            }
        }


class OrderListResponse(BaseModel):
    """订单列表响应"""
    total: int
    page: int
    page_size: int
    items: List[OrderListItem]

    class Config:
        json_schema_extra = {
            "example": {
                "total": 50,
                "page": 1,
                "page_size": 20,
                "items": []
            }
        }


# ==================== 订单明细项 ====================

class OrderItemDetail(BaseModel):
    """订单明细详情"""
    id: int
    line_number: int

    # 原始字段
    product_code: Optional[str] = None
    product_name: str
    quantity: Decimal
    unit: Optional[str] = None
    unit_price: Optional[Decimal] = None

    # Gemini解析字段
    gemini_product_code: Optional[str] = None
    gemini_product_name: Optional[str] = None
    gemini_quantity: Optional[Decimal] = None
    gemini_unit: Optional[str] = None
    gemini_unit_price: Optional[Decimal] = None
    gemini_confidence: Optional[float] = None

    # OCR解析字段
    ocr_product_code: Optional[str] = None
    ocr_product_name: Optional[str] = None
    ocr_quantity: Optional[Decimal] = None
    ocr_unit: Optional[str] = None
    ocr_unit_price: Optional[Decimal] = None
    ocr_confidence: Optional[float] = None

    # Validation标记
    has_code_mismatch: bool
    has_name_mismatch: bool
    has_quantity_mismatch: bool
    has_price_mismatch: bool
    validation_details: Optional[Dict[str, Any]] = None

    # 确认值
    confirmed_product_code: Optional[str] = None
    confirmed_product_name: Optional[str] = None
    confirmed_quantity: Optional[Decimal] = None
    confirmed_unit_price: Optional[Decimal] = None
    is_manually_corrected: bool
    correction_note: Optional[str] = None

    class Config:
        from_attributes = True


class OrderDetailResponse(BaseModel):
    """订单详情响应"""
    # 订单基本信息
    id: int
    order_number: str
    processing_status: Optional[str] = None
    status: str
    country_id: Optional[int] = None
    port_id: Optional[int] = None

    # 处理状态和时间
    created_at: datetime
    gemini_started_at: Optional[datetime] = None
    gemini_completed_at: Optional[datetime] = None
    ocr_started_at: Optional[datetime] = None
    ocr_completed_at: Optional[datetime] = None
    validation_completed_at: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None

    # 性能指标
    gemini_processing_time: Optional[float] = None
    ocr_processing_time: Optional[float] = None
    gemini_avg_confidence: Optional[float] = None
    ocr_avg_confidence: Optional[float] = None

    # 验证结果
    has_validation_issues: bool
    validation_issues_count: int
    validation_summary: Optional[Dict[str, Any]] = None

    # 原始结果
    gemini_raw_result: Optional[Dict[str, Any]] = None
    ocr_raw_result: Optional[Dict[str, Any]] = None

    # 错误信息
    gemini_error_message: Optional[str] = None
    ocr_error_message: Optional[str] = None

    # 订单明细
    items: List[OrderItemDetail]

    class Config:
        from_attributes = True


# ==================== 订单头部更新 ====================

class OrderHeaderUpdateRequest(BaseModel):
    """订单头部信息更新请求"""
    # 船舶 & 航线
    ship_name: Optional[str] = Field(None, description="船名")
    destination_port: Optional[str] = Field(None, description="目的港")
    loading_date: Optional[str] = Field(None, description="装货日期")
    port_code: Optional[str] = Field(None, description="港口代码")

    # 供应商
    vendor_name: Optional[str] = Field(None, description="供应商名称")
    vendor_currency: Optional[str] = Field(None, description="货币")
    phone: Optional[str] = Field(None, description="电话")
    fax: Optional[str] = Field(None, description="传真")

    # 订单详情
    po_number: Optional[str] = Field(None, description="PO号")
    order_date: Optional[str] = Field(None, description="订单日期")
    delivery_location: Optional[str] = Field(None, description="交货地点")
    delivery_date: Optional[str] = Field(None, description="交货日期")

    class Config:
        json_schema_extra = {
            "example": {
                "ship_name": "CELEBRITY SOLSTICE",
                "destination_port": "BRISBANE",
                "loading_date": "2025-01-30",
                "vendor_name": "ABC SUPPLIER CO.",
                "vendor_currency": "USD",
                "po_number": "68007850"
            }
        }


class OrderHeaderUpdateResponse(BaseModel):
    """订单头部信息更新响应"""
    order_id: int
    status: str
    message: str
    updated_fields: List[str]

    class Config:
        json_schema_extra = {
            "example": {
                "order_id": 123,
                "status": "success",
                "message": "订单头部信息已更新",
                "updated_fields": ["ship_name", "destination_port", "loading_date"]
            }
        }


# ==================== 审核相关 ====================

class ItemCorrectionRequest(BaseModel):
    """明细修正请求"""
    item_id: int = Field(..., description="明细ID")
    confirmed_product_code: Optional[str] = Field(None, description="确认的产品代码")
    confirmed_product_name: Optional[str] = Field(None, description="确认的产品名称")
    confirmed_quantity: Optional[Decimal] = Field(None, description="确认的数量")
    confirmed_unit_price: Optional[Decimal] = Field(None, description="确认的单价")
    correction_note: Optional[str] = Field(None, description="修正说明")

    class Config:
        json_schema_extra = {
            "example": {
                "item_id": 456,
                "confirmed_product_code": "99PRD010586",
                "confirmed_product_name": "APPLE GOLD DELICIOUS US EXTRA FANCY",
                "confirmed_quantity": 115.00,
                "confirmed_unit_price": 4.40,
                "correction_note": "OCR识别错误，手动修正为Gemini值"
            }
        }


class OrderReviewRequest(BaseModel):
    """订单审核请求"""
    items: List[ItemCorrectionRequest] = Field(..., description="修正明细列表")

    class Config:
        json_schema_extra = {
            "example": {
                "items": [
                    {
                        "item_id": 456,
                        "confirmed_product_name": "APPLE GOLD DELICIOUS",
                        "confirmed_quantity": 115.00,
                        "correction_note": "确认Gemini解析结果"
                    }
                ]
            }
        }


class OrderReviewResponse(BaseModel):
    """订单审核响应"""
    order_id: int
    status: str
    corrected_items: int
    message: str

    class Config:
        json_schema_extra = {
            "example": {
                "order_id": 123,
                "status": "manually_verified",
                "corrected_items": 3,
                "message": "订单审核完成，已修正3个明细"
            }
        }


class QuickConfirmResponse(BaseModel):
    """快速确认响应"""
    order_id: int
    status: str
    message: str

    class Config:
        json_schema_extra = {
            "example": {
                "order_id": 123,
                "status": "manually_verified",
                "message": "订单已快速确认完成"
            }
        }


class CancelVerificationResponse(BaseModel):
    """取消核验响应"""
    order_id: int
    status: str
    message: str

    class Config:
        json_schema_extra = {
            "example": {
                "order_id": 123,
                "status": "validation_complete",
                "message": "已取消人工核验"
            }
        }


# ==================== 错误响应 ====================

class ErrorResponse(BaseModel):
    """错误响应"""
    error: str
    detail: Optional[str] = None
    status_code: int

    class Config:
        json_schema_extra = {
            "example": {
                "error": "Order not found",
                "detail": "Order with ID 999 does not exist",
                "status_code": 404
            }
        }


# ==================== 统计信息 ====================

class OrderRepositoryStats(BaseModel):
    """订单仓库统计信息"""
    total_orders: int
    pending_orders: int
    completed_orders: int
    orders_with_issues: int
    avg_gemini_time: Optional[float] = None
    avg_ocr_time: Optional[float] = None
    avg_gemini_confidence: Optional[float] = None
    avg_ocr_confidence: Optional[float] = None

    class Config:
        json_schema_extra = {
            "example": {
                "total_orders": 150,
                "pending_orders": 10,
                "completed_orders": 130,
                "orders_with_issues": 25,
                "avg_gemini_time": 28.5,
                "avg_ocr_time": 285.3,
                "avg_gemini_confidence": 98.2,
                "avg_ocr_confidence": 96.5
            }
        }


# ==================== 产品匹配 ====================

class ProductMatchResult(BaseModel):
    """单个产品的匹配结果"""
    item_id: int
    line_number: int
    product_code: Optional[str] = None
    product_name: Optional[str] = None
    order_price: Optional[float] = None

    # 匹配结果
    is_matched: bool
    match_failure_reason: Optional[str] = None  # 匹配失败原因
    db_product_id: Optional[int] = None
    db_product_name: Optional[str] = None
    db_price: Optional[float] = None

    # 供应商信息
    supplier_id: Optional[int] = None
    supplier_name: Optional[str] = None

    # 价格对比
    price_diff: Optional[float] = None  # 订单价格 - 数据库价格
    price_diff_percent: Optional[float] = None  # 差异百分比
    price_status: str = "unknown"  # "higher", "lower", "equal", "unknown"

    class Config:
        json_schema_extra = {
            "example": {
                "item_id": 123,
                "line_number": 1,
                "product_code": "99PRD010586",
                "product_name": "APPLE GOLD DELICIOUS",
                "order_price": 4.80,
                "is_matched": True,
                "db_product_id": 456,
                "db_product_name": "APPLE GOLD DELICIOUS US EXTRA FANCY",
                "db_price": 4.40,
                "price_diff": 0.40,
                "price_diff_percent": 9.09,
                "price_status": "higher"
            }
        }


class OrderMatchResponse(BaseModel):
    """订单产品匹配响应"""
    order_id: int
    country_id: Optional[int] = None
    total_items: int
    matched_count: int
    unmatched_count: int
    price_higher_count: int
    price_lower_count: int
    price_equal_count: int
    results: List[ProductMatchResult]

    class Config:
        json_schema_extra = {
            "example": {
                "order_id": 123,
                "country_id": 1,
                "total_items": 10,
                "matched_count": 8,
                "unmatched_count": 2,
                "price_higher_count": 3,
                "price_lower_count": 2,
                "price_equal_count": 3,
                "results": []
            }
        }
