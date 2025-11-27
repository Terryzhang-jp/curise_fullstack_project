"""审计日志Schema定义"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any


class AuditLogCreate(BaseModel):
    """审计日志创建Schema"""
    user_id: Optional[int] = None
    action: str
    resource_type: Optional[str] = None
    resource_id: Optional[int] = None
    details: Optional[Dict[str, Any]] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None


class AuditLogResponse(BaseModel):
    """审计日志响应Schema"""
    id: int
    user_id: Optional[int]
    action: str
    resource_type: Optional[str]
    resource_id: Optional[int]
    details: Optional[Dict[str, Any]]
    ip_address: Optional[str]
    created_at: datetime

    # 关联用户信息
    user_email: Optional[str] = None

    class Config:
        from_attributes = True


class AuditLogStats(BaseModel):
    """审计日志统计Schema"""
    period_days: int
    action_stats: list
    top_users: list
