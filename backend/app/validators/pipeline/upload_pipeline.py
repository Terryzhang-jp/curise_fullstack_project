"""
统一上传验证管道

整合所有验证组件的完整验证流程：
1. 文件验证和解析（FilePipeline）
2. 数据格式验证（DataPipeline）
3. 业务逻辑验证（TableValidator）
4. 数据转换和准备
5. 结果汇总和报告

这是整个验证系统的统一入口点。
"""

from typing import Dict, List, Any, Optional, Union
from sqlalchemy.orm import Session
import logging
from datetime import datetime
from pathlib import Path

from .file_pipeline import FilePipeline
from .data_pipeline import DataPipeline
from ..tables.table_validator_factory import TableValidatorFactory
from ..core.validation_result import ValidationResult, BatchValidationResult, DataValidationResult
from ..core.exceptions import ValidationException

logger = logging.getLogger(__name__)


class UploadValidationResult:
    """上传验证结果"""
    
    def __init__(self):
        self.is_valid: bool = True
        self.filename: str = ""
        self.table_name: str = ""
        self.total_rows: int = 0
        self.processed_rows: int = 0
        self.valid_rows: int = 0
        self.error_rows: int = 0
        self.warning_rows: int = 0
        
        # 各阶段结果
        self.file_result: Optional[ValidationResult] = None
        self.data_result: Optional[BatchValidationResult] = None
        self.business_result: Optional[BatchValidationResult] = None
        
        # 处理后的数据
        self.clean_data: List[Dict[str, Any]] = []
        self.validated_data: List[Dict[str, Any]] = []
        
        # 统计信息
        self.processing_time: float = 0.0
        self.stage_times: Dict[str, float] = {}
        self.errors_summary: Dict[str, int] = {}
        self.warnings_summary: Dict[str, int] = {}
        
        # 详细信息
        self.detailed_errors: List[Dict[str, Any]] = []
        self.detailed_warnings: List[Dict[str, Any]] = []
    
    def add_error(self, stage: str, row_number: Optional[int], field: str, message: str, **kwargs):
        """添加错误信息"""
        self.is_valid = False
        error_info = {
            'stage': stage,
            'row_number': row_number,
            'field': field,
            'message': message,
            'timestamp': datetime.now().isoformat(),
            **kwargs
        }
        self.detailed_errors.append(error_info)
        
        # 更新错误统计
        error_key = f"{stage}_{kwargs.get('error_code', 'UNKNOWN')}"
        self.errors_summary[error_key] = self.errors_summary.get(error_key, 0) + 1
    
    def add_warning(self, stage: str, row_number: Optional[int], field: str, message: str, **kwargs):
        """添加警告信息"""
        warning_info = {
            'stage': stage,
            'row_number': row_number,
            'field': field,
            'message': message,
            'timestamp': datetime.now().isoformat(),
            **kwargs
        }
        self.detailed_warnings.append(warning_info)
        
        # 更新警告统计
        warning_key = f"{stage}_{kwargs.get('warning_code', 'UNKNOWN')}"
        self.warnings_summary[warning_key] = self.warnings_summary.get(warning_key, 0) + 1
    
    def get_summary(self) -> Dict[str, Any]:
        """获取验证摘要"""
        return {
            'filename': self.filename,
            'table_name': self.table_name,
            'is_valid': self.is_valid,
            'total_rows': self.total_rows,
            'processed_rows': self.processed_rows,
            'valid_rows': self.valid_rows,
            'error_rows': self.error_rows,
            'warning_rows': self.warning_rows,
            'processing_time': self.processing_time,
            'stage_times': self.stage_times,
            'errors_count': len(self.detailed_errors),
            'warnings_count': len(self.detailed_warnings),
            'errors_summary': self.errors_summary,
            'warnings_summary': self.warnings_summary
        }


class UploadPipeline:
    """统一上传验证管道"""
    
    def __init__(self, db: Session, config: Optional[Dict[str, Any]] = None):
        """
        初始化上传管道
        
        Args:
            db: 数据库会话
            config: 管道配置
        """
        self.db = db
        self.config = config or {}
        
        # 初始化子组件
        self._init_components()
        
        # 管道配置
        self.strict_mode = self.config.get('strict_mode', False)  # 严格模式：警告也视为错误
        self.stop_on_error = self.config.get('stop_on_error', False)  # 遇到错误时停止处理
        self.max_errors = self.config.get('max_errors', 100)  # 最大错误数量
        self.enable_data_cleaning = self.config.get('enable_data_cleaning', True)  # 启用数据清理
        self.skip_business_validation = self.config.get('skip_business_validation', False)  # 跳过业务验证
    
    def _init_components(self):
        """初始化验证组件"""
        # 文件管道配置
        file_config = self.config.get('file_pipeline', {})
        self.file_pipeline = FilePipeline(file_config)
        
        # 数据管道配置
        data_config = self.config.get('data_pipeline', {})
        self.data_pipeline = DataPipeline(data_config)
        
        logger.info("Upload pipeline components initialized")
    
    def validate_upload(self, file_content: bytes, filename: str, table_name: str,
                       upload_config: Optional[Dict[str, Any]] = None) -> UploadValidationResult:
        """
        验证上传文件的完整流程
        
        Args:
            file_content: 文件二进制内容
            filename: 文件名
            table_name: 目标表名
            upload_config: 上传特定配置
            
        Returns:
            UploadValidationResult: 完整验证结果
        """
        start_time = datetime.now()
        result = UploadValidationResult()
        result.filename = filename
        result.table_name = table_name
        
        logger.info(f"Starting upload validation: {filename} -> {table_name}")
        
        try:
            # 阶段1：文件验证和解析
            stage_start = datetime.now()
            result.file_result = self._validate_file(file_content, filename, table_name)
            result.stage_times['file_validation'] = (datetime.now() - stage_start).total_seconds()
            
            if not result.file_result.is_valid:
                self._extract_errors_from_result(result, result.file_result, 'file', None)
                return self._finalize_result(result, start_time)
            
            # 获取解析的数据
            parsed_data = result.file_result.parsed_data or []
            result.total_rows = len(parsed_data)
            
            if not parsed_data:
                result.add_error('file', None, 'data', '文件中没有可解析的数据')
                return self._finalize_result(result, start_time)
            
            # 🎯 关键修复：统一列映射
            mapped_data = self._apply_global_column_mapping(parsed_data, table_name)
            logger.info(f"统一列映射完成: {len(parsed_data)} -> {len(mapped_data)} 行，表: {table_name}")
            logger.debug(f"映射前示例: {parsed_data[:1] if parsed_data else []}")
            logger.debug(f"映射后示例: {mapped_data[:1] if mapped_data else []}")
            
            # 后续所有处理都使用映射后的数据
            parsed_data = mapped_data
            
            # 阶段2：数据格式验证
            stage_start = datetime.now()
            result.data_result = self._validate_data_format(parsed_data, table_name)
            result.stage_times['data_validation'] = (datetime.now() - stage_start).total_seconds()
            
            self._extract_errors_from_batch_result(result, result.data_result, 'data')
            
            # 获取通过格式验证的数据
            valid_data = self._extract_valid_data(result.data_result, parsed_data)
            result.clean_data = valid_data
            
            # 如果没有有效数据，停止处理
            if not valid_data:
                # 只有在没有具体错误信息时才添加通用错误信息
                if not result.detailed_errors:
                    result.add_error('data', None, 'validation', f'所有 {result.total_rows} 行数据均未通过格式验证，请检查数据格式是否正确')
                return self._finalize_result(result, start_time)
            
            # 阶段3：业务逻辑验证（如果未跳过）
            if not self.skip_business_validation:
                stage_start = datetime.now()
                result.business_result = self._validate_business_logic(valid_data, table_name)
                result.stage_times['business_validation'] = (datetime.now() - stage_start).total_seconds()
                
                self._extract_errors_from_batch_result(result, result.business_result, 'business')
                
                # 获取最终验证通过的数据
                result.validated_data = self._extract_valid_data(result.business_result, valid_data)
            else:
                result.validated_data = valid_data
                logger.info("Business validation skipped per configuration")
            
            # 阶段4：数据处理统计
            self._calculate_statistics(result)
            
            # 检查是否通过验证
            if self.strict_mode and (result.warning_rows > 0 or result.error_rows > 0):
                result.is_valid = False
            elif result.error_rows > 0:
                result.is_valid = False
            
            logger.info(f"Upload validation completed: {filename}, valid={result.is_valid}, "
                       f"processed={result.processed_rows}/{result.total_rows}")
            
        except Exception as e:
            logger.error(f"Upload validation failed with exception: {str(e)}")
            result.add_error('pipeline', None, 'system', f'管道处理异常: {str(e)}', error_code='PIPELINE_EXCEPTION')
            result.is_valid = False
        
        return self._finalize_result(result, start_time)
    
    def _apply_global_column_mapping(self, data: List[Dict[str, Any]], table_name: str) -> List[Dict[str, Any]]:
        """
        全局列映射：统一处理所有表类型的列映射
        确保所有后续处理都使用标准字段名
        """
        # 映射表：Excel列名 -> 标准字段名
        mapping_tables = {
            'categories': {
                '分类名称*': 'name',
                '分类名称': 'name',
                '名称': 'name',
                '分类代码': 'code',
                '代码': 'code',
                '描述': 'description',
                '说明': 'description',
                '状态': 'status',
                '启用': 'status',
                '是否启用': 'status'
            },
            'products': {
                '产品编码': 'code',
                '产品名称(英文)*': 'product_name_en',
                '产品名称（英文）*': 'product_name_en',
                '产品名称(日文)': 'product_name_jp',
                '产品名称（日文）': 'product_name_jp',
                '国家*': 'country_name',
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
            },
            'suppliers': {
                '供应商名称*': 'name',
                '供应商名称': 'name',
                '国家': 'country_name',
                '联系人': 'contact',
                '邮箱': 'email',
                '电话': 'phone',
                '状态': 'status'
            },
            'countries': {
                '国家名称*': 'name',
                '国家名称': 'name',
                '国家代码': 'code',
                '大陆': 'continent',
                '状态': 'status'
            }
        }
        
        # 获取映射规则
        mapping = mapping_tables.get(table_name, {})
        if not mapping:
            logger.warning(f"未找到表 {table_name} 的列映射配置，使用原始数据")
            return data
        
        # 应用映射
        mapped_data = []
        for row in data:
            mapped_row = {}
            
            # 直接映射
            for excel_col, standard_field in mapping.items():
                if excel_col in row:
                    mapped_row[standard_field] = row[excel_col]
                    logger.debug(f"映射: '{excel_col}' -> '{standard_field}' = {row[excel_col]}")
            
            # 保留未映射的列（保持原样）
            for col, value in row.items():
                if col not in mapping:
                    mapped_row[col] = value
            
            mapped_data.append(mapped_row)
        
        return mapped_data
    
    def _validate_file(self, file_content: bytes, filename: str, table_name: str) -> ValidationResult:
        """文件验证阶段"""
        logger.debug(f"Starting file validation for: {filename}")
        return self.file_pipeline.validate(file_content, filename, table_name)
    
    def _validate_data_format(self, data: List[Dict[str, Any]], table_name: str) -> BatchValidationResult:
        """数据格式验证阶段"""
        logger.debug(f"Starting data format validation for {len(data)} rows")
        
        # 使用数据管道的 validate 方法
        data_result = self.data_pipeline.validate(data, table_name)
        
        # 将 DataValidationResult 转换为 BatchValidationResult
        batch_result = BatchValidationResult(
            is_valid=data_result.is_valid,
            total_rows=len(data)
        )
        
        # 复制错误和警告
        for error in data_result.errors:
            batch_result.add_error(
                row_number=error.row_number,
                field=error.field,
                message=error.message,
                error_code=error.error_code,
                suggestion=error.suggestion,
                value=error.value
            )
            
        for warning in data_result.warnings:
            batch_result.add_warning(
                row_number=warning.row_number,
                field=warning.field,
                message=warning.message,
                suggestion=warning.suggestion,
                value=warning.value
            )
        
        # 设置处理后的数据
        if hasattr(data_result, 'clean_data') and data_result.clean_data:
            batch_result.valid_rows = len(data_result.clean_data)
        
        return batch_result
    
    def _validate_business_logic(self, data: List[Dict[str, Any]], table_name: str) -> Optional[BatchValidationResult]:
        """业务逻辑验证阶段"""
        logger.debug(f"Starting business logic validation for {len(data)} rows")
        
        # 创建表验证器
        validator = TableValidatorFactory.create_validator(table_name, self.db)
        if not validator:
            logger.warning(f"No business validator available for table: {table_name}")
            return None
        
        # 执行业务验证
        return validator.validate_batch(data)
    
    def _extract_errors_from_result(self, upload_result: UploadValidationResult, 
                                  validation_result: ValidationResult, stage: str, row_number: Optional[int]):
        """从单个验证结果提取错误和警告"""
        for error in validation_result.errors:
            upload_result.add_error(
                stage=stage,
                row_number=row_number,
                field=error.field,
                message=error.message,
                error_code=error.error_code,
                value=error.value,
                suggestion=error.suggestion
            )
        
        for warning in validation_result.warnings:
            upload_result.add_warning(
                stage=stage,
                row_number=row_number,
                field=warning.field,
                message=warning.message,
                warning_code=getattr(warning, 'warning_code', 'UNKNOWN'),
                value=warning.value,
                suggestion=warning.suggestion
            )
    
    def _extract_errors_from_batch_result(self, upload_result: UploadValidationResult, 
                                        batch_result: BatchValidationResult, stage: str):
        """从批量验证结果提取错误和警告"""
        if not batch_result:
            return
        
        # 直接从batch_result的errors和warnings中提取，而不是依赖results字段
        for error in batch_result.errors:
            upload_result.add_error(
                stage=stage,
                row_number=error.row_number,
                field=error.field,
                message=error.message,
                error_code=error.error_code,
                value=error.value,
                suggestion=error.suggestion
            )
        
        for warning in batch_result.warnings:
            upload_result.add_warning(
                stage=stage,
                row_number=warning.row_number,
                field=warning.field,
                message=warning.message,
                warning_code=getattr(warning, 'warning_code', 'UNKNOWN'),
                value=warning.value,
                suggestion=warning.suggestion
            )
    
    def _extract_valid_data(self, batch_result: BatchValidationResult, 
                          original_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """提取通过验证的数据"""
        if not batch_result:
            return original_data
        
        # 如果batch_result有results字段，使用原来的逻辑
        if batch_result.results:
            valid_data = []
            for i, result_item in enumerate(batch_result.results):
                if result_item['result'].is_valid:
                    # 如果启用数据清理，使用清理后的数据
                    if self.enable_data_cleaning and 'cleaned_data' in result_item:
                        valid_data.append(result_item['cleaned_data'])
                    else:
                        valid_data.append(original_data[i])
            return valid_data
        
        # 如果没有results字段，根据错误行号来确定有效数据
        # 获取所有有错误的行号
        error_row_numbers = set()
        for error in batch_result.errors:
            if error.row_number is not None:
                error_row_numbers.add(error.row_number)
        
        # 返回没有错误的行（行号从1开始）
        valid_data = []
        for i, row_data in enumerate(original_data):
            row_number = i + 1
            if row_number not in error_row_numbers:
                valid_data.append(row_data)
        
        return valid_data
    
    def _calculate_statistics(self, result: UploadValidationResult):
        """计算统计信息"""
        result.processed_rows = result.total_rows
        result.error_rows = len([e for e in result.detailed_errors if e.get('row_number') is not None])
        result.warning_rows = len([w for w in result.detailed_warnings if w.get('row_number') is not None])
        result.valid_rows = result.total_rows - result.error_rows
        
        # 确保统计数据一致性
        if result.valid_rows < 0:
            result.valid_rows = 0
    
    def _finalize_result(self, result: UploadValidationResult, start_time: datetime) -> UploadValidationResult:
        """完成结果处理"""
        end_time = datetime.now()
        result.processing_time = (end_time - start_time).total_seconds()
        
        logger.info(f"Upload validation finalized: errors={len(result.detailed_errors)}, "
                   f"warnings={len(result.detailed_warnings)}, time={result.processing_time:.2f}s")
        
        return result
    
    def get_pipeline_info(self) -> Dict[str, Any]:
        """获取管道信息"""
        return {
            'pipeline_type': 'UploadPipeline',
            'config': self.config,
            'strict_mode': self.strict_mode,
            'stop_on_error': self.stop_on_error,
            'max_errors': self.max_errors,
            'enable_data_cleaning': self.enable_data_cleaning,
            'skip_business_validation': self.skip_business_validation,
            'components': {
                'file_pipeline': self.file_pipeline.__class__.__name__,
                'data_pipeline': self.data_pipeline.__class__.__name__,
                'supported_tables': TableValidatorFactory.get_supported_tables()
            }
        }
    
    def update_config(self, new_config: Dict[str, Any]):
        """更新管道配置"""
        self.config.update(new_config)
        
        # 更新管道级别的配置
        self.strict_mode = self.config.get('strict_mode', False)
        self.stop_on_error = self.config.get('stop_on_error', False)
        self.max_errors = self.config.get('max_errors', 100)
        self.enable_data_cleaning = self.config.get('enable_data_cleaning', True)
        self.skip_business_validation = self.config.get('skip_business_validation', False)
        
        # 更新子组件配置
        if 'file_pipeline' in new_config:
            self.file_pipeline.update_config(new_config['file_pipeline'])
        
        if 'data_pipeline' in new_config:
            self.data_pipeline.update_config(new_config['data_pipeline'])
        
        logger.info("Upload pipeline configuration updated")
    
    @classmethod
    def create_for_table(cls, table_name: str, db: Session, config: Optional[Dict[str, Any]] = None):
        """为特定表创建优化的上传管道"""
        # 根据表名优化配置
        table_configs = {
            'countries': {
                'strict_mode': True,  # 国家数据要求严格
                'max_errors': 10,
                'file_pipeline': {
                    'required_columns': ['name', 'code']
                }
            },
            'categories': {
                'strict_mode': False,
                'max_errors': 20,
            },
            'products': {
                'strict_mode': False,
                'max_errors': 100,
                'stop_on_error': False,
                'file_pipeline': {
                    'required_columns': ['product_name_en', 'country_name', 'category_name']
                }
            }
        }
        
        base_config = table_configs.get(table_name, {})
        if config:
            base_config.update(config)
        
        return cls(db, base_config)


# 便利函数
def validate_file_upload(file_content: bytes, filename: str, table_name: str, 
                        db: Session, config: Optional[Dict[str, Any]] = None) -> UploadValidationResult:
    """
    便利函数：验证文件上传
    
    Args:
        file_content: 文件二进制内容
        filename: 文件名
        table_name: 目标表名
        db: 数据库会话
        config: 上传配置
        
    Returns:
        完整验证结果
    """
    pipeline = UploadPipeline(db, config)
    return pipeline.validate_upload(file_content, filename, table_name)