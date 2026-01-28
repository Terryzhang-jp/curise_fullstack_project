"""
分布式锁机制
使用数据库级别的悲观锁（SELECT FOR UPDATE）实现

特性:
- 防止并发操作冲突
- 支持超时机制
- 自动释放锁

作者: Claude Code AI Assistant
日期: 2026-01-07
"""
import logging
from contextlib import contextmanager
from typing import Optional, TypeVar, Type, Generator, Any
from functools import wraps

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError, OperationalError
from sqlalchemy import text

from app.core.exceptions import LockAcquisitionError

logger = logging.getLogger(__name__)

# 泛型类型变量
T = TypeVar('T')

# 锁等待超时配置（毫秒）
DEFAULT_LOCK_TIMEOUT_MS = 5000  # 5秒
MAX_LOCK_TIMEOUT_MS = 30000  # 30秒


class DistributedLock:
    """
    分布式锁管理器

    使用 SELECT FOR UPDATE 实现数据库级别的行锁

    Example:
        with DistributedLock.lock_order(db, order_id) as order:
            if order:
                # 安全地更新订单
                order.status = 'processing'
                db.commit()
            else:
                raise HTTPException(404, "Order not found")
    """

    @staticmethod
    @contextmanager
    def lock_row(
        db: Session,
        model: Type[T],
        row_id: int,
        timeout_ms: int = DEFAULT_LOCK_TIMEOUT_MS,
        nowait: bool = False
    ) -> Generator[Optional[T], None, None]:
        """
        锁定指定的数据库行

        Args:
            db: 数据库会话
            model: SQLAlchemy模型类
            row_id: 行ID
            timeout_ms: 锁等待超时（毫秒）
            nowait: 是否立即返回（不等待锁）

        Yields:
            锁定的行对象，如果不存在则为None

        Raises:
            LockAcquisitionError: 无法获取锁
        """
        try:
            # 设置锁超时（PostgreSQL）
            if timeout_ms > 0 and not nowait:
                timeout_seconds = min(timeout_ms, MAX_LOCK_TIMEOUT_MS) / 1000.0
                db.execute(text(f"SET LOCAL lock_timeout = '{int(timeout_seconds * 1000)}ms'"))

            # 构建查询
            query = db.query(model).filter(model.id == row_id)

            # 应用锁
            if nowait:
                query = query.with_for_update(nowait=True)
            else:
                query = query.with_for_update()

            row = query.first()

            logger.debug(f"获取锁: {model.__name__}#{row_id} - {'成功' if row else '行不存在'}")

            yield row

        except OperationalError as e:
            error_msg = str(e).lower()
            if 'lock' in error_msg or 'timeout' in error_msg or 'could not obtain' in error_msg:
                logger.warning(f"无法获取锁: {model.__name__}#{row_id} - {e}")
                raise LockAcquisitionError(
                    resource_type=model.__name__,
                    resource_id=row_id,
                    reason="锁等待超时，资源正在被其他操作使用"
                )
            raise
        except SQLAlchemyError as e:
            logger.error(f"锁操作数据库错误: {model.__name__}#{row_id} - {e}")
            raise

    @staticmethod
    @contextmanager
    def lock_order(
        db: Session,
        order_id: int,
        timeout_ms: int = DEFAULT_LOCK_TIMEOUT_MS,
        nowait: bool = False
    ) -> Generator[Optional[Any], None, None]:
        """
        锁定订单记录的便捷方法

        Args:
            db: 数据库会话
            order_id: 订单ID
            timeout_ms: 锁等待超时（毫秒）
            nowait: 是否立即返回

        Yields:
            锁定的CruiseOrder对象
        """
        from app.models.models import CruiseOrder

        with DistributedLock.lock_row(db, CruiseOrder, order_id, timeout_ms, nowait) as order:
            yield order

    @staticmethod
    @contextmanager
    def lock_order_items(
        db: Session,
        order_id: int,
        timeout_ms: int = DEFAULT_LOCK_TIMEOUT_MS
    ) -> Generator[list, None, None]:
        """
        锁定订单及其所有明细项

        Args:
            db: 数据库会话
            order_id: 订单ID
            timeout_ms: 锁等待超时

        Yields:
            锁定的订单明细列表
        """
        from app.models.models import CruiseOrder, CruiseOrderItem

        try:
            # 设置锁超时
            if timeout_ms > 0:
                timeout_seconds = min(timeout_ms, MAX_LOCK_TIMEOUT_MS) / 1000.0
                db.execute(text(f"SET LOCAL lock_timeout = '{int(timeout_seconds * 1000)}ms'"))

            # 先锁定订单
            order = db.query(CruiseOrder).filter(
                CruiseOrder.id == order_id
            ).with_for_update().first()

            if not order:
                yield []
                return

            # 再锁定所有明细
            items = db.query(CruiseOrderItem).filter(
                CruiseOrderItem.cruise_order_id == order_id
            ).with_for_update().all()

            logger.debug(f"获取订单及明细锁: Order#{order_id}, {len(items)} items")

            yield items

        except OperationalError as e:
            error_msg = str(e).lower()
            if 'lock' in error_msg or 'timeout' in error_msg:
                logger.warning(f"无法获取订单明细锁: Order#{order_id} - {e}")
                raise LockAcquisitionError(
                    resource_type="CruiseOrder",
                    resource_id=order_id,
                    reason="订单或明细正在被其他操作使用"
                )
            raise


def with_order_lock(timeout_ms: int = DEFAULT_LOCK_TIMEOUT_MS, nowait: bool = False):
    """
    订单锁装饰器

    用于需要锁定订单的API端点

    Example:
        @with_order_lock(timeout_ms=5000)
        def update_order_status(db: Session, order_id: int, ...):
            ...

    Args:
        timeout_ms: 锁等待超时
        nowait: 是否立即返回
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            # 从参数中提取 db 和 order_id
            db = kwargs.get('db')
            order_id = kwargs.get('order_id')

            if not db or not order_id:
                # 尝试从位置参数获取
                for arg in args:
                    if isinstance(arg, Session):
                        db = arg
                    elif isinstance(arg, int) and not order_id:
                        order_id = arg

            if not db or not order_id:
                raise ValueError("with_order_lock 装饰器需要 db 和 order_id 参数")

            with DistributedLock.lock_order(db, order_id, timeout_ms, nowait):
                return func(*args, **kwargs)

        return wrapper
    return decorator


# 便捷函数
def lock_order(db: Session, order_id: int, timeout_ms: int = DEFAULT_LOCK_TIMEOUT_MS):
    """锁定订单的便捷函数"""
    return DistributedLock.lock_order(db, order_id, timeout_ms)


def lock_order_items(db: Session, order_id: int, timeout_ms: int = DEFAULT_LOCK_TIMEOUT_MS):
    """锁定订单及明细的便捷函数"""
    return DistributedLock.lock_order_items(db, order_id, timeout_ms)
