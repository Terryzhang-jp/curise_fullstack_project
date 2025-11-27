"""审计日志服务"""
from sqlalchemy.orm import Session
from fastapi import Request
from app.models.models import AuditLog, User
from typing import Optional, Dict, Any
import logging

logger = logging.getLogger(__name__)


class AuditService:
    """审计日志服务类"""

    @staticmethod
    def log(
        db: Session,
        action: str,
        user_id: Optional[int] = None,
        resource_type: Optional[str] = None,
        resource_id: Optional[int] = None,
        details: Optional[Dict[str, Any]] = None,
        request: Optional[Request] = None
    ):
        """
        记录审计日志

        参数:
        - action: 操作类型 (login, logout, create, delete, update, reset_password, terminate_session)
        - user_id: 用户ID
        - resource_type: 资源类型 (user, product, order等)
        - resource_id: 资源ID
        - details: 额外详情（字典）
        - request: FastAPI Request对象（用于提取IP和User-Agent）
        """
        try:
            ip_address = None
            user_agent = None

            if request:
                # 提取真实IP（考虑代理）
                ip_address = request.headers.get("X-Forwarded-For")
                if ip_address:
                    ip_address = ip_address.split(',')[0].strip()
                else:
                    ip_address = request.client.host if request.client else None

                # 提取User-Agent
                user_agent = request.headers.get("User-Agent", "")[:500]

            log_entry = AuditLog(
                user_id=user_id,
                action=action,
                resource_type=resource_type,
                resource_id=resource_id,
                details=details,
                ip_address=ip_address,
                user_agent=user_agent
            )

            db.add(log_entry)
            db.commit()

            logger.info(f"审计日志: {action} by user_id={user_id}")

        except Exception as e:
            logger.error(f"记录审计日志失败: {str(e)}")
            # 不抛出异常，避免影响主业务流程


# 便捷方法
def log_audit(
    db: Session,
    action: str,
    user: Optional[User] = None,
    request: Optional[Request] = None,
    **kwargs
):
    """简化的审计日志记录"""
    user_id = user.id if user else None
    AuditService.log(db, action, user_id=user_id, request=request, **kwargs)
