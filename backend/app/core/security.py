from datetime import datetime, timedelta
from typing import Any, Union, Optional, Tuple
import uuid

from jose import jwt
from passlib.context import CryptContext
from app.core.config import settings

# 添加到config.py中的配置
# SECRET_KEY = "your-secret-key-here"  # 请更换为随机生成的长密钥
# ALGORITHM = "HS256"
# ACCESS_TOKEN_EXPIRE_MINUTES = 30

# 密码哈希上下文
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def create_access_token(
    subject: Union[str, Any], role: str, expires_delta: Optional[timedelta] = None
) -> Tuple[str, str]:
    """
    创建JWT访问令牌

    返回: (token, jti) 元组
    """
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )

    # 生成唯一的JWT ID
    jti = str(uuid.uuid4())

    to_encode = {"exp": expire, "sub": str(subject), "role": role, "jti": jti}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt, jti

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    验证密码
    """
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """
    获取密码哈希
    """
    return pwd_context.hash(password) 