"""审计日志API端点"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from typing import List, Optional
from datetime import datetime, timedelta, timezone

from app.api import deps
from app.models.models import AuditLog, User
from app.schemas.audit_log import AuditLogResponse, AuditLogStats

router = APIRouter()


@router.get("/", response_model=List[AuditLogResponse])
def get_audit_logs(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    action: Optional[str] = None,
    user_id: Optional[int] = None,
    days: int = Query(30, ge=1, le=90),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_admin_user)
):
    """
    获取审计日志列表

    权限：admin及以上
    参数：
    - skip: 跳过记录数
    - limit: 返回记录数（最多100）
    - action: 筛选操作类型
    - user_id: 筛选用户
    - days: 查询最近N天（最多90天）
    """
    # 构建查询
    query = db.query(AuditLog)

    # 时间范围筛选
    start_date = datetime.now(timezone.utc) - timedelta(days=days)
    query = query.filter(AuditLog.created_at >= start_date)

    # 操作类型筛选
    if action:
        query = query.filter(AuditLog.action == action)

    # 用户筛选
    if user_id:
        query = query.filter(AuditLog.user_id == user_id)

    # 排序和分页
    logs = query.order_by(desc(AuditLog.created_at)).offset(skip).limit(limit).all()

    # 关联用户信息
    result = []
    for log in logs:
        log_dict = {
            "id": log.id,
            "user_id": log.user_id,
            "action": log.action,
            "resource_type": log.resource_type,
            "resource_id": log.resource_id,
            "details": log.details,
            "ip_address": log.ip_address,
            "created_at": log.created_at,
            "user_email": log.user.email if log.user else None
        }
        result.append(log_dict)

    return result


@router.get("/stats", response_model=AuditLogStats)
def get_audit_stats(
    days: int = Query(7, ge=1, le=30),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_admin_user)
):
    """
    获取审计日志统计

    权限：admin及以上
    """
    start_date = datetime.now(timezone.utc) - timedelta(days=days)

    # 按操作类型统计
    action_stats = db.query(
        AuditLog.action,
        func.count(AuditLog.id).label('count')
    ).filter(
        AuditLog.created_at >= start_date
    ).group_by(AuditLog.action).all()

    # 按用户统计
    user_stats = db.query(
        User.email,
        func.count(AuditLog.id).label('count')
    ).join(
        AuditLog, User.id == AuditLog.user_id
    ).filter(
        AuditLog.created_at >= start_date
    ).group_by(User.email).order_by(desc('count')).limit(10).all()

    return {
        "period_days": days,
        "action_stats": [{"action": a, "count": c} for a, c in action_stats],
        "top_users": [{"email": e, "count": c} for e, c in user_stats]
    }
