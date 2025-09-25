"""
验证管道配置系统

提供灵活的配置管理功能：
1. 预定义的表配置模板
2. 动态配置加载和合并
3. 配置验证和默认值
4. 环境特定配置支持
5. 配置热更新机制
"""

from typing import Dict, List, Any, Optional, Union
from enum import Enum
from dataclasses import dataclass, field
import logging
from pathlib import Path
import json
import yaml
from datetime import datetime

logger = logging.getLogger(__name__)


def normalize_column_name(column_name: str) -> str:
    """
    规范化列名，处理各种特殊字符和格式
    
    处理规则：
    1. 去除首尾空格
    2. 统一括号格式（全角转半角）
    3. 去除尾部*号和多余空格（模板生成的必填标记）
    
    Args:
        column_name: 原始列名
        
    Returns:
        规范化后的列名
    """
    if not column_name:
        return ""
    
    # 去除首尾空格
    normalized = column_name.strip()
    
    # 全角括号转半角
    normalized = normalized.replace('（', '(').replace('）', ')')
    
    # 去除尾部的*号和空格（处理模板生成的必填字段标记）
    normalized = normalized.rstrip(' *').strip()
    
    return normalized


def match_column_name(header: str, mapping: Dict[str, str]) -> Optional[str]:
    """
    智能匹配列名，支持模糊匹配
    
    匹配优先级：
    1. 完全匹配
    2. 去除*号后匹配
    3. 规范化后匹配
    
    Args:
        header: Excel中的列名
        mapping: 列名映射字典
        
    Returns:
        匹配到的目标字段名，未匹配到返回None
    """
    # 规范化header
    normalized_header = normalize_column_name(header)
    
    # 1. 尝试直接匹配
    if normalized_header in mapping:
        return mapping[normalized_header]
    
    # 2. 尝试去除*号匹配
    header_without_star = normalized_header.rstrip('*')
    if header_without_star in mapping:
        return mapping[header_without_star]
    
    # 3. 尝试添加*号匹配
    header_with_star = normalized_header + '*'
    if header_with_star in mapping:
        return mapping[header_with_star]
    
    # 4. 遍历mapping，寻找模糊匹配
    for key, value in mapping.items():
        # 去除两边的*号比较
        if key.rstrip('*') == header_without_star:
            return value
    
    return None


class ValidationLevel(Enum):
    """验证严格级别"""
    STRICT = "strict"      # 严格模式：警告也视为错误
    NORMAL = "normal"      # 正常模式：只有错误阻止处理
    LENIENT = "lenient"    # 宽松模式：尽可能多处理数据


class ProcessingMode(Enum):
    """处理模式"""
    FAIL_FAST = "fail_fast"          # 遇到第一个错误即停止
    COLLECT_ERRORS = "collect_errors" # 收集所有错误后停止
    CONTINUE_ON_ERROR = "continue_on_error" # 跳过错误行继续处理


@dataclass
class FileConfig:
    """文件处理配置"""
    max_file_size: int = 10 * 1024 * 1024  # 10MB
    max_rows: int = 10000
    supported_formats: List[str] = field(default_factory=lambda: ['.xlsx', '.xls', '.csv'])
    encoding_detection: bool = True
    default_encoding: str = 'utf-8'
    skip_empty_rows: bool = True
    strip_whitespace: bool = True
    required_columns: List[str] = field(default_factory=list)
    date_columns: List[str] = field(default_factory=list)
    numeric_columns: List[str] = field(default_factory=list)
    column_mapping: Dict[str, str] = field(default_factory=dict)


@dataclass  
class DataConfig:
    """数据格式验证配置"""
    max_errors_per_row: int = 5
    enable_type_coercion: bool = True
    enable_data_cleaning: bool = True
    date_formats: List[str] = field(default_factory=lambda: ['%Y-%m-%d', '%Y/%m/%d', '%d-%m-%Y'])
    numeric_decimal_places: int = 2
    string_max_length: int = 1000
    enable_foreign_key_validation: bool = True
    cache_reference_data: bool = True


@dataclass
class BusinessConfig:
    """业务验证配置"""
    enable_business_validation: bool = True
    enable_uniqueness_check: bool = True
    enable_referential_integrity: bool = True
    enable_business_rules: bool = True
    batch_size: int = 1000
    max_validation_time: int = 300  # 5分钟
    enable_warnings: bool = True
    warning_as_error: bool = False


@dataclass
class PipelineConfig:
    """管道总配置"""
    validation_level: ValidationLevel = ValidationLevel.NORMAL
    processing_mode: ProcessingMode = ProcessingMode.COLLECT_ERRORS
    max_total_errors: int = 100
    enable_progress_tracking: bool = True
    enable_detailed_logging: bool = True
    
    # 子配置
    file_config: FileConfig = field(default_factory=FileConfig)
    data_config: DataConfig = field(default_factory=DataConfig)  
    business_config: BusinessConfig = field(default_factory=BusinessConfig)
    
    # 元数据
    created_at: datetime = field(default_factory=datetime.now)
    updated_at: datetime = field(default_factory=datetime.now)
    version: str = "1.0"
    
    def to_dict(self) -> Dict[str, Any]:
        """转换为字典"""
        return {
            'validation_level': self.validation_level.value,
            'processing_mode': self.processing_mode.value,
            'max_total_errors': self.max_total_errors,
            'enable_progress_tracking': self.enable_progress_tracking,
            'enable_detailed_logging': self.enable_detailed_logging,
            'file_config': self.file_config.__dict__,
            'data_config': self.data_config.__dict__,
            'business_config': self.business_config.__dict__,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'version': self.version
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'PipelineConfig':
        """从字典创建配置"""
        config = cls()
        
        # 基本配置
        if 'validation_level' in data:
            config.validation_level = ValidationLevel(data['validation_level'])
        if 'processing_mode' in data:
            config.processing_mode = ProcessingMode(data['processing_mode'])
        
        config.max_total_errors = data.get('max_total_errors', 100)
        config.enable_progress_tracking = data.get('enable_progress_tracking', True)
        config.enable_detailed_logging = data.get('enable_detailed_logging', True)
        
        # 子配置
        if 'file_config' in data:
            file_data = data['file_config']
            config.file_config = FileConfig(**file_data)
        
        if 'data_config' in data:
            data_config_data = data['data_config']
            config.data_config = DataConfig(**data_config_data)
            
        if 'business_config' in data:
            business_data = data['business_config']
            config.business_config = BusinessConfig(**business_data)
        
        # 元数据
        config.version = data.get('version', '1.0')
        if 'created_at' in data:
            config.created_at = datetime.fromisoformat(data['created_at'])
        if 'updated_at' in data:
            config.updated_at = datetime.fromisoformat(data['updated_at'])
        
        return config


class ConfigManager:
    """配置管理器"""
    
    # 预定义表配置模板
    TABLE_TEMPLATES = {
        'countries': {
            'validation_level': ValidationLevel.STRICT,
            'processing_mode': ProcessingMode.FAIL_FAST,
            'max_total_errors': 10,
            'file_config': {
                'max_rows': 1000,
                'required_columns': ['name', 'code'],
                'max_file_size': 1 * 1024 * 1024  # 1MB
            },
            'business_config': {
                'enable_uniqueness_check': True,
                'warning_as_error': True
            }
        },
        
        'categories': {
            'validation_level': ValidationLevel.NORMAL,
            'processing_mode': ProcessingMode.COLLECT_ERRORS,
            'max_total_errors': 20,
            'file_config': {
                'max_rows': 2000,
                'required_columns': ['name']
            },
            'business_config': {
                'enable_uniqueness_check': True,
                'warning_as_error': False
            }
        },
        
        'ports': {
            'validation_level': ValidationLevel.NORMAL,
            'processing_mode': ProcessingMode.COLLECT_ERRORS,
            'max_total_errors': 50,
            'file_config': {
                'max_rows': 5000,
                'required_columns': ['name', 'country_id']
            },
            'business_config': {
                'enable_referential_integrity': True,
                'enable_uniqueness_check': True
            }
        },
        
        'suppliers': {
            'validation_level': ValidationLevel.NORMAL,
            'processing_mode': ProcessingMode.CONTINUE_ON_ERROR,
            'max_total_errors': 100,
            'file_config': {
                'max_rows': 5000,
                'required_columns': ['name', 'country_id'],
                'column_mapping': {
                    '供应商名称': 'name',
                    '国家': 'country_name',
                    '联系人': 'contact',
                    '邮箱': 'email',
                    '电话': 'phone'
                }
            },
            'business_config': {
                'enable_referential_integrity': True,
                'enable_business_rules': True
            }
        },
        
        'products': {
            'validation_level': ValidationLevel.LENIENT,
            'processing_mode': ProcessingMode.CONTINUE_ON_ERROR,
            'max_total_errors': 200,
            'file_config': {
                'max_rows': 10000,
                'max_file_size': 20 * 1024 * 1024,  # 20MB
                'required_columns': ['product_name_en', 'country_id', 'category_id', 'supplier_id', 'unit'],
                'numeric_columns': ['price'],
                'date_columns': ['effective_from', 'effective_to'],
                'column_mapping': {
                    # 支持带*号的列名映射
                    '产品编码': 'code',
                    '产品名称': 'product_name_en',
                    '产品名称（英文）': 'product_name_en',
                    '产品名称(英文)': 'product_name_en',
                    '产品名称(英文)*': 'product_name_en',
                    '产品名称（日文）': 'product_name_jp',
                    '产品名称(日文)': 'product_name_jp',
                    '国家': 'country_name',
                    '国家*': 'country_name',
                    '分类': 'category_name',
                    '分类*': 'category_name',
                    '供应商': 'supplier_name',
                    '港口': 'port_name',
                    '单位': 'unit',
                    '价格': 'price',
                    '货币': 'currency',
                    '品牌': 'brand',
                    '原产地': 'country_of_origin',
                    '包装规格': 'pack_size',
                    '单位规格': 'unit_size',
                    '生效日期': 'effective_from',
                    '失效日期': 'effective_to'
                }
            },
            'data_config': {
                'enable_type_coercion': True,
                'enable_data_cleaning': True,
                'numeric_decimal_places': 2
            },
            'business_config': {
                'enable_business_validation': True,
                'enable_referential_integrity': True,
                'enable_business_rules': True,
                'batch_size': 500,
                'warning_as_error': False
            }
        }
    }
    
    @classmethod
    def get_config_for_table(cls, table_name: str, custom_config: Optional[Dict[str, Any]] = None) -> PipelineConfig:
        """
        获取指定表的配置
        
        Args:
            table_name: 表名
            custom_config: 自定义配置（会覆盖模板配置）
            
        Returns:
            完整的管道配置
        """
        # 获取基础模板
        template = cls.TABLE_TEMPLATES.get(table_name, {})
        
        # 创建默认配置
        config = PipelineConfig()
        
        # 应用模板配置
        if template:
            template_config = cls._deep_merge_dict(config.to_dict(), template)
            config = PipelineConfig.from_dict(template_config)
            logger.debug(f"Applied template config for table: {table_name}")
        
        # 应用自定义配置
        if custom_config:
            merged_config = cls._deep_merge_dict(config.to_dict(), custom_config)
            config = PipelineConfig.from_dict(merged_config)
            config.updated_at = datetime.now()
            logger.debug(f"Applied custom config for table: {table_name}")
        
        return config
    
    @classmethod
    def _deep_merge_dict(cls, base_dict: Dict[str, Any], update_dict: Dict[str, Any]) -> Dict[str, Any]:
        """深度合并字典"""
        result = base_dict.copy()
        
        for key, value in update_dict.items():
            if key in result and isinstance(result[key], dict) and isinstance(value, dict):
                result[key] = cls._deep_merge_dict(result[key], value)
            else:
                result[key] = value
        
        return result
    
    @classmethod
    def create_config(cls, table_name: str = None, validation_level: ValidationLevel = None,
                     processing_mode: ProcessingMode = None, **kwargs) -> PipelineConfig:
        """
        创建配置的便利方法
        
        Args:
            table_name: 表名（使用模板）
            validation_level: 验证级别
            processing_mode: 处理模式
            **kwargs: 其他配置参数
            
        Returns:
            管道配置
        """
        # 基础配置
        base_config = {}
        if validation_level:
            base_config['validation_level'] = validation_level.value
        if processing_mode:
            base_config['processing_mode'] = processing_mode.value
        
        # 合并其他参数
        base_config.update(kwargs)
        
        # 获取表配置
        if table_name:
            return cls.get_config_for_table(table_name, base_config)
        else:
            return PipelineConfig.from_dict(base_config)
    
    @classmethod
    def load_config_from_file(cls, file_path: Union[str, Path]) -> PipelineConfig:
        """从文件加载配置"""
        file_path = Path(file_path)
        
        if not file_path.exists():
            raise FileNotFoundError(f"Config file not found: {file_path}")
        
        try:
            if file_path.suffix.lower() == '.json':
                with open(file_path, 'r', encoding='utf-8') as f:
                    config_data = json.load(f)
            elif file_path.suffix.lower() in ['.yml', '.yaml']:
                with open(file_path, 'r', encoding='utf-8') as f:
                    config_data = yaml.safe_load(f)
            else:
                raise ValueError(f"Unsupported config file format: {file_path.suffix}")
            
            logger.info(f"Loaded config from file: {file_path}")
            return PipelineConfig.from_dict(config_data)
            
        except Exception as e:
            logger.error(f"Failed to load config from {file_path}: {str(e)}")
            raise
    
    @classmethod
    def save_config_to_file(cls, config: PipelineConfig, file_path: Union[str, Path], format: str = 'json'):
        """保存配置到文件"""
        file_path = Path(file_path)
        config_data = config.to_dict()
        
        try:
            file_path.parent.mkdir(parents=True, exist_ok=True)
            
            if format.lower() == 'json':
                with open(file_path, 'w', encoding='utf-8') as f:
                    json.dump(config_data, f, indent=2, ensure_ascii=False)
            elif format.lower() in ['yml', 'yaml']:
                with open(file_path, 'w', encoding='utf-8') as f:
                    yaml.safe_dump(config_data, f, default_flow_style=False, allow_unicode=True)
            else:
                raise ValueError(f"Unsupported format: {format}")
            
            logger.info(f"Saved config to file: {file_path}")
            
        except Exception as e:
            logger.error(f"Failed to save config to {file_path}: {str(e)}")
            raise
    
    @classmethod
    def validate_config(cls, config: PipelineConfig) -> List[str]:
        """验证配置的合理性"""
        issues = []
        
        # 验证文件配置
        if config.file_config.max_file_size <= 0:
            issues.append("file_config.max_file_size must be positive")
        
        if config.file_config.max_rows <= 0:
            issues.append("file_config.max_rows must be positive")
        
        # 验证数据配置
        if config.data_config.max_errors_per_row <= 0:
            issues.append("data_config.max_errors_per_row must be positive")
        
        # 验证业务配置
        if config.business_config.batch_size <= 0:
            issues.append("business_config.batch_size must be positive")
        
        if config.business_config.max_validation_time <= 0:
            issues.append("business_config.max_validation_time must be positive")
        
        # 验证管道配置
        if config.max_total_errors <= 0:
            issues.append("max_total_errors must be positive")
        
        return issues
    
    @classmethod
    def get_supported_tables(cls) -> List[str]:
        """获取支持的表名列表"""
        return list(cls.TABLE_TEMPLATES.keys())
    
    @classmethod
    def get_template_config(cls, table_name: str) -> Optional[Dict[str, Any]]:
        """获取表模板配置"""
        return cls.TABLE_TEMPLATES.get(table_name)


# 便利函数
def create_strict_config(table_name: str = None) -> PipelineConfig:
    """创建严格模式配置"""
    return ConfigManager.create_config(
        table_name=table_name,
        validation_level=ValidationLevel.STRICT,
        processing_mode=ProcessingMode.FAIL_FAST
    )


def create_lenient_config(table_name: str = None) -> PipelineConfig:
    """创建宽松模式配置"""
    return ConfigManager.create_config(
        table_name=table_name,
        validation_level=ValidationLevel.LENIENT,
        processing_mode=ProcessingMode.CONTINUE_ON_ERROR
    )


def create_fast_config(table_name: str = None) -> PipelineConfig:
    """创建快速处理配置（跳过部分验证）"""
    return ConfigManager.create_config(
        table_name=table_name,
        validation_level=ValidationLevel.LENIENT,
        processing_mode=ProcessingMode.CONTINUE_ON_ERROR,
        business_config={'enable_business_rules': False, 'enable_warnings': False}
    )