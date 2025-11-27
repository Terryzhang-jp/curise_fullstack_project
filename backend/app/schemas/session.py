"""会话管理Schema定义"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class SessionResponse(BaseModel):
    """会话响应Schema"""
    session_id: int
    user_id: int
    email: str
    username: Optional[str]
    role: str
    ip_address: Optional[str]
    created_at: datetime
    last_activity: datetime
    duration_minutes: int
    is_current: bool = False

    class Config:
        from_attributes = True


class ActiveSessionsResponse(BaseModel):
    """活跃会话列表响应"""
    total_active: int
    sessions: list


class UserSessionInfo(BaseModel):
    """用户会话信息"""
    id: int
    ip_address: Optional[str]
    created_at: datetime
    last_activity: datetime
    is_current: bool = False

    class Config:
        from_attributes = True


class MySessionsResponse(BaseModel):
    """我的会话列表响应"""
    total: int
    sessions: list
