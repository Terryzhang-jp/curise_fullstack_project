from typing import Optional, List
from pydantic import BaseModel, EmailStr, field_validator
from datetime import datetime
import re

# 基础用户模型
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    is_active: Optional[bool] = True

# 创建用户时不需要传入以下字段
class UserCreate(UserBase):
    password: str
    role: str = "user"  # "superadmin", "admin", "user"

# 更新用户时不需要更新密码
class UserUpdate(UserBase):
    password: Optional[str] = None
    role: Optional[str] = None

# 用于返回的用户信息
class User(UserBase):
    id: int
    role: str
    is_active: bool
    created_at: datetime
    updated_at: datetime
    is_default_password: Optional[bool] = False  # 新增
    password_changed_at: Optional[datetime] = None  # 新增
    last_login: Optional[datetime] = None  # 新增

    class Config:
        from_attributes = True

# 用于用户登录的数据
class UserLogin(BaseModel):
    email: EmailStr
    password: str

# Token响应
class Token(BaseModel):
    access_token: str
    token_type: str

# Token中的载荷
class TokenPayload(BaseModel):
    sub: Optional[int] = None
    role: Optional[str] = None
    jti: Optional[str] = None  # 新增：JWT唯一标识


# 密码修改请求
class PasswordChange(BaseModel):
    """密码修改请求"""
    old_password: str
    new_password: str

    @field_validator('new_password')
    @classmethod
    def validate_password_complexity(cls, v):
        """验证密码复杂度"""
        if len(v) < 8:
            raise ValueError('密码至少8个字符')
        if not re.search(r'[A-Z]', v):
            raise ValueError('密码必须包含至少一个大写字母')
        if not re.search(r'[a-z]', v):
            raise ValueError('密码必须包含至少一个小写字母')
        if not re.search(r'\d', v):
            raise ValueError('密码必须包含至少一个数字')
        return v


# 密码修改响应
class PasswordChangeResponse(BaseModel):
    """密码修改响应"""
    message: str
    success: bool


# 密码重置响应（管理员功能）
class PasswordResetResponse(BaseModel):
    """密码重置响应"""
    message: str
    temp_password: str
    note: str


# 用户解锁响应
class UserUnlockResponse(BaseModel):
    """用户解锁响应"""
    message: str


# Token响应（扩展版，包含用户信息）
class TokenWithUser(Token):
    """Token响应扩展版"""
    user: User 