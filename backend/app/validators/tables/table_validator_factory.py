"""
表验证器工厂

使用工厂模式创建不同表的验证器实例。
支持：
- 根据表名动态创建验证器
- 验证器注册和发现
- 配置管理
- 验证器缓存（可选）
"""

from typing import Dict, Type, Optional, Any
from sqlalchemy.orm import Session
import logging

from ..core.base_validator import BaseValidator
from .country_validator import CountryValidator
from .category_validator import CategoryValidator
from .port_validator import PortValidator
from .supplier_validator import SupplierValidator
from .product_validator import ProductValidator

logger = logging.getLogger(__name__)


class TableValidatorFactory:
    """表验证器工厂类"""
    
    # 验证器注册表：表名 -> 验证器类
    _validator_registry: Dict[str, Type[BaseValidator]] = {
        'countries': CountryValidator,
        'categories': CategoryValidator,
        'ports': PortValidator,
        'suppliers': SupplierValidator,
        'products': ProductValidator,
    }
    
    # 表别名映射（用于支持多种表名格式）
    _table_aliases: Dict[str, str] = {
        'country': 'countries',
        'category': 'categories',
        'port': 'ports',
        'supplier': 'suppliers',
        'product': 'products',
        # 中文别名
        '国家': 'countries',
        '分类': 'categories',
        '港口': 'ports',
        '供应商': 'suppliers',
        '产品': 'products',
    }
    
    # 验证器实例缓存（可选）
    _validator_cache: Dict[str, BaseValidator] = {}
    
    @classmethod
    def create_validator(cls, table_name: str, db: Session, 
                        use_cache: bool = False, config: Optional[Dict[str, Any]] = None) -> Optional[BaseValidator]:
        """
        创建指定表的验证器实例
        
        Args:
            table_name: 表名或表别名
            db: 数据库会话
            use_cache: 是否使用缓存（注意：缓存的验证器会共享数据库会话）
            config: 验证器配置（暂未使用，预留给未来扩展）
            
        Returns:
            BaseValidator: 验证器实例，如果表名不支持则返回None
        """
        # 标准化表名
        normalized_table_name = cls._normalize_table_name(table_name)
        
        if not normalized_table_name:
            logger.warning(f"Unknown table name: {table_name}")
            return None
        
        # 检查缓存
        cache_key = f"{normalized_table_name}_{id(db)}"
        if use_cache and cache_key in cls._validator_cache:
            logger.debug(f"Using cached validator for table: {normalized_table_name}")
            return cls._validator_cache[cache_key]
        
        # 获取验证器类
        validator_class = cls._validator_registry.get(normalized_table_name)
        if not validator_class:
            logger.error(f"No validator registered for table: {normalized_table_name}")
            return None
        
        try:
            # 创建验证器实例
            validator = validator_class(db)
            
            # 应用配置（如果提供）
            if config:
                validator.update_config(config)
            
            # 缓存验证器（如果启用缓存）
            if use_cache:
                cls._validator_cache[cache_key] = validator
            
            logger.debug(f"Created validator for table: {normalized_table_name}")
            return validator
            
        except Exception as e:
            logger.error(f"Failed to create validator for table {normalized_table_name}: {str(e)}")
            return None
    
    @classmethod
    def _normalize_table_name(cls, table_name: str) -> Optional[str]:
        """标准化表名"""
        if not table_name:
            return None
        
        # 转换为小写并去除空格
        normalized = str(table_name).lower().strip()
        
        # 检查别名映射
        if normalized in cls._table_aliases:
            return cls._table_aliases[normalized]
        
        # 检查是否直接匹配注册表
        if normalized in cls._validator_registry:
            return normalized
        
        return None
    
    @classmethod
    def register_validator(cls, table_name: str, validator_class: Type[BaseValidator], 
                          aliases: Optional[list] = None) -> None:
        """
        注册新的验证器
        
        Args:
            table_name: 表名
            validator_class: 验证器类
            aliases: 表别名列表
        """
        if not issubclass(validator_class, BaseValidator):
            raise ValueError(f"Validator class must inherit from BaseValidator")
        
        cls._validator_registry[table_name] = validator_class
        
        # 注册别名
        if aliases:
            for alias in aliases:
                cls._table_aliases[alias.lower().strip()] = table_name
        
        logger.info(f"Registered validator for table: {table_name}")
    
    @classmethod
    def get_supported_tables(cls) -> list:
        """获取支持的表名列表"""
        return list(cls._validator_registry.keys())
    
    @classmethod
    def get_table_aliases(cls) -> Dict[str, str]:
        """获取表别名映射"""
        return cls._table_aliases.copy()
    
    @classmethod
    def is_table_supported(cls, table_name: str) -> bool:
        """检查是否支持指定表"""
        return cls._normalize_table_name(table_name) is not None
    
    @classmethod
    def clear_cache(cls) -> None:
        """清空验证器缓存"""
        cls._validator_cache.clear()
        logger.debug("Validator cache cleared")
    
    @classmethod
    def get_validator_info(cls, table_name: str) -> Optional[Dict[str, Any]]:
        """获取验证器信息"""
        normalized_table_name = cls._normalize_table_name(table_name)
        if not normalized_table_name:
            return None
        
        validator_class = cls._validator_registry.get(normalized_table_name)
        if not validator_class:
            return None
        
        return {
            'table_name': normalized_table_name,
            'validator_class': validator_class.__name__,
            'validator_module': validator_class.__module__,
            'supported_aliases': [alias for alias, target in cls._table_aliases.items() 
                                if target == normalized_table_name]
        }
    
    @classmethod
    def validate_table_data(cls, table_name: str, data_list: list, db: Session, 
                           config: Optional[Dict[str, Any]] = None) -> Optional[Any]:
        """
        便利方法：直接验证表数据
        
        Args:
            table_name: 表名
            data_list: 数据列表
            db: 数据库会话
            config: 验证器配置
            
        Returns:
            批量验证结果，如果表不支持则返回None
        """
        validator = cls.create_validator(table_name, db, config=config)
        if not validator:
            return None
        
        return validator.validate_batch(data_list)
    
    @classmethod
    def get_factory_stats(cls) -> Dict[str, Any]:
        """获取工厂统计信息"""
        return {
            'registered_validators': len(cls._validator_registry),
            'table_aliases': len(cls._table_aliases),
            'cached_validators': len(cls._validator_cache),
            'supported_tables': cls.get_supported_tables()
        }


# 便利函数
def create_validator_for_table(table_name: str, db: Session, 
                              config: Optional[Dict[str, Any]] = None) -> Optional[BaseValidator]:
    """
    便利函数：创建表验证器
    
    Args:
        table_name: 表名
        db: 数据库会话
        config: 验证器配置
        
    Returns:
        验证器实例或None
    """
    return TableValidatorFactory.create_validator(table_name, db, config=config)


def validate_data_for_table(table_name: str, data_list: list, db: Session, 
                           config: Optional[Dict[str, Any]] = None) -> Optional[Any]:
    """
    便利函数：验证表数据
    
    Args:
        table_name: 表名
        data_list: 数据列表
        db: 数据库会话
        config: 验证器配置
        
    Returns:
        批量验证结果或None
    """
    return TableValidatorFactory.validate_table_data(table_name, data_list, db, config)


def is_table_supported(table_name: str) -> bool:
    """
    便利函数：检查表是否支持
    
    Args:
        table_name: 表名
        
    Returns:
        是否支持
    """
    return TableValidatorFactory.is_table_supported(table_name)


# 示例使用
if __name__ == "__main__":
    # 演示如何使用工厂
    print("Supported tables:", TableValidatorFactory.get_supported_tables())
    print("Table aliases:", TableValidatorFactory.get_table_aliases())
    
    # 检查表支持情况
    test_tables = ['products', 'product', '产品', 'countries', '国家', 'invalid_table']
    for table in test_tables:
        supported = TableValidatorFactory.is_table_supported(table)
        normalized = TableValidatorFactory._normalize_table_name(table)
        print(f"Table '{table}': supported={supported}, normalized='{normalized}'")
    
    # 工厂统计
    print("Factory stats:", TableValidatorFactory.get_factory_stats())