"""
外部服务工具模块
提供熔断器、重试机制和健康检查功能

支持的服务类型:
- Gemini AI
- Google Document AI (OCR)
- Supabase Storage
- Email Service

作者: Claude Code AI Assistant
日期: 2026-01-07
"""
import logging
import time
from datetime import datetime, timedelta
from typing import Any, Callable, Dict, Optional, TypeVar
from functools import wraps
from enum import Enum
from dataclasses import dataclass, field
from threading import Lock

from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception,
    before_sleep_log,
    RetryError
)

logger = logging.getLogger(__name__)

T = TypeVar('T')


class CircuitState(Enum):
    """熔断器状态"""
    CLOSED = "closed"      # 正常状态，允许请求
    OPEN = "open"          # 熔断状态，拒绝请求
    HALF_OPEN = "half_open"  # 半开状态，允许少量探测请求


@dataclass
class CircuitBreakerConfig:
    """熔断器配置"""
    failure_threshold: int = 5          # 触发熔断的失败次数
    recovery_timeout: int = 60          # 熔断恢复超时（秒）
    half_open_max_calls: int = 3        # 半开状态允许的最大调用次数
    success_threshold: int = 2          # 从半开恢复到关闭所需的成功次数


@dataclass
class CircuitBreakerState:
    """熔断器状态数据"""
    state: CircuitState = CircuitState.CLOSED
    failure_count: int = 0
    success_count: int = 0
    last_failure_time: Optional[datetime] = None
    half_open_calls: int = 0
    lock: Lock = field(default_factory=Lock)


class CircuitBreaker:
    """
    熔断器实现

    工作原理:
    1. CLOSED (正常): 请求正常通过，失败次数超过阈值则转为 OPEN
    2. OPEN (熔断): 拒绝所有请求，超时后转为 HALF_OPEN
    3. HALF_OPEN (半开): 允许少量请求，成功则转为 CLOSED，失败则转回 OPEN
    """

    # 存储所有服务的熔断器状态
    _instances: Dict[str, CircuitBreakerState] = {}
    _configs: Dict[str, CircuitBreakerConfig] = {}

    def __init__(self, service_name: str, config: Optional[CircuitBreakerConfig] = None):
        """
        初始化熔断器

        Args:
            service_name: 服务名称 (如 'gemini', 'ocr', 'supabase')
            config: 熔断器配置，如果不提供则使用默认配置
        """
        self.service_name = service_name

        # 确保每个服务只有一个状态实例
        if service_name not in self._instances:
            self._instances[service_name] = CircuitBreakerState()
            self._configs[service_name] = config or CircuitBreakerConfig()

        self.state = self._instances[service_name]
        self.config = self._configs[service_name]

    def can_execute(self) -> bool:
        """
        检查是否可以执行请求

        Returns:
            True 如果可以执行，False 如果熔断器打开
        """
        with self.state.lock:
            if self.state.state == CircuitState.CLOSED:
                return True

            if self.state.state == CircuitState.OPEN:
                # 检查是否应该转为半开状态
                if self._should_attempt_reset():
                    self._transition_to_half_open()
                    return True
                return False

            if self.state.state == CircuitState.HALF_OPEN:
                # 半开状态下限制请求数量
                if self.state.half_open_calls < self.config.half_open_max_calls:
                    self.state.half_open_calls += 1
                    return True
                return False

            return False

    def record_success(self):
        """记录成功调用"""
        with self.state.lock:
            if self.state.state == CircuitState.HALF_OPEN:
                self.state.success_count += 1
                if self.state.success_count >= self.config.success_threshold:
                    self._transition_to_closed()
                    logger.info(f"熔断器 [{self.service_name}] 恢复正常 (HALF_OPEN -> CLOSED)")
            elif self.state.state == CircuitState.CLOSED:
                # 成功时重置失败计数
                self.state.failure_count = 0

    def record_failure(self, error: Optional[Exception] = None):
        """记录失败调用"""
        with self.state.lock:
            self.state.failure_count += 1
            self.state.last_failure_time = datetime.utcnow()

            if self.state.state == CircuitState.HALF_OPEN:
                # 半开状态下失败立即转为打开
                self._transition_to_open()
                logger.warning(
                    f"熔断器 [{self.service_name}] 重新熔断 (HALF_OPEN -> OPEN): {error}"
                )
            elif self.state.state == CircuitState.CLOSED:
                if self.state.failure_count >= self.config.failure_threshold:
                    self._transition_to_open()
                    logger.warning(
                        f"熔断器 [{self.service_name}] 触发熔断 (CLOSED -> OPEN): "
                        f"连续失败 {self.state.failure_count} 次"
                    )

    def _should_attempt_reset(self) -> bool:
        """检查是否应该尝试恢复"""
        if self.state.last_failure_time is None:
            return True
        elapsed = (datetime.utcnow() - self.state.last_failure_time).total_seconds()
        return elapsed >= self.config.recovery_timeout

    def _transition_to_open(self):
        """转换到打开状态"""
        self.state.state = CircuitState.OPEN
        self.state.success_count = 0
        self.state.half_open_calls = 0

    def _transition_to_half_open(self):
        """转换到半开状态"""
        self.state.state = CircuitState.HALF_OPEN
        self.state.failure_count = 0
        self.state.success_count = 0
        self.state.half_open_calls = 0
        logger.info(f"熔断器 [{self.service_name}] 尝试恢复 (OPEN -> HALF_OPEN)")

    def _transition_to_closed(self):
        """转换到关闭状态"""
        self.state.state = CircuitState.CLOSED
        self.state.failure_count = 0
        self.state.success_count = 0
        self.state.half_open_calls = 0

    def get_status(self) -> Dict[str, Any]:
        """获取熔断器状态"""
        with self.state.lock:
            return {
                "service": self.service_name,
                "state": self.state.state.value,
                "failure_count": self.state.failure_count,
                "success_count": self.state.success_count,
                "last_failure_time": (
                    self.state.last_failure_time.isoformat()
                    if self.state.last_failure_time else None
                ),
                "config": {
                    "failure_threshold": self.config.failure_threshold,
                    "recovery_timeout": self.config.recovery_timeout,
                    "half_open_max_calls": self.config.half_open_max_calls,
                    "success_threshold": self.config.success_threshold
                }
            }


class CircuitBreakerOpenError(Exception):
    """熔断器打开时抛出的异常"""

    def __init__(self, service_name: str):
        self.service_name = service_name
        super().__init__(f"服务 [{service_name}] 熔断器已打开，请稍后重试")


def with_circuit_breaker(
    service_name: str,
    config: Optional[CircuitBreakerConfig] = None
):
    """
    熔断器装饰器

    Args:
        service_name: 服务名称
        config: 熔断器配置

    Example:
        @with_circuit_breaker("gemini")
        def call_gemini_api():
            ...
    """
    def decorator(func: Callable[..., T]) -> Callable[..., T]:
        circuit_breaker = CircuitBreaker(service_name, config)

        @wraps(func)
        def wrapper(*args, **kwargs) -> T:
            if not circuit_breaker.can_execute():
                raise CircuitBreakerOpenError(service_name)

            try:
                result = func(*args, **kwargs)
                circuit_breaker.record_success()
                return result
            except Exception as e:
                circuit_breaker.record_failure(e)
                raise

        return wrapper
    return decorator


def with_circuit_breaker_async(
    service_name: str,
    config: Optional[CircuitBreakerConfig] = None
):
    """
    异步熔断器装饰器

    Example:
        @with_circuit_breaker_async("gemini")
        async def call_gemini_api():
            ...
    """
    def decorator(func: Callable[..., T]) -> Callable[..., T]:
        circuit_breaker = CircuitBreaker(service_name, config)

        @wraps(func)
        async def wrapper(*args, **kwargs) -> T:
            if not circuit_breaker.can_execute():
                raise CircuitBreakerOpenError(service_name)

            try:
                result = await func(*args, **kwargs)
                circuit_breaker.record_success()
                return result
            except Exception as e:
                circuit_breaker.record_failure(e)
                raise

        return wrapper
    return decorator


# =============================================================================
# 预配置的重试策略
# =============================================================================

def is_network_error(exception: BaseException) -> bool:
    """判断是否为网络错误（可重试）"""
    error_message = str(exception).lower()
    return any(keyword in error_message for keyword in [
        'timeout', 'connection', 'network', 'unavailable',
        '429', 'quota', 'rate limit', 'resource exhausted',
        '500', '502', '503', '504', 'service', 'internal error'
    ])


def create_retry_decorator(
    max_attempts: int = 3,
    min_wait: int = 1,
    max_wait: int = 30,
    multiplier: int = 2,
    retry_condition: Callable[[BaseException], bool] = is_network_error
):
    """
    创建自定义重试装饰器

    Args:
        max_attempts: 最大尝试次数
        min_wait: 最小等待时间（秒）
        max_wait: 最大等待时间（秒）
        multiplier: 指数退避乘数
        retry_condition: 重试条件函数

    Returns:
        tenacity retry 装饰器
    """
    return retry(
        stop=stop_after_attempt(max_attempts),
        wait=wait_exponential(multiplier=multiplier, min=min_wait, max=max_wait),
        retry=retry_if_exception(retry_condition),
        before_sleep=before_sleep_log(logger, logging.WARNING),
        reraise=True
    )


# 预配置的服务重试装饰器
gemini_retry = create_retry_decorator(max_attempts=4, min_wait=2, max_wait=30)
ocr_retry = create_retry_decorator(max_attempts=3, min_wait=2, max_wait=20)
storage_retry = create_retry_decorator(max_attempts=3, min_wait=1, max_wait=10)
email_retry = create_retry_decorator(max_attempts=3, min_wait=2, max_wait=15)


# =============================================================================
# 服务健康检查
# =============================================================================

class ServiceHealth:
    """服务健康状态管理"""

    _health_status: Dict[str, Dict[str, Any]] = {}

    @classmethod
    def update_status(
        cls,
        service_name: str,
        is_healthy: bool,
        message: str = "",
        response_time_ms: Optional[float] = None
    ):
        """更新服务健康状态"""
        cls._health_status[service_name] = {
            "is_healthy": is_healthy,
            "message": message,
            "response_time_ms": response_time_ms,
            "last_check": datetime.utcnow().isoformat(),
            "circuit_breaker": CircuitBreaker(service_name).get_status()
        }

    @classmethod
    def get_status(cls, service_name: Optional[str] = None) -> Dict[str, Any]:
        """获取服务健康状态"""
        if service_name:
            return cls._health_status.get(service_name, {
                "is_healthy": None,
                "message": "未检查",
                "last_check": None
            })
        return cls._health_status

    @classmethod
    def get_all_circuit_breakers(cls) -> Dict[str, Dict[str, Any]]:
        """获取所有熔断器状态"""
        result = {}
        for service_name in CircuitBreaker._instances:
            result[service_name] = CircuitBreaker(service_name).get_status()
        return result


def health_check_decorator(service_name: str):
    """
    健康检查装饰器，自动记录服务调用结果

    Example:
        @health_check_decorator("gemini")
        def call_gemini():
            ...
    """
    def decorator(func: Callable[..., T]) -> Callable[..., T]:
        @wraps(func)
        def wrapper(*args, **kwargs) -> T:
            start_time = time.time()
            try:
                result = func(*args, **kwargs)
                response_time = (time.time() - start_time) * 1000
                ServiceHealth.update_status(
                    service_name,
                    is_healthy=True,
                    message="正常",
                    response_time_ms=response_time
                )
                return result
            except Exception as e:
                response_time = (time.time() - start_time) * 1000
                ServiceHealth.update_status(
                    service_name,
                    is_healthy=False,
                    message=str(e)[:200],
                    response_time_ms=response_time
                )
                raise

        return wrapper
    return decorator
