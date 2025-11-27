from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import Any
from datetime import datetime, timedelta
import logging

from app.api import deps
from app import crud
from app.core import security
from app.schemas.user import (
    Token, TokenWithUser, UserCreate, User,
    PasswordChange, PasswordChangeResponse
)
from app.crud.crud_user import user
from app.core.config import settings
from app.models.models import UserSession
from app.services.audit_service import log_audit

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/login", response_model=TokenWithUser)
def login_access_token(
    request: Request,
    db: Session = Depends(deps.get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
) -> Any:
    """
    用户登录

    安全特性：
    - 5次失败锁定15分钟
    - 记录失败尝试
    - 记录会话信息
    """
    # 查找用户
    user_obj = user.get_by_email(db, email=form_data.username)

    if not user_obj:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="邮箱或密码错误",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 检查是否被锁定
    if user_obj.locked_until and user_obj.locked_until > datetime.utcnow():
        remaining_minutes = int((user_obj.locked_until - datetime.utcnow()).total_seconds() / 60)
        raise HTTPException(
            status_code=423,
            detail=f"账号已被锁定，请在 {remaining_minutes} 分钟后重试"
        )

    # 验证密码
    if not security.verify_password(form_data.password, user_obj.hashed_password):
        # 增加失败次数
        user_obj.failed_login_attempts += 1
        user_obj.last_failed_login = datetime.utcnow()

        # 5次失败锁定15分钟
        if user_obj.failed_login_attempts >= 5:
            user_obj.locked_until = datetime.utcnow() + timedelta(minutes=15)
            db.commit()
            logger.warning(f"用户 {user_obj.email} 因多次登录失败被锁定15分钟")
            raise HTTPException(
                status_code=423,
                detail="登录失败次数过多，账号已被锁定15分钟"
            )

        db.commit()
        remaining_attempts = 5 - user_obj.failed_login_attempts
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"邮箱或密码错误，还可尝试 {remaining_attempts} 次",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 检查用户是否激活
    if not user.is_active(user_obj):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="用户未激活",
        )

    # 登录成功，重置失败次数
    user_obj.failed_login_attempts = 0
    user_obj.locked_until = None
    user_obj.last_login = datetime.utcnow()
    db.commit()

    # 生成访问令牌（返回token和jti）
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token, jti = security.create_access_token(
        subject=user_obj.id, role=user_obj.role, expires_delta=access_token_expires
    )

    # 创建会话记录
    try:
        session = UserSession(
            user_id=user_obj.id,
            token_jti=jti,
            ip_address=request.client.host if request.client else None,
            user_agent=request.headers.get("User-Agent", "")[:500]
        )
        db.add(session)
        db.commit()
    except Exception as e:
        logger.error(f"创建会话记录失败: {str(e)}")

    # 记录审计日志
    log_audit(db, "login", user=user_obj, request=request)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_obj
    }


@router.post("/refresh", response_model=TokenWithUser)
def refresh_token(
    request: Request,
    current_user: User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db)
):
    """
    刷新访问令牌

    要求：
    - 提供有效的当前token
    - token必须未过期
    - 用户必须处于active状态

    返回新的access_token，过期时间重置为7天
    """
    # 更新最后活动时间
    user_obj = user.get(db, id=current_user.id)
    if not user_obj:
        raise HTTPException(status_code=404, detail="用户不存在")

    user_obj.last_login = datetime.utcnow()
    db.commit()

    # 生成新token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token, jti = security.create_access_token(
        subject=user_obj.id,
        role=user_obj.role,
        expires_delta=access_token_expires
    )

    # 创建新会话记录
    try:
        session = UserSession(
            user_id=user_obj.id,
            token_jti=jti,
            ip_address=request.client.host if request.client else None,
            user_agent=request.headers.get("User-Agent", "")[:500]
        )
        db.add(session)
        db.commit()
    except Exception as e:
        logger.error(f"创建会话记录失败: {str(e)}")

    logger.info(f"用户 {user_obj.email} 刷新了Token")

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_obj
    }


@router.post("/logout")
def logout(
    request: Request,
    current_user: User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db)
):
    """用户登出"""
    log_audit(db, "logout", user=current_user, request=request)
    return {"message": "登出成功"}


@router.post("/change-password", response_model=PasswordChangeResponse)
def change_password(
    password_data: PasswordChange,
    current_user: User = Depends(deps.get_current_active_user),
    db: Session = Depends(deps.get_db)
):
    """
    修改密码

    要求：
    - 提供正确的旧密码
    - 新密码满足复杂度要求（8位+大小写+数字）
    """
    user_obj = user.get(db, id=current_user.id)
    if not user_obj:
        raise HTTPException(status_code=404, detail="用户不存在")

    # 验证旧密码
    if not security.verify_password(password_data.old_password, user_obj.hashed_password):
        raise HTTPException(
            status_code=400,
            detail="当前密码不正确"
        )

    # 检查新密码是否与旧密码相同
    if password_data.old_password == password_data.new_password:
        raise HTTPException(
            status_code=400,
            detail="新密码不能与旧密码相同"
        )

    # 更新密码
    user_obj.hashed_password = security.get_password_hash(password_data.new_password)
    user_obj.is_default_password = False
    user_obj.password_changed_at = datetime.utcnow()
    db.commit()

    logger.info(f"用户 {user_obj.email} 修改了密码")

    # 记录审计日志
    log_audit(db, "change_password", user=user_obj, resource_type="user", resource_id=user_obj.id)

    return {
        "message": "密码修改成功",
        "success": True
    }


@router.post("/register", response_model=User)
def register_user(
    *,
    db: Session = Depends(deps.get_db),
    user_in: UserCreate,
    current_user: User = Depends(deps.get_admin_user)
) -> Any:
    """
    创建新用户（需要管理员权限）
    """
    # 检查用户是否有创建该角色的权限
    if current_user.role == "admin" and user_in.role == "superadmin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="管理员不能创建超级管理员账号"
        )

    # 检查邮箱是否已注册
    existing_user = user.get_by_email(db, email=user_in.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="该邮箱已注册"
        )

    # 创建用户
    new_user = user.create(db, obj_in=user_in)

    # 记录审计日志
    log_audit(
        db,
        "create",
        user=current_user,
        resource_type="user",
        resource_id=new_user.id,
        details={"target_email": new_user.email}
    )

    return new_user


@router.get("/me", response_model=User)
def read_users_me(current_user: User = Depends(deps.get_current_active_user)) -> Any:
    """
    获取当前用户信息
    """
    return current_user
