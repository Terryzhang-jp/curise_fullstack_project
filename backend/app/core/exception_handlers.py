"""
全局异常处理器
统一处理所有异常，返回标准化的错误响应
"""
import logging
import traceback
from typing import Union
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError, HTTPException
from sqlalchemy.exc import (
    SQLAlchemyError,
    IntegrityError,
    OperationalError,
    TimeoutError as DBTimeoutError,
)
from pydantic import ValidationError

from app.core.exceptions import (
    BaseAppException,
    DatabaseException,
    DatabaseConnectionException,
    ExternalServiceException,
    ValidationException,
    AuthenticationException,
    AuthorizationException,
    ResourceNotFoundException,
    RateLimitException,
    FileProcessingException,
    LockAcquisitionError,
    ConcurrentModificationError,
)

logger = logging.getLogger(__name__)


def create_error_response(
    status_code: int,
    code: str,
    message: str,
    details: dict = None,
    request_id: str = None
) -> JSONResponse:
    """
    创建标准化的错误响应

    Args:
        status_code: HTTP 状态码
        code: 错误代码
        message: 用户可读的错误消息
        details: 额外的错误详情
        request_id: 请求追踪 ID

    Returns:
        JSONResponse: 标准化的 JSON 错误响应
    """
    content = {
        "success": False,
        "error": {
            "code": code,
            "message": message,
        }
    }

    if details:
        content["error"]["details"] = details

    if request_id:
        content["error"]["request_id"] = request_id

    return JSONResponse(status_code=status_code, content=content)


async def base_app_exception_handler(
    request: Request, exc: BaseAppException
) -> JSONResponse:
    """
    处理自定义应用异常
    """
    # 根据异常类型确定 HTTP 状态码
    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR

    if isinstance(exc, AuthenticationException):
        status_code = status.HTTP_401_UNAUTHORIZED
    elif isinstance(exc, AuthorizationException):
        status_code = status.HTTP_403_FORBIDDEN
    elif isinstance(exc, ResourceNotFoundException):
        status_code = status.HTTP_404_NOT_FOUND
    elif isinstance(exc, ValidationException):
        status_code = status.HTTP_422_UNPROCESSABLE_ENTITY
    elif isinstance(exc, RateLimitException):
        status_code = status.HTTP_429_TOO_MANY_REQUESTS
    elif isinstance(exc, (LockAcquisitionError, ConcurrentModificationError)):
        # 锁获取失败或并发修改冲突，返回 409 Conflict
        status_code = status.HTTP_409_CONFLICT
    elif isinstance(exc, (DatabaseException, ExternalServiceException)):
        status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    elif isinstance(exc, FileProcessingException):
        status_code = status.HTTP_400_BAD_REQUEST

    logger.error(
        f"应用异常 [{exc.code}]: {exc.message}",
        extra={
            "exception_type": type(exc).__name__,
            "exception_code": exc.code,
            "exception_details": exc.details,
            "request_path": request.url.path,
            "request_method": request.method,
        }
    )

    return create_error_response(
        status_code=status_code,
        code=exc.code,
        message=exc.message,
        details=exc.details if exc.details else None
    )


async def sqlalchemy_exception_handler(
    request: Request, exc: SQLAlchemyError
) -> JSONResponse:
    """
    处理 SQLAlchemy 数据库异常
    """
    error_code = "DATABASE_ERROR"
    message = "数据库操作失败"
    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
    details = {}

    if isinstance(exc, IntegrityError):
        error_code = "DATABASE_INTEGRITY_ERROR"
        message = "数据完整性错误，可能存在重复数据或违反约束"
        status_code = status.HTTP_409_CONFLICT
        # 尝试提取有用的错误信息
        if "duplicate key" in str(exc).lower():
            message = "数据已存在，请勿重复添加"
        elif "foreign key" in str(exc).lower():
            message = "关联数据不存在或已被删除"
    elif isinstance(exc, OperationalError):
        error_code = "DATABASE_OPERATIONAL_ERROR"
        message = "数据库操作错误，请稍后重试"
        status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        # 检查是否是连接问题
        if "connection" in str(exc).lower():
            error_code = "DATABASE_CONNECTION_ERROR"
            message = "数据库连接失败，请稍后重试"
    elif isinstance(exc, DBTimeoutError):
        error_code = "DATABASE_TIMEOUT_ERROR"
        message = "数据库操作超时，请稍后重试"
        status_code = status.HTTP_504_GATEWAY_TIMEOUT

    # 记录详细错误日志（不暴露给用户）
    logger.error(
        f"数据库异常 [{error_code}]: {str(exc)}",
        extra={
            "exception_type": type(exc).__name__,
            "request_path": request.url.path,
            "request_method": request.method,
            "traceback": traceback.format_exc(),
        }
    )

    return create_error_response(
        status_code=status_code,
        code=error_code,
        message=message,
        details=details if details else None
    )


async def validation_exception_handler(
    request: Request, exc: Union[RequestValidationError, ValidationError]
) -> JSONResponse:
    """
    处理 Pydantic 验证异常
    """
    errors = []

    if isinstance(exc, RequestValidationError):
        raw_errors = exc.errors()
    else:
        raw_errors = exc.errors()

    for error in raw_errors:
        # 提取字段路径
        field_path = " -> ".join(str(loc) for loc in error.get("loc", []))
        errors.append({
            "field": field_path,
            "message": error.get("msg", "验证失败"),
            "type": error.get("type", "unknown")
        })

    logger.warning(
        f"请求验证失败: {len(errors)} 个字段错误",
        extra={
            "errors": errors,
            "request_path": request.url.path,
            "request_method": request.method,
        }
    )

    return create_error_response(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        code="VALIDATION_ERROR",
        message="请求数据验证失败",
        details={"errors": errors}
    )


async def http_exception_handler(
    request: Request, exc: HTTPException
) -> JSONResponse:
    """
    处理 FastAPI HTTPException
    统一错误响应格式
    """
    # 映射常见 HTTP 状态码到错误代码
    status_code_map = {
        400: "BAD_REQUEST",
        401: "UNAUTHORIZED",
        403: "FORBIDDEN",
        404: "NOT_FOUND",
        405: "METHOD_NOT_ALLOWED",
        409: "CONFLICT",
        422: "UNPROCESSABLE_ENTITY",
        429: "TOO_MANY_REQUESTS",
        500: "INTERNAL_SERVER_ERROR",
        502: "BAD_GATEWAY",
        503: "SERVICE_UNAVAILABLE",
        504: "GATEWAY_TIMEOUT",
    }

    error_code = status_code_map.get(exc.status_code, "HTTP_ERROR")

    # 对于 4xx 错误记录 warning，5xx 记录 error
    if exc.status_code >= 500:
        logger.error(
            f"HTTP 异常 [{exc.status_code}]: {exc.detail}",
            extra={
                "request_path": request.url.path,
                "request_method": request.method,
            }
        )
    else:
        logger.warning(
            f"HTTP 异常 [{exc.status_code}]: {exc.detail}",
            extra={
                "request_path": request.url.path,
                "request_method": request.method,
            }
        )

    return create_error_response(
        status_code=exc.status_code,
        code=error_code,
        message=str(exc.detail) if exc.detail else "请求处理失败"
    )


async def generic_exception_handler(
    request: Request, exc: Exception
) -> JSONResponse:
    """
    处理所有未捕获的异常
    这是最后的安全网，确保不会泄露敏感信息
    """
    # 记录完整的堆栈跟踪
    logger.critical(
        f"未处理的异常: {type(exc).__name__}: {str(exc)}",
        extra={
            "exception_type": type(exc).__name__,
            "exception_message": str(exc),
            "request_path": request.url.path,
            "request_method": request.method,
            "traceback": traceback.format_exc(),
        }
    )

    # 返回通用错误消息，不暴露具体错误详情
    return create_error_response(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        code="INTERNAL_SERVER_ERROR",
        message="服务器内部错误，请稍后重试"
    )


def register_exception_handlers(app: FastAPI) -> None:
    """
    注册所有异常处理器到 FastAPI 应用

    处理器注册顺序很重要：
    1. 具体的异常类型应该先注册
    2. 更通用的异常类型后注册
    3. 最后注册 Exception 作为兜底

    Args:
        app: FastAPI 应用实例
    """
    # 自定义应用异常
    app.add_exception_handler(BaseAppException, base_app_exception_handler)

    # 数据库异常
    app.add_exception_handler(SQLAlchemyError, sqlalchemy_exception_handler)

    # 验证异常
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(ValidationError, validation_exception_handler)

    # HTTP 异常
    app.add_exception_handler(HTTPException, http_exception_handler)

    # 通用异常兜底
    app.add_exception_handler(Exception, generic_exception_handler)

    logger.info("全局异常处理器注册完成")
