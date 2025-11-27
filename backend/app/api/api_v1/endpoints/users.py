from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from typing import Any, List
from datetime import datetime, timedelta
import secrets
import string
import logging

from app.api import deps
from app.schemas.user import User, UserCreate, UserUpdate, PasswordResetResponse, UserUnlockResponse
from app.crud.crud_user import user
from app.models.models import User as UserModel
from app.core import security
from app.services.audit_service import log_audit

logger = logging.getLogger(__name__)

router = APIRouter()

@router.get("/", response_model=List[User])
def read_users(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: UserModel = Depends(deps.get_admin_user),
) -> Any:
    """
    获取所有用户（管理员权限）
    """
    users = user.get_multi(db, skip=skip, limit=limit)
    return users

@router.post("/", response_model=User)
def create_user(
    *,
    db: Session = Depends(deps.get_db),
    user_in: UserCreate,
    current_user: UserModel = Depends(deps.get_admin_user),
) -> Any:
    """
    创建新用户（管理员权限）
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
    
    return user.create(db, obj_in=user_in)

@router.get("/{user_id}", response_model=User)
def read_user(
    user_id: int,
    db: Session = Depends(deps.get_db),
    current_user: UserModel = Depends(deps.get_admin_user),
) -> Any:
    """
    获取特定用户信息（管理员权限）
    """
    user_obj = user.get(db, id=user_id)
    if not user_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="用户不存在"
        )
    return user_obj

@router.put("/{user_id}", response_model=User)
def update_user(
    *,
    db: Session = Depends(deps.get_db),
    user_id: int,
    user_in: UserUpdate,
    current_user: UserModel = Depends(deps.get_admin_user),
) -> Any:
    """
    更新用户信息（管理员权限）
    """
    user_obj = user.get(db, id=user_id)
    if not user_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="用户不存在"
        )
    
    # 检查权限
    if current_user.role == "admin" and (user_obj.role == "superadmin" or user_in.role == "superadmin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="管理员不能修改超级管理员账号或将用户提升为超级管理员"
        )
    
    return user.update(db, db_obj=user_obj, obj_in=user_in)

@router.delete("/{user_id}", response_model=User)
def delete_user(
    *,
    db: Session = Depends(deps.get_db),
    user_id: int,
    current_user: UserModel = Depends(deps.get_superadmin_user),
) -> Any:
    """
    删除用户（仅超级管理员）
    """
    user_obj = user.get(db, id=user_id)
    if not user_obj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="用户不存在"
        )
    
    # 防止删除自己
    if user_obj.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="不能删除自己的账号"
        )
    
    return user.remove(db, id=user_id)


@router.post("/{user_id}/reset-password", response_model=PasswordResetResponse)
def reset_user_password(
    user_id: int,
    request: Request,
    db: Session = Depends(deps.get_db),
    current_user: UserModel = Depends(deps.get_superadmin_user)
):
    """
    超级管理员重置用户密码

    权限：仅超级管理员（superadmin）
    返回：临时密码
    """
    # 获取目标用户
    user_obj = user.get(db, id=user_id)
    if not user_obj:
        raise HTTPException(status_code=404, detail="用户不存在")

    # 生成临时密码（12位随机字符 + 确保复杂度）
    alphabet = string.ascii_letters + string.digits
    temp_password = ''.join(secrets.choice(alphabet) for _ in range(12))
    # 确保包含大写、小写和数字
    temp_password = 'Tmp' + temp_password + '123'

    # 更新密码
    user_obj.hashed_password = security.get_password_hash(temp_password)
    user_obj.is_default_password = True
    user_obj.password_changed_at = None
    db.commit()

    # 记录审计日志
    log_audit(
        db,
        "reset_password",
        user=current_user,
        request=request,
        resource_type="user",
        resource_id=user_id,
        details={"target_user": user_obj.email}
    )

    logger.info(f"管理员 {current_user.email} 重置了用户 {user_obj.email} 的密码")

    return {
        "message": "密码重置成功",
        "temp_password": temp_password,
        "note": "请将此临时密码告知用户，用户首次登录时将被要求修改密码"
    }


@router.post("/{user_id}/unlock", response_model=UserUnlockResponse)
def unlock_user(
    user_id: int,
    request: Request,
    db: Session = Depends(deps.get_db),
    current_user: UserModel = Depends(deps.get_superadmin_user)
):
    """
    超级管理员解锁被锁定的用户

    权限：仅超级管理员（superadmin）
    """
    user_obj = user.get(db, id=user_id)
    if not user_obj:
        raise HTTPException(status_code=404, detail="用户不存在")

    user_obj.failed_login_attempts = 0
    user_obj.locked_until = None
    db.commit()

    # 记录审计日志
    log_audit(
        db,
        "unlock_user",
        user=current_user,
        request=request,
        resource_type="user",
        resource_id=user_id,
        details={"target_user": user_obj.email}
    )

    logger.info(f"管理员 {current_user.email} 解锁了用户 {user_obj.email}")

    return {"message": f"用户 {user_obj.email} 已解锁"} 