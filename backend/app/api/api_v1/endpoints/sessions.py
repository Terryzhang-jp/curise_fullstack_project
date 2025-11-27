"""会话管理API端点"""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List
from datetime import datetime, timedelta, timezone
import logging

from app.api import deps
from app.models.models import UserSession, User
from app.schemas.session import ActiveSessionsResponse, MySessionsResponse
from app.services.audit_service import log_audit

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/active", response_model=ActiveSessionsResponse)
def get_active_sessions(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_admin_user)
):
    """
    获取所有活跃会话

    权限：admin及以上
    显示：用户、IP、登录时间、最后活动时间
    """
    # 查询15分钟内有活动的会话
    active_threshold = datetime.now(timezone.utc) - timedelta(minutes=15)

    sessions = db.query(
        UserSession,
        User.email,
        User.full_name,
        User.role
    ).join(
        User, UserSession.user_id == User.id
    ).filter(
        UserSession.is_active == True,
        UserSession.last_activity >= active_threshold
    ).order_by(
        desc(UserSession.last_activity)
    ).all()

    result = []
    for session, email, full_name, role in sessions:
        result.append({
            "session_id": session.id,
            "user_id": session.user_id,
            "email": email,
            "username": full_name or email,
            "role": role,
            "ip_address": session.ip_address,
            "created_at": session.created_at,
            "last_activity": session.last_activity,
            "duration_minutes": int((datetime.now(timezone.utc) - session.created_at).total_seconds() / 60)
        })

    return {
        "total_active": len(result),
        "sessions": result
    }


@router.post("/terminate/{session_id}")
def terminate_session(
    session_id: int,
    request: Request,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_admin_user)
):
    """
    管理员强制终止会话

    权限：admin及以上
    """
    session = db.query(UserSession).filter(UserSession.id == session_id).first()

    if not session:
        raise HTTPException(status_code=404, detail="会话不存在")

    # admin不能终止superadmin的会话
    if current_user.role == "admin":
        target_user = db.query(User).filter(User.id == session.user_id).first()
        if target_user and target_user.role == "superadmin":
            raise HTTPException(status_code=403, detail="权限不足")

    session.is_active = False
    db.commit()

    # 记录审计日志
    log_audit(
        db,
        "terminate_session",
        user=current_user,
        request=request,
        details={"session_id": session_id, "target_user_id": session.user_id}
    )

    logger.info(f"管理员 {current_user.email} 终止了会话 {session_id}")

    return {"message": "会话已终止"}


@router.get("/my-sessions", response_model=MySessionsResponse)
def get_my_sessions(
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user)
):
    """
    获取当前用户的所有活跃会话
    """
    sessions = db.query(UserSession).filter(
        UserSession.user_id == current_user.id,
        UserSession.is_active == True
    ).order_by(desc(UserSession.last_activity)).all()

    return {
        "total": len(sessions),
        "sessions": [
            {
                "id": s.id,
                "ip_address": s.ip_address,
                "created_at": s.created_at,
                "last_activity": s.last_activity,
                "is_current": False  # TODO: 需要从request中获取当前jti进行比较
            }
            for s in sessions
        ]
    }
