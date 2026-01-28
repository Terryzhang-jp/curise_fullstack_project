"""
临时文件管理器
提供临时文件的创建、追踪和清理功能

特性:
- 上下文管理器确保清理
- 自动清理过期文件
- 清理失败日志记录

作者: Claude Code AI Assistant
日期: 2026-01-07
"""
import os
import logging
import tempfile
import time
import glob
from datetime import datetime, timedelta
from typing import List, Optional, Generator
from contextlib import contextmanager
from threading import Lock
from pathlib import Path

logger = logging.getLogger(__name__)

# 配置
DEFAULT_TEMP_DIR = tempfile.gettempdir()
ORPHAN_FILE_MAX_AGE_HOURS = 1  # 孤立文件最大存活时间
CLEANUP_PATTERNS = [
    "*_chunk_*.pdf",  # PDF分块文件
    "cruise_order_*.xlsx",  # 临时Excel文件
    "upload_*.pdf",  # 上传的PDF临时文件
]


class TempFileManager:
    """
    临时文件管理器

    提供创建和自动清理临时文件的功能

    Example:
        manager = TempFileManager()

        # 使用上下文管理器
        with manager.temp_file(suffix='.pdf') as temp_path:
            # 使用临时文件
            with open(temp_path, 'wb') as f:
                f.write(content)
        # 文件自动被清理

        # 批量临时文件
        with manager.temp_files(['chunk1.pdf', 'chunk2.pdf']) as paths:
            for path in paths:
                ...
        # 所有文件自动被清理
    """

    _instance = None
    _lock = Lock()

    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
                    cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        self._tracked_files: List[str] = []
        self._files_lock = Lock()
        self._temp_dir = DEFAULT_TEMP_DIR
        self._initialized = True
        logger.info(f"TempFileManager 初始化: temp_dir={self._temp_dir}")

    @contextmanager
    def temp_file(
        self,
        suffix: str = "",
        prefix: str = "cruise_",
        delete_on_exit: bool = True
    ) -> Generator[str, None, None]:
        """
        创建临时文件的上下文管理器

        Args:
            suffix: 文件后缀
            prefix: 文件前缀
            delete_on_exit: 退出时是否删除

        Yields:
            临时文件路径
        """
        fd = None
        path = None
        try:
            fd, path = tempfile.mkstemp(suffix=suffix, prefix=prefix, dir=self._temp_dir)
            os.close(fd)  # 关闭文件描述符，允许其他进程访问

            with self._files_lock:
                self._tracked_files.append(path)

            logger.debug(f"创建临时文件: {path}")
            yield path

        finally:
            if delete_on_exit and path:
                self._cleanup_file(path)
                with self._files_lock:
                    if path in self._tracked_files:
                        self._tracked_files.remove(path)

    @contextmanager
    def temp_files(
        self,
        paths: List[str],
        exclude: Optional[List[str]] = None
    ) -> Generator[List[str], None, None]:
        """
        管理一组临时文件的上下文管理器

        Args:
            paths: 临时文件路径列表
            exclude: 不要清理的文件路径

        Yields:
            文件路径列表
        """
        exclude = exclude or []
        try:
            with self._files_lock:
                for path in paths:
                    if path not in self._tracked_files:
                        self._tracked_files.append(path)

            yield paths

        finally:
            for path in paths:
                if path not in exclude:
                    self._cleanup_file(path)

            with self._files_lock:
                for path in paths:
                    if path in self._tracked_files:
                        self._tracked_files.remove(path)

    @contextmanager
    def pdf_chunks(
        self,
        chunk_paths: List[str],
        original_path: str
    ) -> Generator[List[str], None, None]:
        """
        专门用于PDF分块文件的上下文管理器

        Args:
            chunk_paths: PDF分块文件路径列表
            original_path: 原始PDF路径（不会被删除）

        Yields:
            分块文件路径列表
        """
        try:
            with self._files_lock:
                for path in chunk_paths:
                    if path not in self._tracked_files:
                        self._tracked_files.append(path)

            yield chunk_paths

        finally:
            self._cleanup_pdf_chunks(chunk_paths, original_path)

    def _cleanup_file(self, path: str) -> bool:
        """
        清理单个文件

        Args:
            path: 文件路径

        Returns:
            是否成功清理
        """
        if not path or not os.path.exists(path):
            return True

        try:
            os.remove(path)
            logger.debug(f"清理临时文件: {path}")
            return True
        except PermissionError as e:
            logger.warning(f"无法删除临时文件（可能被占用）: {path}: {e}")
            return False
        except Exception as e:
            logger.error(f"清理临时文件失败: {path}: {e}")
            return False

    def _cleanup_pdf_chunks(self, chunk_paths: List[str], original_path: str):
        """
        清理PDF分块文件

        Args:
            chunk_paths: 分块文件路径列表
            original_path: 原始文件路径（不删除）
        """
        cleaned = 0
        failed = 0

        for path in chunk_paths:
            if path == original_path:
                continue

            if self._cleanup_file(path):
                cleaned += 1
            else:
                failed += 1

        if cleaned > 0:
            logger.info(f"清理PDF分块文件: 成功={cleaned}, 失败={failed}")

        with self._files_lock:
            for path in chunk_paths:
                if path in self._tracked_files:
                    self._tracked_files.remove(path)

    def cleanup_orphaned_files(self, max_age_hours: float = ORPHAN_FILE_MAX_AGE_HOURS) -> dict:
        """
        清理孤立的临时文件

        Args:
            max_age_hours: 文件最大存活时间（小时）

        Returns:
            清理统计
        """
        stats = {
            "checked": 0,
            "deleted": 0,
            "failed": 0,
            "patterns": []
        }

        cutoff_time = time.time() - (max_age_hours * 3600)

        for pattern in CLEANUP_PATTERNS:
            full_pattern = os.path.join(self._temp_dir, pattern)
            files = glob.glob(full_pattern)
            stats["patterns"].append({
                "pattern": pattern,
                "found": len(files)
            })

            for filepath in files:
                stats["checked"] += 1
                try:
                    # 检查文件修改时间
                    mtime = os.path.getmtime(filepath)
                    if mtime < cutoff_time:
                        os.remove(filepath)
                        stats["deleted"] += 1
                        logger.info(f"删除孤立临时文件: {filepath}")
                except Exception as e:
                    stats["failed"] += 1
                    logger.warning(f"无法删除孤立文件 {filepath}: {e}")

        if stats["deleted"] > 0:
            logger.info(
                f"孤立文件清理完成: 检查={stats['checked']}, "
                f"删除={stats['deleted']}, 失败={stats['failed']}"
            )

        return stats

    def get_stats(self) -> dict:
        """获取临时文件管理器统计"""
        with self._files_lock:
            tracked = list(self._tracked_files)

        existing = [f for f in tracked if os.path.exists(f)]

        return {
            "tracked_files": len(tracked),
            "existing_files": len(existing),
            "temp_dir": self._temp_dir,
            "files": existing[:20]  # 只返回前20个
        }


# 全局单例
temp_file_manager = TempFileManager()


# 便捷函数
@contextmanager
def temp_pdf_chunks(chunk_paths: List[str], original_path: str):
    """
    PDF分块文件清理的便捷上下文管理器

    Usage:
        chunk_paths = split_pdf_into_chunks(pdf_path, chunk_size)
        with temp_pdf_chunks(chunk_paths, pdf_path) as paths:
            for path in paths:
                process_chunk(path)
        # 分块文件自动清理
    """
    with temp_file_manager.pdf_chunks(chunk_paths, original_path) as paths:
        yield paths


def cleanup_orphaned_temp_files():
    """清理孤立的临时文件（定时任务调用）"""
    return temp_file_manager.cleanup_orphaned_files()
