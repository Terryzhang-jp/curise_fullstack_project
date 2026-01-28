"""
Supabase Storage Service
用于上传文件到 Supabase Storage 并获取公开 URL

包含重试机制和熔断器保护

@author Claude Code AI Assistant
@date 2025-11-30
@updated 2026-01-07 添加重试和熔断器
"""

import logging
import time
from typing import Optional
from io import BytesIO

from supabase import create_client, Client
from app.core.config import settings
from app.core.external_service import (
    CircuitBreaker,
    CircuitBreakerConfig,
    CircuitBreakerOpenError,
    storage_retry,
    ServiceHealth
)
from app.core.exceptions import StorageServiceException

logger = logging.getLogger(__name__)

# Supabase 服务熔断器配置
SUPABASE_CIRCUIT_CONFIG = CircuitBreakerConfig(
    failure_threshold=3,      # 3次失败触发熔断
    recovery_timeout=30,      # 30秒后尝试恢复
    half_open_max_calls=2,    # 半开状态允许2次调用
    success_threshold=2       # 2次成功恢复正常
)


class SupabaseStorageService:
    """
    Supabase Storage 服务类

    特性:
    - 延迟初始化客户端
    - 自动重试（指数退避）
    - 熔断器保护
    - 健康状态追踪
    """

    def __init__(self):
        self._client: Optional[Client] = None
        self._bucket_name = settings.SUPABASE_STORAGE_BUCKET
        self._circuit_breaker = CircuitBreaker("supabase_storage", SUPABASE_CIRCUIT_CONFIG)

    @property
    def client(self) -> Client:
        """
        延迟初始化 Supabase 客户端
        使用 service_key 以获得完整的 Storage 权限
        """
        if self._client is None:
            url = settings.SUPABASE_URL
            key = settings.SUPABASE_SERVICE_KEY or settings.SUPABASE_ANON_KEY

            if not url or not key:
                raise StorageServiceException(
                    message="Supabase 配置缺失",
                    details={"url": bool(url), "key": bool(key)}
                )

            self._client = create_client(url, key)
            logger.info(f"Supabase client initialized for bucket: {self._bucket_name}")

        return self._client

    def _execute_with_protection(self, operation_name: str, func, *args, **kwargs):
        """
        使用熔断器和重试保护执行操作

        Args:
            operation_name: 操作名称（用于日志）
            func: 要执行的函数
            *args, **kwargs: 函数参数

        Returns:
            函数返回值

        Raises:
            CircuitBreakerOpenError: 熔断器打开时
            StorageServiceException: 操作失败时
        """
        if not self._circuit_breaker.can_execute():
            ServiceHealth.update_status(
                "supabase_storage",
                is_healthy=False,
                message="熔断器已打开"
            )
            raise CircuitBreakerOpenError("supabase_storage")

        start_time = time.time()
        try:
            # 使用重试装饰器包装函数
            @storage_retry
            def wrapped_func():
                return func(*args, **kwargs)

            result = wrapped_func()
            self._circuit_breaker.record_success()

            response_time = (time.time() - start_time) * 1000
            ServiceHealth.update_status(
                "supabase_storage",
                is_healthy=True,
                message=f"{operation_name} 成功",
                response_time_ms=response_time
            )
            return result

        except Exception as e:
            self._circuit_breaker.record_failure(e)
            response_time = (time.time() - start_time) * 1000
            ServiceHealth.update_status(
                "supabase_storage",
                is_healthy=False,
                message=f"{operation_name} 失败: {str(e)[:100]}",
                response_time_ms=response_time
            )
            logger.error(f"Supabase {operation_name} 失败: {e}")
            raise StorageServiceException(
                message=f"{operation_name}失败",
                details={"error": str(e)[:200]}
            )

    def ensure_bucket_exists(self) -> bool:
        """
        确保存储桶存在，如果不存在则创建
        Returns: True if bucket exists or was created successfully
        """
        def _ensure():
            buckets = self.client.storage.list_buckets()
            bucket_names = [b.name for b in buckets]

            if self._bucket_name not in bucket_names:
                logger.info(f"Creating bucket: {self._bucket_name}")
                self.client.storage.create_bucket(
                    self._bucket_name,
                    options={
                        "public": True,
                        "file_size_limit": 52428800  # 50MB
                    }
                )
                logger.info(f"Bucket {self._bucket_name} created successfully")
            return True

        try:
            return self._execute_with_protection("ensure_bucket_exists", _ensure)
        except (CircuitBreakerOpenError, StorageServiceException):
            return False
        except Exception as e:
            logger.error(f"Error ensuring bucket exists: {e}")
            return False

    def upload_file(
        self,
        file_content: bytes,
        file_path: str,
        content_type: str = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) -> Optional[str]:
        """
        上传文件到 Supabase Storage

        包含自动重试和熔断器保护

        Args:
            file_content: 文件内容（字节）
            file_path: 存储路径（例如: "order_123/supplier_456/inquiry.xlsx"）
            content_type: MIME 类型

        Returns:
            成功返回公开 URL，失败返回 None
        """
        def _upload():
            self.ensure_bucket_exists()

            # 上传文件
            response = self.client.storage.from_(self._bucket_name).upload(
                path=file_path,
                file=file_content,
                file_options={
                    "content-type": content_type,
                    "upsert": "true"  # 覆盖已存在的文件
                }
            )

            if response:
                # 获取公开 URL
                public_url = self.client.storage.from_(self._bucket_name).get_public_url(file_path)
                logger.info(f"File uploaded successfully: {file_path}")
                return public_url
            else:
                raise StorageServiceException(
                    message="上传响应为空",
                    details={"file_path": file_path}
                )

        try:
            return self._execute_with_protection("upload_file", _upload)
        except (CircuitBreakerOpenError, StorageServiceException) as e:
            logger.error(f"Upload failed for {file_path}: {e}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error uploading file {file_path}: {e}")
            return None

    def upload_excel(
        self,
        excel_bytes: BytesIO,
        order_id: int,
        supplier_id: int,
        supplier_name: str
    ) -> Optional[str]:
        """
        上传询价单 Excel 文件的便捷方法

        Args:
            excel_bytes: Excel 文件的 BytesIO 对象
            order_id: 订单 ID
            supplier_id: 供应商 ID
            supplier_name: 供应商名称（用于文件命名）

        Returns:
            成功返回公开 URL，失败返回 None
        """
        # 清理供应商名称用于文件命名
        safe_name = "".join(c for c in supplier_name if c.isalnum() or c in (' ', '-', '_')).strip()
        safe_name = safe_name.replace(' ', '_')[:50]  # 限制长度

        file_path = f"orders/{order_id}/inquiry_{supplier_id}_{safe_name}.xlsx"

        return self.upload_file(
            file_content=excel_bytes.getvalue(),
            file_path=file_path,
            content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )

    def delete_file(self, file_path: str) -> bool:
        """
        删除 Storage 中的文件

        包含自动重试和熔断器保护

        Args:
            file_path: 文件路径

        Returns:
            True if deleted successfully
        """
        def _delete():
            self.client.storage.from_(self._bucket_name).remove([file_path])
            logger.info(f"File deleted: {file_path}")
            return True

        try:
            return self._execute_with_protection("delete_file", _delete)
        except (CircuitBreakerOpenError, StorageServiceException) as e:
            logger.error(f"Delete failed for {file_path}: {e}")
            return False
        except Exception as e:
            logger.error(f"Error deleting file {file_path}: {e}")
            return False

    def delete_order_files(self, order_id: int) -> bool:
        """
        删除订单相关的所有文件

        包含自动重试和熔断器保护

        Args:
            order_id: 订单 ID

        Returns:
            True if all files deleted successfully
        """
        def _delete_all():
            folder_path = f"orders/{order_id}"
            files = self.client.storage.from_(self._bucket_name).list(folder_path)

            if files:
                file_paths = [f"{folder_path}/{f['name']}" for f in files]
                self.client.storage.from_(self._bucket_name).remove(file_paths)
                logger.info(f"Deleted {len(file_paths)} files for order {order_id}")

            return True

        try:
            return self._execute_with_protection("delete_order_files", _delete_all)
        except (CircuitBreakerOpenError, StorageServiceException) as e:
            logger.error(f"Delete order files failed for {order_id}: {e}")
            return False
        except Exception as e:
            logger.error(f"Error deleting files for order {order_id}: {e}")
            return False

    def get_health_status(self) -> dict:
        """获取服务健康状态"""
        return {
            "circuit_breaker": self._circuit_breaker.get_status(),
            "health": ServiceHealth.get_status("supabase_storage")
        }


# 单例实例
supabase_storage = SupabaseStorageService()
