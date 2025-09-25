"""
上传验证服务

专门处理文件上传和验证的服务：
1. 文件上传处理
2. 完整验证流程管理
3. 验证结果转换
4. 错误报告生成
5. 进度跟踪
"""

from typing import Dict, List, Any, Optional, Union, BinaryIO
from sqlalchemy.orm import Session
import logging
from datetime import datetime
from io import BytesIO

from .base_validation_service import BaseValidationService
from ...validators import (
    UploadPipeline, UploadValidationResult, ConfigManager, PipelineConfig,
    ValidationLevel, ProcessingMode, ValidationResult, BatchValidationResult
)

logger = logging.getLogger(__name__)


class UploadValidationService(BaseValidationService):
    """上传验证服务"""
    
    def __init__(self, db: Session):
        super().__init__(db)
        self.upload_pipeline = None
        self.current_config = None
    
    def validate_file_upload(self, file_content: bytes, filename: str, table_name: str,
                           custom_config: Optional[Dict[str, Any]] = None,
                           validation_level: Optional[ValidationLevel] = None) -> Dict[str, Any]:
        """
        验证文件上传
        
        Args:
            file_content: 文件二进制内容
            filename: 文件名
            table_name: 目标表名
            custom_config: 自定义配置
            validation_level: 验证级别
            
        Returns:
            格式化的验证结果
        """
        start_time = datetime.now()
        
        try:
            # 验证表名
            normalized_table = self.validate_table_name(table_name)
            
            # 创建配置
            config = self._create_upload_config(normalized_table, custom_config, validation_level)
            
            # 创建管道
            self.upload_pipeline = UploadPipeline(self.db, config.to_dict())
            self.current_config = config
            
            # 执行验证
            validation_result = self.upload_pipeline.validate_upload(
                file_content, filename, normalized_table
            )
            
            # 转换结果格式
            formatted_result = self._format_validation_result(validation_result)
            
            # 记录操作
            processing_time = (datetime.now() - start_time).total_seconds()
            self.log_operation(
                operation_type='file_upload_validation',
                table_name=normalized_table,
                record_count=validation_result.total_rows,
                processing_time=processing_time,
                errors=validation_result.error_rows,
                warnings=validation_result.warning_rows
            )
            
            return formatted_result
            
        except Exception as e:
            logger.error(f"File upload validation failed: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'filename': filename,
                'table_name': table_name,
                'timestamp': datetime.now().isoformat()
            }
    
    def validate_data(self, data: Union[List[Dict[str, Any]], Dict[str, Any]], 
                     table_name: str, **kwargs) -> Union[ValidationResult, BatchValidationResult]:
        """
        验证数据（实现抽象方法）
        
        Args:
            data: 要验证的数据
            table_name: 目标表名
            **kwargs: 其他参数
            
        Returns:
            验证结果
        """
        # 将数据转换为列表格式
        if isinstance(data, dict):
            data_list = [data]
        else:
            data_list = data
        
        # 创建配置
        config = self._create_upload_config(table_name, kwargs.get('config'))
        
        # 创建管道并验证
        pipeline = UploadPipeline(self.db, config.to_dict())
        
        # 由于这里只有数据没有文件，我们需要模拟文件验证结果
        # 创建一个模拟的文件验证结果
        from ...validators.core.validation_result import FileValidationResult
        mock_file_result = FileValidationResult(is_valid=True, filename="data_validation")
        mock_file_result.parsed_data = data_list
        
        # 直接调用数据验证和业务验证
        data_result = pipeline._validate_data_format(data_list, table_name)
        business_result = pipeline._validate_business_logic(data_list, table_name)
        
        # 如果只有一条数据，返回单个结果
        if isinstance(data, dict):
            if data_result and data_result.results:
                return data_result.results[0]['result']
            return ValidationResult(is_valid=True)
        
        return business_result or data_result
    
    def get_validation_preview(self, file_content: bytes, filename: str, table_name: str,
                             max_rows: int = 10) -> Dict[str, Any]:
        """
        获取验证预览（仅验证前几行）
        
        Args:
            file_content: 文件二进制内容
            filename: 文件名
            table_name: 目标表名
            max_rows: 最大预览行数
            
        Returns:
            预览结果
        """
        try:
            # 创建快速配置
            config = ConfigManager.get_config_for_table(table_name, {
                'file_config': {'max_rows': max_rows},
                'skip_business_validation': True,  # 预览跳过业务验证
                'max_total_errors': 50
            })
            
            # 创建管道
            pipeline = UploadPipeline(self.db, config.to_dict())
            
            # 执行验证
            result = pipeline.validate_upload(file_content, filename, table_name)
            
            # Debug logging to help track validation results
            logger.info(f"Validation preview result: valid={result.is_valid}, "
                       f"total_rows={result.total_rows}, "
                       f"errors={len(result.detailed_errors)}, "
                       f"warnings={len(result.detailed_warnings)}")
            logger.info(f"Clean data sample: {result.clean_data[:1] if result.clean_data else []}")
            logger.info(f"File columns: {result.file_result.columns if result.file_result else []}")
            
            # 格式化错误详情以便前端显示
            error_details = []
            
            # 添加详细错误信息
            for error in result.detailed_errors[:50]:  # 限制显示前50个错误
                error_details.append({
                    'row': error.get('row', 0),
                    'field': error.get('field', 'unknown'),
                    'message': error.get('message', str(error)),
                    'severity': 'error',
                    'value': error.get('value')
                })
            
            # 添加警告信息
            for warning in result.detailed_warnings[:50]:  # 限制显示前50个警告
                error_details.append({
                    'row': warning.get('row', 0),
                    'field': warning.get('field', 'unknown'),
                    'message': warning.get('message', str(warning)),
                    'severity': 'warning',
                    'value': warning.get('value')
                })

            return {
                'success': True,
                'filename': filename,
                'table_name': table_name,
                'total_rows': result.total_rows,
                'preview_rows': min(result.total_rows, max_rows),
                'columns': result.file_result.columns if result.file_result else [],
                'sample_data': result.clean_data[:max_rows],  # 显示指定行数的样本
                'errors': len(result.detailed_errors),
                'warnings': len(result.detailed_warnings),
                'is_valid': result.is_valid,
                'processing_time': result.processing_time,
                'error_details': error_details  # 添加详细错误信息
            }
            
        except Exception as e:
            logger.error(f"Validation preview failed: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'filename': filename,
                'table_name': table_name
            }
    
    def get_column_mapping_suggestions(self, file_content: bytes, filename: str, 
                                     table_name: str) -> Dict[str, Any]:
        """
        获取列映射建议
        
        Args:
            file_content: 文件二进制内容
            filename: 文件名
            table_name: 目标表名
            
        Returns:
            列映射建议
        """
        try:
            from ...validators.pipeline.file_pipeline import FilePipeline
            
            # 只进行文件解析，不做完整验证
            file_pipeline = FilePipeline()
            file_result = file_pipeline.validate(file_content, filename)
            
            if not file_result.is_valid:
                return {
                    'success': False,
                    'error': '文件解析失败',
                    'details': [error.message for error in file_result.errors]
                }
            
            # 获取文件中的列
            file_columns = file_result.columns or []
            
            # 获取表配置中的列映射
            config = ConfigManager.get_config_for_table(table_name)
            predefined_mapping = config.file_config.column_mapping
            
            # 中英文字段映射表
            chinese_field_mapping = self._get_chinese_field_mapping(table_name)
            
            # 标准化列名的辅助函数（与前端保持一致）
            def normalize_column_name(column_name: str) -> str:
                return column_name.strip().replace('*', '').replace('(', '').replace(')', '').replace('（', '').replace('）', '').replace(' ', '').lower()

            # 生成映射建议
            suggestions = {}
            for file_col in file_columns:
                # 1. 检查中文字段映射（最高优先级）
                if file_col in chinese_field_mapping:
                    suggestions[file_col] = {
                        'suggested_field': chinese_field_mapping[file_col],
                        'confidence': 'high',
                        'reason': 'chinese_field_mapping'
                    }
                # 2. 标准化后的中文字段映射检查
                else:
                    normalized_file_col = normalize_column_name(file_col)
                    matched = False
                    
                    for chinese_col, field in chinese_field_mapping.items():
                        if normalize_column_name(chinese_col) == normalized_file_col:
                            suggestions[file_col] = {
                                'suggested_field': field,
                                'confidence': 'high',
                                'reason': 'normalized_chinese_mapping'
                            }
                            matched = True
                            break
                    
                    if not matched:
                        # 3. 检查预定义映射
                        if file_col in predefined_mapping:
                            suggestions[file_col] = {
                                'suggested_field': predefined_mapping[file_col],
                                'confidence': 'high',
                                'reason': 'predefined_mapping'
                            }
                        # 4. 精确匹配（英文字段名）
                        elif self._is_exact_field_match(file_col, table_name):
                            suggestions[file_col] = {
                                'suggested_field': file_col,
                                'confidence': 'high',
                                'reason': 'exact_match'
                            }
                        # 5. 模糊匹配
                        else:
                            suggestion = self._fuzzy_match_column(file_col, table_name)
                            if suggestion:
                                suggestions[file_col] = suggestion
                            else:
                                suggestions[file_col] = {
                                    'suggested_field': None,
                                    'confidence': 'none',
                                    'reason': 'no_match'
                                }
            
            return {
                'success': True,
                'filename': filename,
                'table_name': table_name,
                'file_columns': file_columns,
                'suggestions': suggestions,
                'required_columns': config.file_config.required_columns
            }
            
        except Exception as e:
            logger.error(f"Column mapping suggestions failed: {str(e)}")
            return {
                'success': False,
                'error': str(e)
            }
    
    def _create_upload_config(self, table_name: str, custom_config: Optional[Dict[str, Any]] = None,
                            validation_level: Optional[ValidationLevel] = None) -> PipelineConfig:
        """创建上传配置"""
        base_custom_config = custom_config or {}
        
        # 应用验证级别
        if validation_level:
            base_custom_config['validation_level'] = validation_level.value
        
        return ConfigManager.get_config_for_table(table_name, base_custom_config)
    
    def _format_validation_result(self, result: UploadValidationResult) -> Dict[str, Any]:
        """格式化验证结果"""
        return {
            'success': result.is_valid,
            'filename': result.filename,
            'table_name': result.table_name,
            'summary': result.get_summary(),
            'statistics': {
                'total_rows': result.total_rows,
                'processed_rows': result.processed_rows,
                'valid_rows': result.valid_rows,
                'error_rows': result.error_rows,
                'warning_rows': result.warning_rows
            },
            'timing': {
                'total_time': result.processing_time,
                'stage_times': result.stage_times
            },
            'errors': {
                'count': len(result.detailed_errors),
                'summary': result.errors_summary,
                'details': result.detailed_errors[:20]  # 最多返回20个详细错误
            },
            'warnings': {
                'count': len(result.detailed_warnings),
                'summary': result.warnings_summary,
                'details': result.detailed_warnings[:20]  # 最多返回20个详细警告
            },
            'data': {
                'clean_data_count': len(result.clean_data),
                'validated_data_count': len(result.validated_data),
                'has_data': len(result.validated_data) > 0
            },
            'stages': {
                'file_validation': {
                    'completed': result.file_result is not None,
                    'valid': result.file_result.is_valid if result.file_result else False,
                    'errors': len(result.file_result.errors) if result.file_result else 0
                },
                'data_validation': {
                    'completed': result.data_result is not None,
                    'valid': result.data_result.is_valid if result.data_result else False,
                    'errors': result.data_result.get_error_count() if result.data_result else 0
                },
                'business_validation': {
                    'completed': result.business_result is not None,
                    'valid': result.business_result.is_valid if result.business_result else False,
                    'errors': result.business_result.get_error_count() if result.business_result else 0
                }
            },
            'config': {
                'validation_level': self.current_config.validation_level.value if self.current_config else 'unknown',
                'processing_mode': self.current_config.processing_mode.value if self.current_config else 'unknown'
            },
            'timestamp': datetime.now().isoformat()
        }
    
    def _fuzzy_match_column(self, file_column: str, table_name: str) -> Optional[Dict[str, Any]]:
        """模糊匹配列名"""
        # 常见字段的模糊匹配规则
        field_patterns = {
            'name': ['名称', '姓名', 'name', '名字'],
            'code': ['代码', '编码', 'code', '编号'],
            'country_name': ['国家', 'country', '国别'],
            'category_name': ['分类', '类别', 'category', '品类'],
            'supplier_name': ['供应商', 'supplier', '厂商'],
            'port_name': ['港口', 'port', '港'],
            'product_name_en': ['产品名称', '产品', 'product', '品名'],
            'price': ['价格', 'price', '单价', '成本'],
            'unit': ['单位', 'unit', '计量单位'],
            'email': ['邮箱', 'email', '电子邮件'],
            'phone': ['电话', 'phone', '联系电话', '手机'],
            'contact': ['联系人', 'contact', '联系方式']
        }
        
        file_col_lower = file_column.lower().strip()
        
        for field_name, patterns in field_patterns.items():
            for pattern in patterns:
                if pattern.lower() in file_col_lower or file_col_lower in pattern.lower():
                    confidence = 'high' if pattern.lower() == file_col_lower else 'medium'
                    return {
                        'suggested_field': field_name,
                        'confidence': confidence,
                        'reason': f'fuzzy_match_with_{pattern}'
                    }
        
        return None
    
    def get_upload_progress(self, upload_id: str) -> Dict[str, Any]:
        """获取上传进度（如果需要异步处理）"""
        # 这里可以实现进度跟踪逻辑
        # 目前返回模拟数据
        return {
            'upload_id': upload_id,
            'status': 'completed',  # processing, completed, failed
            'progress': 100,
            'message': 'Upload validation completed'
        }
    
    def _get_chinese_field_mapping(self, table_name: str) -> Dict[str, str]:
        """获取中文字段映射表"""
        mappings = {
            'categories': {
                '名称': 'name',
                '分类名称': 'name',
                '分类名称*': 'name',  # 添加带星号的版本
                '商品名称': 'name',
                '代码': 'code',
                '分类代码': 'code',
                '编码': 'code',
                '描述': 'description',
                '说明': 'description',
                '状态': 'status',
                '启用': 'status',
                '是否启用': 'status'
            },
            'products': {
                # 从官方模板匹配（与validation_api.py的template_configs保持一致）
                '产品编码': 'code',
                '产品名称(英文)*': 'product_name_en',
                '产品名称（英文）*': 'product_name_en',
                '产品名称(英文)': 'product_name_en',
                '产品名称（英文）': 'product_name_en',
                '产品名称(日文)': 'product_name_jp',
                '产品名称（日文）': 'product_name_jp',
                '国家*': 'country_name',
                '国家': 'country_name',
                '分类*': 'category_name',
                '分类': 'category_name',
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
                '失效日期': 'effective_to',
                # 常见变体
                '产品名称': 'product_name_en',
                '商品名称': 'product_name_en',
                '英文名称': 'product_name_en',
                '日文名称': 'product_name_jp',
                '产品代码': 'code',
                '商品代码': 'code',
                '代码': 'code',
                '国家': 'country_name',
                '原产国': 'country_of_origin',
                '分类': 'category_name',
                '类别': 'category_name',
                '供应商': 'supplier_name',
                '港口': 'port_name',
                '价格': 'price',
                '单价': 'price',
                '单位': 'unit',
                '规格': 'unit_size',
                '包装规格': 'pack_size',
                '品牌': 'brand',
                '货币': 'currency',
                '生效日期': 'effective_from',
                '失效日期': 'effective_to',
                '状态': 'status',
                '启用': 'status'
            },
            'suppliers': {
                '名称': 'name',
                '供应商名称': 'name',
                '公司名称': 'name',
                '国家': 'country_name',
                '联系人': 'contact',
                '邮箱': 'email',
                '电子邮件': 'email',
                '电话': 'phone',
                '联系电话': 'phone',
                '状态': 'status',
                '启用': 'status'
            },
            'countries': {
                '名称': 'name',
                '国家名称': 'name',
                '代码': 'code',
                '国家代码': 'code',
                '状态': 'status',
                '启用': 'status'
            },
            'ports': {
                '名称': 'name',
                '港口名称': 'name',
                '代码': 'code',
                '港口代码': 'code',
                '国家': 'country_name',
                '状态': 'status',
                '启用': 'status'
            },
            'companies': {
                '名称': 'name',
                '公司名称': 'name',
                '代码': 'code',
                '公司代码': 'code',
                '状态': 'status',
                '启用': 'status'
            },
            'ships': {
                '名称': 'name',
                '船名': 'name',
                '代码': 'code',
                '船只代码': 'code',
                '公司': 'company_name',
                '状态': 'status',
                '启用': 'status'
            },
            'cruise_orders': {
                '订单号': 'order_no',
                '船只': 'ship_name',
                '公司': 'company_name',
                '港口': 'port_name',
                '订单日期': 'order_date',
                '状态': 'status'
            }
        }
        
        return mappings.get(table_name, {})
    
    def _is_exact_field_match(self, file_col: str, table_name: str) -> bool:
        """检查是否为精确的英文字段匹配"""
        # 获取表的实际字段列表（这里简化处理，实际应该从数据库模型获取）
        table_fields = {
            'categories': ['name', 'code', 'description', 'status'],
            'products': ['product_name_en', 'product_name_jp', 'code', 'country_name', 
                        'category_name', 'supplier_name', 'port_name', 'unit', 'price',
                        'unit_size', 'pack_size', 'country_of_origin', 'brand', 'currency',
                        'effective_from', 'effective_to', 'status'],
            'suppliers': ['name', 'country_name', 'contact', 'email', 'phone', 'status'],
            'countries': ['name', 'code', 'status'],
            'ports': ['name', 'code', 'country_name', 'status'],
            'companies': ['name', 'code', 'status'],
            'ships': ['name', 'code', 'company_name', 'status'],
            'cruise_orders': ['order_no', 'ship_name', 'company_name', 'port_name', 'order_date', 'status']
        }
        
        fields = table_fields.get(table_name, [])
        return file_col in fields