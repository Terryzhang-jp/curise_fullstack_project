"""
数据导入服务

处理验证通过的数据导入到数据库：
1. 批量数据导入
2. 事务管理
3. 冲突处理
4. 进度跟踪
5. 回滚支持
"""

from typing import Dict, List, Any, Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
import logging
from datetime import datetime
from enum import Enum

from .base_validation_service import BaseValidationService
from .upload_validation_service import UploadValidationService
from ...validators import ValidationException

logger = logging.getLogger(__name__)


class ImportMode(Enum):
    """导入模式"""
    INSERT_ONLY = "insert_only"          # 仅插入新记录
    UPDATE_ONLY = "update_only"          # 仅更新现有记录  
    UPSERT = "upsert"                    # 插入或更新
    REPLACE = "replace"                   # 替换现有记录
    SKIP_DUPLICATES = "skip_duplicates"  # 跳过重复记录


class ImportResult:
    """导入结果"""
    
    def __init__(self):
        self.success: bool = True
        self.total_records: int = 0
        self.processed_records: int = 0
        self.inserted_records: int = 0
        self.updated_records: int = 0
        self.skipped_records: int = 0
        self.failed_records: int = 0
        
        self.errors: List[Dict[str, Any]] = []
        self.warnings: List[Dict[str, Any]] = []
        
        self.processing_time: float = 0.0
        self.start_time: Optional[datetime] = None
        self.end_time: Optional[datetime] = None
        
        self.import_mode: str = ""
        self.table_name: str = ""
        self.batch_size: int = 0
        
        # 详细记录
        self.successful_records: List[Dict[str, Any]] = []
        self.failed_records: List[Dict[str, Any]] = []
    
    def add_error(self, record_index: int, error_message: str, record_data: Dict[str, Any] = None):
        """添加错误"""
        self.errors.append({
            'record_index': record_index,
            'message': error_message,
            'record_data': record_data,
            'timestamp': datetime.now().isoformat()
        })
        self.failed_records += 1
    
    def add_warning(self, record_index: int, warning_message: str, record_data: Dict[str, Any] = None):
        """添加警告"""
        self.warnings.append({
            'record_index': record_index,
            'message': warning_message,
            'record_data': record_data,
            'timestamp': datetime.now().isoformat()
        })
    
    def to_dict(self) -> Dict[str, Any]:
        """转换为字典"""
        return {
            'success': self.success,
            'statistics': {
                'total_records': self.total_records,
                'processed_records': self.processed_records,
                'inserted_records': self.inserted_records,
                'updated_records': self.updated_records,
                'skipped_records': self.skipped_records,
                'failed_records': self.failed_records
            },
            'timing': {
                'processing_time': self.processing_time,
                'start_time': self.start_time.isoformat() if self.start_time else None,
                'end_time': self.end_time.isoformat() if self.end_time else None
            },
            'errors': {
                'count': len(self.errors),
                'details': self.errors
            },
            'warnings': {
                'count': len(self.warnings),
                'details': self.warnings
            },
            'config': {
                'import_mode': self.import_mode,
                'table_name': self.table_name,
                'batch_size': self.batch_size
            }
        }


class DataImportService(BaseValidationService):
    """数据导入服务"""
    
    def __init__(self, db: Session):
        super().__init__(db)
        self.upload_validation_service = UploadValidationService(db)
        self.default_batch_size = 100
    
    def import_validated_data(self, validated_data: List[Dict[str, Any]], table_name: str,
                            import_mode: ImportMode = ImportMode.INSERT_ONLY,
                            batch_size: Optional[int] = None,
                            dry_run: bool = False) -> ImportResult:
        """
        导入验证通过的数据
        
        Args:
            validated_data: 验证通过的数据列表
            table_name: 目标表名
            import_mode: 导入模式
            batch_size: 批次大小
            dry_run: 是否为测试运行（不实际写入数据库）
            
        Returns:
            导入结果
        """
        result = ImportResult()
        result.start_time = datetime.now()
        result.table_name = table_name
        result.import_mode = import_mode.value
        result.batch_size = batch_size or self.default_batch_size
        result.total_records = len(validated_data)
        
        try:
            # 验证表名
            normalized_table = self.validate_table_name(table_name)
            
            # 分批处理
            batch_size = batch_size or self.default_batch_size
            total_batches = (len(validated_data) + batch_size - 1) // batch_size
            
            logger.info(f"Starting import: {len(validated_data)} records to {normalized_table} "
                       f"in {total_batches} batches, mode={import_mode.value}, dry_run={dry_run}")
            
            for batch_index in range(0, len(validated_data), batch_size):
                batch_data = validated_data[batch_index:batch_index + batch_size]
                
                if dry_run:
                    # 测试运行：只验证数据结构
                    self._validate_batch_structure(batch_data, normalized_table, result, batch_index)
                else:
                    # 实际导入
                    self._import_batch(batch_data, normalized_table, import_mode, result, batch_index)
                
                # 记录进度
                result.processed_records = min(batch_index + batch_size, len(validated_data))
                
                if result.failed_records > len(validated_data) * 0.1:  # 如果失败超过10%，停止
                    logger.warning(f"Too many failures ({result.failed_records}), stopping import")
                    result.success = False
                    break
            
            # 提交事务（如果不是dry run）
            if not dry_run and result.success:
                self.db.commit()
                logger.info(f"Import completed successfully: {result.inserted_records} inserted, "
                          f"{result.updated_records} updated, {result.skipped_records} skipped")
            elif not dry_run:
                self.db.rollback()
                logger.warning("Import failed, transaction rolled back")
            
        except Exception as e:
            if not dry_run:
                self.db.rollback()
            logger.error(f"Import failed with exception: {str(e)}")
            result.success = False
            result.add_error(0, f"Import process failed: {str(e)}")
        
        result.end_time = datetime.now()
        result.processing_time = (result.end_time - result.start_time).total_seconds()
        
        return result
    
    def import_from_file(self, file_content: bytes, filename: str, table_name: str,
                        import_mode: ImportMode = ImportMode.INSERT_ONLY,
                        validation_config: Optional[Dict[str, Any]] = None,
                        import_config: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        从文件导入数据（完整流程：验证 + 导入）
        
        Args:
            file_content: 文件内容
            filename: 文件名
            table_name: 目标表名
            import_mode: 导入模式
            validation_config: 验证配置
            import_config: 导入配置
            
        Returns:
            完整结果（验证 + 导入）
        """
        overall_start = datetime.now()
        
        # 第1步：验证文件
        logger.info(f"Step 1: Validating file {filename} for table {table_name}")
        validation_result = self.upload_validation_service.validate_file_upload(
            file_content, filename, table_name, validation_config
        )
        
        if not validation_result['success']:
            return {
                'success': False,
                'stage': 'validation',
                'validation_result': validation_result,
                'error': 'File validation failed'
            }
        
        # 检查是否有可导入的数据
        validated_data = validation_result.get('data', {})
        if not validated_data.get('has_data', False):
            return {
                'success': False,
                'stage': 'validation',
                'validation_result': validation_result,
                'error': 'No valid data to import'
            }
        
        # 第2步：导入数据
        logger.info(f"Step 2: Importing validated data to {table_name}")
        
        # 重新执行验证以获取完整的clean_data（不只是样本）
        logger.info("Re-validating file to get complete clean data for import")
        
        # 验证表名
        normalized_table = self.validate_table_name(table_name)
        
        # 创建上传管道来获取完整数据
        from ...validators import UploadPipeline, ConfigManager, PipelineConfig, ValidationLevel
        
        # 创建配置
        pipeline_config = ConfigManager.create_config(
            table_name=normalized_table,
            validation_level=ValidationLevel.NORMAL
        )
        if validation_config:
            # 如果有自定义配置，更新配置
            custom_pipeline_config = PipelineConfig.from_dict(validation_config)
            # 这里需要合并配置，暂时使用默认配置
            pass
        
        # 创建管道并执行完整验证
        upload_pipeline = UploadPipeline(self.db, pipeline_config.to_dict())
        complete_validation_result = upload_pipeline.validate_upload(file_content, filename, normalized_table)
        
        # 提取完整的clean_data - 添加类型安全检查
        import_data = []
        if complete_validation_result and hasattr(complete_validation_result, 'clean_data'):
            clean_data = complete_validation_result.clean_data
            if isinstance(clean_data, list):
                import_data = clean_data
            else:
                logger.error(f"clean_data type error: expected list, got {type(clean_data)}: {clean_data}")
                import_data = []
        
        logger.info(f"Extracted {len(import_data)} complete records for import")
        
        if not import_data:
            logger.error("No clean data available for import")
            return {
                'success': False,
                'stage': 'import',
                'validation_result': validation_result,
                'error': 'No clean data available for import'
            }
        
        import_result = self.import_validated_data(
            import_data, table_name, import_mode, 
            batch_size=import_config.get('batch_size') if import_config else None,
            dry_run=import_config.get('dry_run', False) if import_config else False
        )
        
        # 合并结果
        overall_time = (datetime.now() - overall_start).total_seconds()
        
        return {
            'success': import_result.success,
            'filename': filename,
            'table_name': table_name,
            'validation_result': validation_result,
            'import_result': import_result.to_dict(),
            'overall_statistics': {
                'total_processing_time': overall_time,
                'validation_time': validation_result.get('timing', {}).get('total_time', 0),
                'import_time': import_result.processing_time
            }
        }
    
    def _validate_batch_structure(self, batch_data: List[Dict[str, Any]], table_name: str,
                                result: ImportResult, batch_start_index: int):
        """验证批次数据结构（用于dry run）"""
        for i, record in enumerate(batch_data):
            record_index = batch_start_index + i
            try:
                # 解析外键
                resolved_record = self.resolve_foreign_keys(record, table_name)
                
                # 检查必需字段
                model_class = self.get_table_model_class(table_name)
                
                # 这里可以添加更多结构验证逻辑
                result.processed_records += 1
                
            except Exception as e:
                result.add_error(record_index, f"Structure validation failed: {str(e)}", record)
    
    def _import_batch(self, batch_data: List[Dict[str, Any]], table_name: str, 
                     import_mode: ImportMode, result: ImportResult, batch_start_index: int):
        """导入一个批次的数据"""
        for i, record in enumerate(batch_data):
            record_index = batch_start_index + i
            
            try:
                # 解析外键
                resolved_record = self.resolve_foreign_keys(record, table_name)
                
                # 根据导入模式处理记录
                if import_mode == ImportMode.INSERT_ONLY:
                    self._insert_record(resolved_record, table_name, result, record_index)
                elif import_mode == ImportMode.UPDATE_ONLY:
                    self._update_record(resolved_record, table_name, result, record_index)
                elif import_mode == ImportMode.UPSERT:
                    self._upsert_record(resolved_record, table_name, result, record_index)
                elif import_mode == ImportMode.SKIP_DUPLICATES:
                    self._insert_or_skip_record(resolved_record, table_name, result, record_index)
                else:
                    raise ValueError(f"Unsupported import mode: {import_mode}")
                
            except Exception as e:
                logger.error(f"Failed to process record {record_index}: {str(e)}")
                result.add_error(record_index, str(e), record)
    
    def _insert_record(self, record: Dict[str, Any], table_name: str, 
                      result: ImportResult, record_index: int):
        """插入记录"""
        try:
            created_record = self.create_record(table_name, record)
            result.inserted_records += 1
            result.successful_records.append(created_record)
        except IntegrityError as e:
            if "unique constraint" in str(e).lower() or "duplicate key" in str(e).lower():
                result.add_error(record_index, "Record already exists (duplicate key)", record)
            else:
                result.add_error(record_index, f"Database constraint violation: {str(e)}", record)
        except Exception as e:
            result.add_error(record_index, f"Insert failed: {str(e)}", record)
    
    def _update_record(self, record: Dict[str, Any], table_name: str,
                      result: ImportResult, record_index: int):
        """更新记录"""
        # 更新逻辑需要基于具体的唯一标识符
        # 这里提供一个基础实现框架
        try:
            model_class = self.get_table_model_class(table_name)
            
            # 查找现有记录（这里需要根据具体业务逻辑确定查找条件）
            existing_record = self._find_existing_record(record, table_name, model_class)
            
            if existing_record:
                # 更新字段
                for key, value in record.items():
                    if hasattr(existing_record, key) and key != 'id':
                        setattr(existing_record, key, value)
                
                # 更新时间戳
                if hasattr(existing_record, 'updated_at'):
                    existing_record.updated_at = datetime.now()
                
                result.updated_records += 1
                result.successful_records.append(self._convert_db_record_to_dict(existing_record))
            else:
                result.add_error(record_index, "Record not found for update", record)
                
        except Exception as e:
            result.add_error(record_index, f"Update failed: {str(e)}", record)
    
    def _upsert_record(self, record: Dict[str, Any], table_name: str,
                      result: ImportResult, record_index: int):
        """插入或更新记录"""
        try:
            model_class = self.get_table_model_class(table_name)
            existing_record = self._find_existing_record(record, table_name, model_class)
            
            if existing_record:
                # 更新
                self._update_record(record, table_name, result, record_index)
            else:
                # 插入
                self._insert_record(record, table_name, result, record_index)
                
        except Exception as e:
            result.add_error(record_index, f"Upsert failed: {str(e)}", record)
    
    def _insert_or_skip_record(self, record: Dict[str, Any], table_name: str,
                              result: ImportResult, record_index: int):
        """插入记录或跳过重复"""
        try:
            model_class = self.get_table_model_class(table_name)
            existing_record = self._find_existing_record(record, table_name, model_class)
            
            if existing_record:
                result.skipped_records += 1
                result.add_warning(record_index, "Record skipped (already exists)", record)
            else:
                self._insert_record(record, table_name, result, record_index)
                
        except Exception as e:
            result.add_error(record_index, f"Insert or skip failed: {str(e)}", record)
    
    def _find_existing_record(self, record: Dict[str, Any], table_name: str, model_class):
        """查找现有记录"""
        # 根据不同表的业务逻辑定义查找条件
        if table_name == 'countries':
            return self.db.query(model_class).filter(
                model_class.name == record.get('name')
            ).first()
        elif table_name == 'categories':
            return self.db.query(model_class).filter(
                model_class.name == record.get('name')
            ).first()
        elif table_name == 'ports':
            return self.db.query(model_class).filter(
                model_class.name == record.get('name'),
                model_class.country_id == record.get('country_id')
            ).first()
        elif table_name == 'suppliers':
            return self.db.query(model_class).filter(
                model_class.name == record.get('name'),
                model_class.country_id == record.get('country_id')
            ).first()
        elif table_name == 'products':
            return self.db.query(model_class).filter(
                model_class.product_name_en == record.get('product_name_en'),
                model_class.country_id == record.get('country_id'),
                model_class.port_id == record.get('port_id')
            ).first()
        else:
            return None
    
    def validate_data(self, data: List[Dict[str, Any]], table_name: str, **kwargs):
        """实现抽象方法"""
        return self.upload_validation_service.validate_data(data, table_name, **kwargs)
    
    def get_import_progress(self, import_id: str) -> Dict[str, Any]:
        """获取导入进度（如果需要异步导入）"""
        # 这里可以实现进度跟踪逻辑
        return {
            'import_id': import_id,
            'status': 'completed',
            'progress': 100,
            'message': 'Import completed successfully'
        }