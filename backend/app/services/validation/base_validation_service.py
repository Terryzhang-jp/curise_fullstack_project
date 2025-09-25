"""
基础验证服务

提供验证服务的基础功能：
1. 数据库连接管理
2. 错误处理和日志记录
3. 通用业务方法
4. 事务管理
5. 缓存管理
"""

from typing import Dict, List, Any, Optional, Union
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
import logging
from datetime import datetime
from abc import ABC, abstractmethod

from ...validators import (
    ValidationResult, BatchValidationResult, ValidationException,
    TableValidatorFactory, is_table_supported
)
from ...db.session import get_db
from ...models.models import Country, Category, Port, Supplier, Product
from ...core.config import settings

logger = logging.getLogger(__name__)


class BaseValidationService(ABC):
    """基础验证服务"""
    
    def __init__(self, db: Session):
        """
        初始化服务
        
        Args:
            db: 数据库会话
        """
        self.db = db
        self.cache = {}  # 简单内存缓存
        self.stats = {
            'operations': 0,
            'errors': 0,
            'warnings': 0,
            'processing_time': 0.0
        }
    
    def get_supported_tables(self) -> List[str]:
        """获取支持的表列表"""
        return TableValidatorFactory.get_supported_tables()
    
    def is_table_supported(self, table_name: str) -> bool:
        """检查表是否支持"""
        return is_table_supported(table_name)
    
    def validate_table_name(self, table_name: str) -> str:
        """验证并标准化表名"""
        if not self.is_table_supported(table_name):
            raise ValidationException(f"不支持的表名: {table_name}")
        
        # 标准化表名（通过工厂的内部方法）
        normalized = TableValidatorFactory._normalize_table_name(table_name)
        return normalized
    
    def get_reference_data(self, table_name: str, force_refresh: bool = False) -> Dict[str, Any]:
        """
        获取参考数据（用于外键验证等）
        
        Args:
            table_name: 表名
            force_refresh: 是否强制刷新缓存
            
        Returns:
            参考数据字典
        """
        cache_key = f"reference_data_{table_name}"
        
        if not force_refresh and cache_key in self.cache:
            return self.cache[cache_key]
        
        reference_data = {}
        
        try:
            if table_name == 'countries':
                countries = self.db.query(Country).filter(Country.status == True).all()
                reference_data = {
                    country.name: {
                        'id': country.id,
                        'name': country.name,
                        'code': country.code
                    } for country in countries
                }
            
            elif table_name == 'categories':
                categories = self.db.query(Category).filter(Category.status == True).all()
                reference_data = {
                    category.name: {
                        'id': category.id,
                        'name': category.name,
                        'code': category.code
                    } for category in categories
                }
            
            elif table_name == 'ports':
                ports = self.db.query(Port).join(Country).filter(Port.status == True).all()
                reference_data = {
                    port.name: {
                        'id': port.id,
                        'name': port.name,
                        'code': port.code,
                        'country_id': port.country_id,
                        'country_name': port.country.name if port.country else None
                    } for port in ports
                }
            
            elif table_name == 'suppliers':
                suppliers = self.db.query(Supplier).join(Country).filter(Supplier.status == True).all()
                reference_data = {
                    supplier.name: {
                        'id': supplier.id,
                        'name': supplier.name,
                        'country_id': supplier.country_id,
                        'country_name': supplier.country.name if supplier.country else None,
                        'contact': supplier.contact,
                        'email': supplier.email
                    } for supplier in suppliers
                }
            
            # 缓存结果
            self.cache[cache_key] = reference_data
            logger.debug(f"Loaded {len(reference_data)} {table_name} reference records")
            
        except Exception as e:
            logger.error(f"Failed to load reference data for {table_name}: {str(e)}")
            reference_data = {}
        
        return reference_data
    
    def clear_cache(self, table_name: Optional[str] = None):
        """清空缓存"""
        if table_name:
            cache_key = f"reference_data_{table_name}"
            self.cache.pop(cache_key, None)
        else:
            self.cache.clear()
        logger.debug(f"Cache cleared for {table_name or 'all tables'}")
    
    def execute_with_transaction(self, operation_func, *args, **kwargs):
        """
        在事务中执行操作
        
        Args:
            operation_func: 操作函数
            *args, **kwargs: 函数参数
            
        Returns:
            操作结果
        """
        try:
            result = operation_func(*args, **kwargs)
            self.db.commit()
            logger.debug("Transaction committed successfully")
            return result
        except Exception as e:
            self.db.rollback()
            logger.error(f"Transaction rolled back due to error: {str(e)}")
            raise
    
    def log_operation(self, operation_type: str, table_name: str, 
                     record_count: int = 0, processing_time: float = 0.0,
                     errors: int = 0, warnings: int = 0):
        """记录操作统计"""
        self.stats['operations'] += 1
        self.stats['errors'] += errors
        self.stats['warnings'] += warnings
        self.stats['processing_time'] += processing_time
        
        logger.info(f"Operation completed: {operation_type} on {table_name}, "
                   f"records={record_count}, time={processing_time:.2f}s, "
                   f"errors={errors}, warnings={warnings}")
    
    def get_stats(self) -> Dict[str, Any]:
        """获取服务统计信息"""
        return {
            **self.stats,
            'cache_size': len(self.cache),
            'supported_tables': len(self.get_supported_tables())
        }
    
    def health_check(self) -> Dict[str, Any]:
        """健康检查"""
        try:
            # 测试数据库连接
            self.db.execute("SELECT 1")
            db_status = "healthy"
        except Exception as e:
            db_status = f"error: {str(e)}"
        
        return {
            'service': self.__class__.__name__,
            'status': 'healthy' if db_status == 'healthy' else 'unhealthy',
            'database': db_status,
            'stats': self.get_stats(),
            'timestamp': datetime.now().isoformat()
        }
    
    @abstractmethod
    def validate_data(self, data: Union[List[Dict[str, Any]], Dict[str, Any]], 
                     table_name: str, **kwargs) -> Union[ValidationResult, BatchValidationResult]:
        """
        验证数据（抽象方法，子类实现）
        
        Args:
            data: 要验证的数据
            table_name: 目标表名
            **kwargs: 其他参数
            
        Returns:
            验证结果
        """
        pass
    
    def _handle_database_error(self, error: Exception, operation: str) -> None:
        """处理数据库错误"""
        if isinstance(error, SQLAlchemyError):
            logger.error(f"Database error during {operation}: {str(error)}")
            raise ValidationException(f"数据库操作失败: {str(error)}")
        else:
            logger.error(f"Unexpected error during {operation}: {str(error)}")
            raise ValidationException(f"操作失败: {str(error)}")
    
    def _convert_db_record_to_dict(self, record) -> Dict[str, Any]:
        """将数据库记录转换为字典"""
        if hasattr(record, '__dict__'):
            result = {}
            for key, value in record.__dict__.items():
                if not key.startswith('_'):  # 跳过私有属性
                    if isinstance(value, datetime):
                        result[key] = value.isoformat()
                    else:
                        result[key] = value
            return result
        return {}
    
    def get_table_model_class(self, table_name: str):
        """获取表对应的模型类"""
        table_models = {
            'countries': Country,
            'categories': Category,
            'ports': Port,
            'suppliers': Supplier,
            'products': Product
        }
        
        normalized_table = self.validate_table_name(table_name)
        model_class = table_models.get(normalized_table)
        
        if not model_class:
            raise ValidationException(f"未找到表 {table_name} 对应的模型类")
        
        return model_class
    
    def create_record(self, table_name: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        创建单条记录
        
        Args:
            table_name: 表名
            data: 记录数据
            
        Returns:
            创建的记录
        """
        try:
            model_class = self.get_table_model_class(table_name)
            record = model_class(**data)
            self.db.add(record)
            self.db.flush()  # 获取ID但不提交事务
            
            # 转换为字典返回
            result = self._convert_db_record_to_dict(record)
            logger.debug(f"Created {table_name} record with ID: {record.id}")
            
            return result
            
        except Exception as e:
            self._handle_database_error(e, f"create {table_name} record")
    
    def batch_create_records(self, table_name: str, data_list: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        批量创建记录
        
        Args:
            table_name: 表名
            data_list: 记录数据列表
            
        Returns:
            创建的记录列表
        """
        try:
            model_class = self.get_table_model_class(table_name)
            records = []
            
            for data in data_list:
                record = model_class(**data)
                self.db.add(record)
                records.append(record)
            
            self.db.flush()  # 批量获取ID
            
            # 转换为字典列表返回
            results = [self._convert_db_record_to_dict(record) for record in records]
            logger.info(f"Batch created {len(results)} {table_name} records")
            
            return results
            
        except Exception as e:
            self._handle_database_error(e, f"batch create {table_name} records")
    
    def resolve_foreign_keys(self, data: Dict[str, Any], table_name: str) -> Dict[str, Any]:
        """
        解析外键关系（将名称转换为ID）
        
        Args:
            data: 原始数据
            table_name: 目标表名
            
        Returns:
            解析后的数据
        """
        resolved_data = data.copy()
        
        # 外键映射配置
        foreign_key_mappings = {
            'ports': {'country_name': 'country_id'},
            'suppliers': {'country_name': 'country_id'},
            'products': {
                'country_name': 'country_id',
                'category_name': 'category_id',
                'supplier_name': 'supplier_id',
                'port_name': 'port_id'
            }
        }
        
        mappings = foreign_key_mappings.get(table_name, {})
        
        for name_field, id_field in mappings.items():
            if name_field in resolved_data:
                name_value = resolved_data[name_field]
                if name_value:
                    # 获取对应的参考表
                    ref_table = name_field.replace('_name', '') + 's'  # country_name -> countries
                    ref_data = self.get_reference_data(ref_table)
                    
                    if name_value in ref_data:
                        resolved_data[id_field] = ref_data[name_value]['id']
                        logger.debug(f"Resolved {name_field}='{name_value}' to {id_field}={resolved_data[id_field]}")
                    else:
                        logger.warning(f"Could not resolve {name_field}='{name_value}' in {ref_table}")
        
        return resolved_data