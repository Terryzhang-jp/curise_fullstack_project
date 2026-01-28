"""
自定义异常类
统一的异常定义，便于全局异常处理器进行分类处理
"""
from typing import Any, Optional, Dict


class BaseAppException(Exception):
    """应用基础异常类"""

    def __init__(
        self,
        message: str,
        code: str = "UNKNOWN_ERROR",
        details: Optional[Dict[str, Any]] = None
    ):
        self.message = message
        self.code = code
        self.details = details or {}
        super().__init__(self.message)


class DatabaseException(BaseAppException):
    """数据库操作异常"""

    def __init__(
        self,
        message: str = "数据库操作失败",
        code: str = "DATABASE_ERROR",
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__(message, code, details)


class DatabaseConnectionException(DatabaseException):
    """数据库连接异常"""

    def __init__(
        self,
        message: str = "数据库连接失败",
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__(message, "DATABASE_CONNECTION_ERROR", details)


class DatabaseTransactionException(DatabaseException):
    """数据库事务异常"""

    def __init__(
        self,
        message: str = "数据库事务执行失败",
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__(message, "DATABASE_TRANSACTION_ERROR", details)


class ExternalServiceException(BaseAppException):
    """外部服务调用异常"""

    def __init__(
        self,
        service_name: str,
        message: str = "外部服务调用失败",
        code: str = "EXTERNAL_SERVICE_ERROR",
        details: Optional[Dict[str, Any]] = None
    ):
        self.service_name = service_name
        details = details or {}
        details["service_name"] = service_name
        super().__init__(message, code, details)


class GeminiServiceException(ExternalServiceException):
    """Gemini AI 服务异常"""

    def __init__(
        self,
        message: str = "Gemini AI 服务调用失败",
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__("gemini", message, "GEMINI_SERVICE_ERROR", details)


class EmailServiceException(ExternalServiceException):
    """邮件服务异常"""

    def __init__(
        self,
        message: str = "邮件服务调用失败",
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__("email", message, "EMAIL_SERVICE_ERROR", details)


class OCRServiceException(ExternalServiceException):
    """OCR 服务异常 (Google Document AI)"""

    def __init__(
        self,
        message: str = "OCR 服务调用失败",
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__("ocr", message, "OCR_SERVICE_ERROR", details)


class StorageServiceException(ExternalServiceException):
    """存储服务异常 (Supabase Storage)"""

    def __init__(
        self,
        message: str = "存储服务调用失败",
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__("storage", message, "STORAGE_SERVICE_ERROR", details)


class ValidationException(BaseAppException):
    """业务验证异常"""

    def __init__(
        self,
        message: str = "数据验证失败",
        code: str = "VALIDATION_ERROR",
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__(message, code, details)


class AuthenticationException(BaseAppException):
    """认证异常"""

    def __init__(
        self,
        message: str = "认证失败",
        code: str = "AUTHENTICATION_ERROR",
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__(message, code, details)


class AuthorizationException(BaseAppException):
    """授权异常"""

    def __init__(
        self,
        message: str = "权限不足",
        code: str = "AUTHORIZATION_ERROR",
        details: Optional[Dict[str, Any]] = None
    ):
        super().__init__(message, code, details)


class ResourceNotFoundException(BaseAppException):
    """资源未找到异常"""

    def __init__(
        self,
        resource_type: str,
        resource_id: Any,
        message: Optional[str] = None
    ):
        self.resource_type = resource_type
        self.resource_id = resource_id
        msg = message or f"{resource_type} (ID: {resource_id}) 未找到"
        super().__init__(
            msg,
            "RESOURCE_NOT_FOUND",
            {"resource_type": resource_type, "resource_id": str(resource_id)}
        )


class RateLimitException(BaseAppException):
    """请求频率限制异常"""

    def __init__(
        self,
        message: str = "请求过于频繁，请稍后再试",
        retry_after: Optional[int] = None,
        details: Optional[Dict[str, Any]] = None
    ):
        details = details or {}
        if retry_after:
            details["retry_after"] = retry_after
        super().__init__(message, "RATE_LIMIT_EXCEEDED", details)


class FileProcessingException(BaseAppException):
    """文件处理异常"""

    def __init__(
        self,
        message: str = "文件处理失败",
        filename: Optional[str] = None,
        details: Optional[Dict[str, Any]] = None
    ):
        details = details or {}
        if filename:
            details["filename"] = filename
        super().__init__(message, "FILE_PROCESSING_ERROR", details)


class LockAcquisitionError(BaseAppException):
    """
    分布式锁获取失败异常

    当无法获取资源锁时抛出（通常因为资源正被其他操作占用）
    对应 HTTP 409 Conflict 状态码
    """

    def __init__(
        self,
        resource_type: str,
        resource_id: Any,
        reason: str = "资源正在被其他操作使用",
        details: Optional[Dict[str, Any]] = None
    ):
        self.resource_type = resource_type
        self.resource_id = resource_id
        self.reason = reason

        details = details or {}
        details["resource_type"] = resource_type
        details["resource_id"] = str(resource_id)
        details["reason"] = reason

        message = f"无法获取 {resource_type} (ID: {resource_id}) 的操作锁: {reason}"
        super().__init__(message, "LOCK_ACQUISITION_ERROR", details)


class ConcurrentModificationError(BaseAppException):
    """
    并发修改冲突异常

    当检测到数据在读取后被其他操作修改时抛出
    对应 HTTP 409 Conflict 状态码
    """

    def __init__(
        self,
        resource_type: str,
        resource_id: Any,
        message: Optional[str] = None,
        details: Optional[Dict[str, Any]] = None
    ):
        self.resource_type = resource_type
        self.resource_id = resource_id

        details = details or {}
        details["resource_type"] = resource_type
        details["resource_id"] = str(resource_id)

        msg = message or f"{resource_type} (ID: {resource_id}) 已被其他操作修改，请刷新后重试"
        super().__init__(msg, "CONCURRENT_MODIFICATION_ERROR", details)
