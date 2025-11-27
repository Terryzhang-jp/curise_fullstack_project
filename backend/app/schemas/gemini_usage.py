"""
Gemini API使用记录相关的Pydantic Schema
用于API请求/响应验证
"""

from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from decimal import Decimal


class GeminiAPIUsageCreate(BaseModel):
    """创建API使用记录的Schema"""
    user_id: Optional[int] = None
    upload_id: Optional[int] = None
    file_name: Optional[str] = None
    request_type: str = "pdf_parse"
    model_name: str = "gemini-2.5-flash"
    input_tokens: int = 0
    output_tokens: int = 0
    total_tokens: int = 0
    input_cost: float = 0.0
    output_cost: float = 0.0
    total_cost: float = 0.0
    processing_time: Optional[float] = None
    pdf_pages: Optional[int] = None
    products_extracted: Optional[int] = None
    status: str = "success"
    error_message: Optional[str] = None


class GeminiAPIUsageResponse(BaseModel):
    """API使用记录响应Schema"""
    id: int
    user_id: Optional[int] = None
    upload_id: Optional[int] = None
    file_name: Optional[str] = None
    request_type: str
    model_name: str
    total_tokens: int
    total_cost: float
    processing_time: Optional[float] = None
    pdf_pages: Optional[int] = None
    products_extracted: Optional[int] = None
    status: str
    created_at: datetime
    month_year: str

    class Config:
        from_attributes = True


class GeminiUsageStats(BaseModel):
    """月度使用统计Schema"""
    month_year: str = Field(..., description="月份，格式: 2025-10")
    total_calls: int = Field(..., description="总调用次数")
    total_tokens: int = Field(..., description="总Token使用量")
    total_cost: float = Field(..., description="总成本（美元）")
    successful_calls: int = Field(..., description="成功调用次数")
    failed_calls: int = Field(..., description="失败调用次数")
    avg_processing_time: float = Field(..., description="平均处理时间（秒）")
    quota_limit: int = Field(..., description="月度限额")
    remaining_calls: int = Field(..., description="剩余可用次数")
    usage_percentage: float = Field(..., description="使用率（百分比）")
    is_quota_exceeded: bool = Field(..., description="是否超过限额")


class QuotaCheckResponse(BaseModel):
    """配额检查响应Schema"""
    quota_available: bool = Field(..., description="配额是否可用")
    current_usage: int = Field(..., description="当前使用次数")
    quota_limit: int = Field(..., description="月度限额")
    remaining: int = Field(..., description="剩余次数")
    month_year: str = Field(..., description="月份，格式: 2025-10")
