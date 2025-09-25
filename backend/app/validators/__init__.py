"""
数据验证系统

这是一个完整的数据验证框架，用于验证各种数据上传场景。

主要组件：
- core: 核心验证组件（基类、规则、结果、异常）
- pipeline: 验证管道（文件处理、数据处理）
- tables: 表验证器（具体表的业务验证）

使用示例：
```python
from app.validators import FilePipeline, DataPipeline, TableValidatorFactory

# 文件验证
file_pipeline = FilePipeline()
file_result = file_pipeline.validate(file_content, filename)

# 数据验证
data_pipeline = DataPipeline()
data_result = data_pipeline.validate(parsed_data, 'products')

# 表验证
validator = TableValidatorFactory.create_validator('products', db)
validation_result = validator.validate_batch(product_data_list)
```
"""

# 核心组件
from .core.validation_result import ValidationResult, ValidationError, ValidationWarning, BatchValidationResult
from .core.exceptions import (
    ValidationException, FileValidationError, RequiredFieldError,
    FieldFormatError, FieldLengthError, ForeignKeyError, UniqueConstraintError,
    BusinessRuleError, ValidationConfigError
)
from .core.validation_rules import ValidationRules, EMAIL_VALIDATOR, PHONE_VALIDATOR
from .core.base_validator import BaseValidator

# 处理管道
from .pipeline.file_pipeline import FilePipeline
from .pipeline.data_pipeline import DataPipeline
from .pipeline.upload_pipeline import UploadPipeline, UploadValidationResult, validate_file_upload
from .pipeline.pipeline_config import (
    ConfigManager, PipelineConfig, ValidationLevel, ProcessingMode,
    create_strict_config, create_lenient_config, create_fast_config
)

# 表验证器
from .tables.table_validator_factory import (
    TableValidatorFactory, create_validator_for_table, 
    validate_data_for_table, is_table_supported
)
from .tables.country_validator import CountryValidator
from .tables.category_validator import CategoryValidator
from .tables.port_validator import PortValidator
from .tables.supplier_validator import SupplierValidator
from .tables.product_validator import ProductValidator

__all__ = [
    # 核心组件
    'ValidationResult',
    'ValidationError', 
    'ValidationWarning',
    'BatchValidationResult',
    'ValidationException',
    'FileValidationError',
    'RequiredFieldError',
    'FieldFormatError',
    'FieldLengthError', 
    'ForeignKeyError',
    'UniqueConstraintError',
    'BusinessRuleError',
    'ValidationConfigError',
    'ValidationRules',
    'EMAIL_VALIDATOR',
    'PHONE_VALIDATOR',
    'BaseValidator',
    
    # 处理管道
    'FilePipeline',
    'DataPipeline',
    'UploadPipeline',
    'UploadValidationResult',
    'validate_file_upload',
    'ConfigManager',
    'PipelineConfig',
    'ValidationLevel',
    'ProcessingMode',
    'create_strict_config',
    'create_lenient_config',
    'create_fast_config',
    
    # 表验证器
    'TableValidatorFactory',
    'create_validator_for_table',
    'validate_data_for_table', 
    'is_table_supported',
    'CountryValidator',
    'CategoryValidator',
    'PortValidator',
    'SupplierValidator',
    'ProductValidator',
]