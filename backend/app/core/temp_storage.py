"""
临时存储模块
用于存储上传文件的解析结果，提供TTL过期和容量限制

特性:
- TTL: 30分钟自动过期
- 最大容量: 100条记录
- UUID生成唯一ID
- 线程安全

作者: Claude Code AI Assistant
日期: 2026-01-07
"""
import logging
import uuid
import time
from datetime import datetime, timedelta
from typing import Any, Dict, Optional, List
from threading import Lock, Thread
from dataclasses import dataclass, field

logger = logging.getLogger(__name__)

# 默认配置
DEFAULT_TTL_SECONDS = 1800  # 30分钟
DEFAULT_MAX_CAPACITY = 100
CLEANUP_INTERVAL_SECONDS = 300  # 5分钟清理一次


@dataclass
class StorageItem:
    """存储项"""
    data: Dict[str, Any]
    created_at: datetime
    expires_at: datetime
    access_count: int = 0
    last_accessed: Optional[datetime] = None


class TempStorage:
    """
    临时存储类

    提供带有TTL和容量限制的临时数据存储

    Example:
        storage = TempStorage(ttl_seconds=1800, max_capacity=100)
        upload_id = storage.store({"orders": [...], "products": [...]})
        data = storage.get(upload_id)
        storage.delete(upload_id)
    """

    _instances: Dict[str, 'TempStorage'] = {}
    _lock = Lock()

    def __new__(cls, name: str = "default", **kwargs):
        """
        单例模式，每个命名空间只有一个实例
        """
        with cls._lock:
            if name not in cls._instances:
                instance = super().__new__(cls)
                instance._initialized = False
                cls._instances[name] = instance
            return cls._instances[name]

    def __init__(
        self,
        name: str = "default",
        ttl_seconds: int = DEFAULT_TTL_SECONDS,
        max_capacity: int = DEFAULT_MAX_CAPACITY,
        enable_auto_cleanup: bool = True
    ):
        """
        初始化临时存储

        Args:
            name: 存储命名空间
            ttl_seconds: 数据过期时间（秒）
            max_capacity: 最大存储容量
            enable_auto_cleanup: 是否启用自动清理
        """
        if self._initialized:
            return

        self._name = name
        self._ttl_seconds = ttl_seconds
        self._max_capacity = max_capacity
        self._storage: Dict[str, StorageItem] = {}
        self._storage_lock = Lock()
        self._cleanup_thread: Optional[Thread] = None
        self._shutdown = False

        if enable_auto_cleanup:
            self._start_cleanup_thread()

        self._initialized = True
        logger.info(
            f"TempStorage [{name}] 初始化: TTL={ttl_seconds}s, MaxCapacity={max_capacity}"
        )

    def store(self, data: Dict[str, Any], custom_id: Optional[str] = None) -> str:
        """
        存储数据

        Args:
            data: 要存储的数据
            custom_id: 自定义ID（可选，默认使用UUID）

        Returns:
            存储ID

        Raises:
            ValueError: 超过最大容量时
        """
        with self._storage_lock:
            # 先清理过期数据
            self._cleanup_expired()

            # 检查容量
            if len(self._storage) >= self._max_capacity:
                # 尝试删除最旧的数据
                if not self._evict_oldest():
                    raise ValueError(
                        f"临时存储已满（{self._max_capacity}条），请稍后重试"
                    )

            # 生成ID
            storage_id = custom_id or self._generate_id()

            # 检查ID是否已存在
            if storage_id in self._storage:
                logger.warning(f"ID {storage_id} 已存在，将覆盖")

            # 存储数据
            now = datetime.utcnow()
            self._storage[storage_id] = StorageItem(
                data=data,
                created_at=now,
                expires_at=now + timedelta(seconds=self._ttl_seconds),
                access_count=0,
                last_accessed=None
            )

            logger.debug(f"存储数据: ID={storage_id}, 当前容量={len(self._storage)}")
            return storage_id

    def get(self, storage_id: str, extend_ttl: bool = False) -> Optional[Dict[str, Any]]:
        """
        获取数据

        Args:
            storage_id: 存储ID
            extend_ttl: 是否延长TTL（访问后重置过期时间）

        Returns:
            存储的数据，如果不存在或已过期则返回None
        """
        with self._storage_lock:
            item = self._storage.get(storage_id)

            if item is None:
                return None

            # 检查是否过期
            if datetime.utcnow() > item.expires_at:
                del self._storage[storage_id]
                logger.debug(f"数据已过期: ID={storage_id}")
                return None

            # 更新访问信息
            item.access_count += 1
            item.last_accessed = datetime.utcnow()

            # 延长TTL
            if extend_ttl:
                item.expires_at = datetime.utcnow() + timedelta(seconds=self._ttl_seconds)

            return item.data

    def delete(self, storage_id: str) -> bool:
        """
        删除数据

        Args:
            storage_id: 存储ID

        Returns:
            是否成功删除
        """
        with self._storage_lock:
            if storage_id in self._storage:
                del self._storage[storage_id]
                logger.debug(f"删除数据: ID={storage_id}")
                return True
            return False

    def exists(self, storage_id: str) -> bool:
        """
        检查数据是否存在（且未过期）

        Args:
            storage_id: 存储ID

        Returns:
            是否存在
        """
        with self._storage_lock:
            item = self._storage.get(storage_id)
            if item is None:
                return False
            if datetime.utcnow() > item.expires_at:
                del self._storage[storage_id]
                return False
            return True

    def update(self, storage_id: str, data: Dict[str, Any], extend_ttl: bool = True) -> bool:
        """
        更新数据

        Args:
            storage_id: 存储ID
            data: 新数据
            extend_ttl: 是否延长TTL

        Returns:
            是否成功更新
        """
        with self._storage_lock:
            item = self._storage.get(storage_id)

            if item is None:
                return False

            if datetime.utcnow() > item.expires_at:
                del self._storage[storage_id]
                return False

            item.data = data
            item.access_count += 1
            item.last_accessed = datetime.utcnow()

            if extend_ttl:
                item.expires_at = datetime.utcnow() + timedelta(seconds=self._ttl_seconds)

            return True

    def list_all(self) -> List[Dict[str, Any]]:
        """
        列出所有存储项（仅用于调试）

        Returns:
            存储项列表（包含元信息）
        """
        with self._storage_lock:
            self._cleanup_expired()

            result = []
            for storage_id, item in self._storage.items():
                result.append({
                    "id": storage_id,
                    "created_at": item.created_at.isoformat(),
                    "expires_at": item.expires_at.isoformat(),
                    "access_count": item.access_count,
                    "last_accessed": item.last_accessed.isoformat() if item.last_accessed else None,
                    "data_keys": list(item.data.keys()) if isinstance(item.data, dict) else None
                })

            return result

    def get_stats(self) -> Dict[str, Any]:
        """
        获取存储统计信息

        Returns:
            统计信息字典
        """
        with self._storage_lock:
            self._cleanup_expired()

            now = datetime.utcnow()
            active_count = 0
            total_access_count = 0
            oldest_created = None
            newest_created = None

            for item in self._storage.values():
                if now <= item.expires_at:
                    active_count += 1
                    total_access_count += item.access_count

                    if oldest_created is None or item.created_at < oldest_created:
                        oldest_created = item.created_at
                    if newest_created is None or item.created_at > newest_created:
                        newest_created = item.created_at

            return {
                "name": self._name,
                "active_count": active_count,
                "max_capacity": self._max_capacity,
                "ttl_seconds": self._ttl_seconds,
                "total_access_count": total_access_count,
                "oldest_created": oldest_created.isoformat() if oldest_created else None,
                "newest_created": newest_created.isoformat() if newest_created else None,
                "utilization_percent": round(active_count / self._max_capacity * 100, 2)
            }

    def clear(self):
        """清空所有数据"""
        with self._storage_lock:
            count = len(self._storage)
            self._storage.clear()
            logger.info(f"清空存储: 删除了 {count} 条数据")

    def _generate_id(self) -> str:
        """生成唯一ID"""
        return str(uuid.uuid4())

    def _cleanup_expired(self):
        """清理过期数据（内部方法，需在锁内调用）"""
        now = datetime.utcnow()
        expired_ids = [
            storage_id for storage_id, item in self._storage.items()
            if now > item.expires_at
        ]

        for storage_id in expired_ids:
            del self._storage[storage_id]

        if expired_ids:
            logger.debug(f"清理过期数据: {len(expired_ids)} 条")

    def _evict_oldest(self) -> bool:
        """
        驱逐最旧的数据（内部方法，需在锁内调用）

        Returns:
            是否成功驱逐
        """
        if not self._storage:
            return False

        # 找到最旧的项
        oldest_id = None
        oldest_time = None

        for storage_id, item in self._storage.items():
            if oldest_time is None or item.created_at < oldest_time:
                oldest_id = storage_id
                oldest_time = item.created_at

        if oldest_id:
            del self._storage[oldest_id]
            logger.info(f"驱逐最旧数据: ID={oldest_id}")
            return True

        return False

    def _start_cleanup_thread(self):
        """启动后台清理线程"""
        def cleanup_loop():
            while not self._shutdown:
                time.sleep(CLEANUP_INTERVAL_SECONDS)
                if self._shutdown:
                    break
                with self._storage_lock:
                    self._cleanup_expired()

        self._cleanup_thread = Thread(target=cleanup_loop, daemon=True)
        self._cleanup_thread.start()
        logger.debug(f"启动后台清理线程: 间隔={CLEANUP_INTERVAL_SECONDS}s")

    def shutdown(self):
        """关闭存储（停止清理线程）"""
        self._shutdown = True
        if self._cleanup_thread and self._cleanup_thread.is_alive():
            self._cleanup_thread.join(timeout=1)
        logger.info(f"TempStorage [{self._name}] 已关闭")


# 预创建的全局实例
cruise_order_storage = TempStorage(
    name="cruise_orders",
    ttl_seconds=1800,  # 30分钟
    max_capacity=100
)

# 用于兼容旧代码的字典接口
class TempStorageDict:
    """
    字典兼容层，提供与原 _temp_storage 字典相同的接口

    用于平滑迁移，避免大量代码修改
    """

    def __init__(self, storage: TempStorage):
        self._storage = storage

    def __contains__(self, key: str) -> bool:
        return self._storage.exists(key)

    def __getitem__(self, key: str) -> Dict[str, Any]:
        data = self._storage.get(key)
        if data is None:
            raise KeyError(key)
        return data

    def __setitem__(self, key: str, value: Dict[str, Any]):
        if self._storage.exists(key):
            self._storage.update(key, value)
        else:
            self._storage.store(value, custom_id=key)

    def __delitem__(self, key: str):
        if not self._storage.delete(key):
            raise KeyError(key)

    def get(self, key: str, default: Any = None) -> Any:
        data = self._storage.get(key)
        return data if data is not None else default

    def items(self):
        """返回所有未过期的项"""
        with self._storage._storage_lock:
            self._storage._cleanup_expired()
            return [
                (sid, item.data)
                for sid, item in self._storage._storage.items()
            ]

    def keys(self):
        """返回所有未过期的键"""
        with self._storage._storage_lock:
            self._storage._cleanup_expired()
            return list(self._storage._storage.keys())


# 兼容层实例
_temp_storage = TempStorageDict(cruise_order_storage)
