"""
数据导入服务
负责将验证过的Excel数据导入到数据库中
"""

import logging
from typing import List, Dict, Any, Optional, Callable
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.models.models import (
    Product, Category, Supplier, Country, Port, Company, Ship
)
from app.crud.crud_product import product
from app.crud.crud_category import category
from app.crud.crud_supplier import supplier
from app.crud.crud_country import country
from app.crud.crud_port import port
from app.crud.crud_company import company
from app.crud.crud_ship import ship

logger = logging.getLogger(__name__)


class ImportProgress:
    """导入进度信息"""
    def __init__(self, row_index: int, total_rows: int, current_data: Dict[str, Any], status: str, error: Optional[str] = None):
        self.row_index = row_index
        self.total_rows = total_rows
        self.current_data = current_data
        self.status = status  # 'processing', 'success', 'error'
        self.error = error
        self.progress_percent = int((row_index / total_rows) * 100) if total_rows > 0 else 0


class ImportResult:
    """导入结果"""
    def __init__(self):
        self.total_rows = 0
        self.success_rows = 0
        self.error_rows = 0
        self.errors: List[Dict[str, Any]] = []
        self.is_success = False
        
    def add_error(self, row_index: int, data: Dict[str, Any], error_message: str):
        self.errors.append({
            'row_index': row_index,
            'data': data,
            'error': error_message
        })
        self.error_rows += 1
        
    def add_success(self):
        self.success_rows += 1
        
    def finalize(self):
        self.is_success = self.error_rows == 0
        

class ImportValidationResult:
    """导入后验证结果"""
    def __init__(self):
        self.total_expected = 0
        self.actual_count = 0
        self.missing_records: List[Dict[str, Any]] = []
        self.is_valid = False
        
    def finalize(self):
        self.is_valid = len(self.missing_records) == 0


class DataImportService:
    """数据导入服务"""

    # 支持的导入模式
    IMPORT_MODES = ['insert_only', 'skip_duplicates', 'upsert', 'update_only']

    def __init__(self, db: Session, table_name: str, import_mode: str = "insert_only"):
        self.db = db
        self.table_name = table_name
        self.import_mode = import_mode if import_mode in self.IMPORT_MODES else "insert_only"
        self._setup_crud_mapping()
        # 进度回调函数
        self.progress_callback = None

        logger.info(f"DataImportService初始化: table={table_name}, mode={self.import_mode}")
        
    def _setup_crud_mapping(self):
        """设置CRUD映射"""
        self.crud_mapping = {
            'products': product,
            'categories': category,
            'suppliers': supplier,
            'countries': country,
            'ports': port,
            'companies': company,
            'ships': ship
        }
        
        if self.table_name not in self.crud_mapping:
            raise ValueError(f"不支持的表名: {self.table_name}")

        self.crud = self.crud_mapping[self.table_name]

    def set_progress_callback(self, callback):
        """设置进度回调函数"""
        self.progress_callback = callback

    def import_data_with_callback(
        self, 
        excel_data: List[Dict[str, Any]],
        progress_callback: Optional[Callable[[ImportProgress], None]] = None
    ) -> ImportResult:
        """
        导入数据并通过回调函数返回进度
        """
        result = ImportResult()
        result.total_rows = len(excel_data)
        
        logger.info(f"开始导入数据到表 {self.table_name}, 总行数: {result.total_rows}")
        
        try:
            for index, row_data in enumerate(excel_data):
                # 发送进度信息（优先使用 self.progress_callback）
                callback = self.progress_callback or progress_callback
                if callback:
                    callback(ImportProgress(
                        row_index=index + 1,
                        total_rows=result.total_rows,
                        current_data=row_data,
                        status='processing'
                    ))
                
                try:
                    # 清理数据
                    cleaned_data = self._clean_row_data(row_data)

                    # 根据导入模式处理记录
                    existing = self._find_existing_record(cleaned_data)

                    if self.import_mode == "insert_only":
                        # 只插入新记录，如果存在则报错
                        if existing:
                            raise IntegrityError(
                                "Duplicate record found",
                                params=None,
                                orig=Exception(f"记录已存在，无法插入")
                            )
                        self.crud.create(self.db, obj_in=cleaned_data)

                    elif self.import_mode == "skip_duplicates":
                        # 跳过重复记录，只插入新的
                        if existing:
                            logger.info(f"跳过重复记录 (第{index + 1}行)")
                            # 跳过但不计入错误，直接标记为成功
                            result.add_success()
                            callback = self.progress_callback or progress_callback
                            if callback:
                                callback(ImportProgress(
                                    row_index=index + 1,
                                    total_rows=result.total_rows,
                                    current_data=row_data,
                                    status='success'
                                ))
                            continue  # 跳过后续处理
                        self.crud.create(self.db, obj_in=cleaned_data)

                    elif self.import_mode == "upsert":
                        # 插入或更新
                        if existing:
                            # 更新现有记录
                            for key, value in cleaned_data.items():
                                if hasattr(existing, key) and key not in ['id', 'created_at']:
                                    setattr(existing, key, value)
                            if hasattr(existing, 'updated_at'):
                                existing.updated_at = datetime.now()
                        else:
                            # 插入新记录
                            self.crud.create(self.db, obj_in=cleaned_data)

                    elif self.import_mode == "update_only":
                        # 只更新现有记录，不插入新的
                        if not existing:
                            raise IntegrityError(
                                "Record not found",
                                params=None,
                                orig=Exception(f"记录不存在，无法更新")
                            )
                        for key, value in cleaned_data.items():
                            if hasattr(existing, key) and key not in ['id', 'created_at']:
                                setattr(existing, key, value)
                        if hasattr(existing, 'updated_at'):
                            existing.updated_at = datetime.now()

                    # 立即提交每一行（确保数据真实写入）
                    self.db.commit()

                    result.add_success()

                    # 发送成功状态
                    callback = self.progress_callback or progress_callback
                    if callback:
                        callback(ImportProgress(
                            row_index=index + 1,
                            total_rows=result.total_rows,
                            current_data=row_data,
                            status='success'
                        ))
                    
                except (IntegrityError, SQLAlchemyError) as e:
                    # 数据库错误，回滚这一行
                    self.db.rollback()
                    error_msg = str(e)
                    result.add_error(index + 1, row_data, error_msg)

                    # 发送错误状态
                    callback = self.progress_callback or progress_callback
                    if callback:
                        callback(ImportProgress(
                            row_index=index + 1,
                            total_rows=result.total_rows,
                            current_data=row_data,
                            status='error',
                            error=error_msg
                        ))

                    logger.error(f"导入第{index + 1}行失败: {error_msg}")
                    
                except Exception as e:
                    # 其他错误
                    error_msg = f"未知错误: {str(e)}"
                    result.add_error(index + 1, row_data, error_msg)

                    # 发送错误状态
                    callback = self.progress_callback or progress_callback
                    if callback:
                        callback(ImportProgress(
                            row_index=index + 1,
                            total_rows=result.total_rows,
                            current_data=row_data,
                            status='error',
                            error=error_msg
                        ))

                    logger.error(f"导入第{index + 1}行发生未知错误: {error_msg}")
            
        except Exception as e:
            logger.error(f"导入过程发生严重错误: {str(e)}")
            result.add_error(-1, {}, f"导入过程错误: {str(e)}")
        
        finally:
            result.finalize()
            logger.info(f"导入完成: 成功{result.success_rows}行, 失败{result.error_rows}行")
            
        return result
    
    def import_data_simple(
        self, 
        excel_data: List[Dict[str, Any]]
    ) -> ImportResult:
        """
        简单导入数据（无进度回调）
        """
        return self.import_data_with_callback(excel_data, None)
    
    def validate_import(
        self, 
        imported_data: List[Dict[str, Any]],
        pre_import_count: int = None
    ) -> ImportValidationResult:
        """
        验证导入的数据是否正确写入数据库
        显示导入前后的数据变化
        """
        result = ImportValidationResult()
        result.total_expected = len(imported_data)
        
        logger.info(f"开始验证导入结果: 本次导入{result.total_expected}条记录")
        
        try:
            # 获取导入后的总记录数
            current_count = self.db.query(self.crud.model).count()
            result.actual_count = current_count
            
            # 如果提供了导入前的记录数，计算增量
            if pre_import_count is not None:
                import_increment = current_count - pre_import_count
                logger.info(f"导入前: {pre_import_count}条, 导入后: {current_count}条, 新增: {import_increment}条")
                
                # 检查增量是否正确
                if import_increment != len(imported_data):
                    result.missing_records.append({
                        'error': f"数据增量不匹配: 预期新增{len(imported_data)}条，实际新增{import_increment}条"
                    })
            
            # 简化版验证：只检查最新的几条记录
            sample_size = min(3, len(imported_data))
            for i in range(sample_size):
                row_data = imported_data[i]
                cleaned_data = self._clean_row_data(row_data)
                
                # 根据表类型进行不同的查找策略
                exists = self._check_record_exists(cleaned_data)
                
                if not exists:
                    result.missing_records.append({
                        'index': i + 1,
                        'data': row_data
                    })
                    
        except Exception as e:
            logger.error(f"验证导入结果时发生错误: {str(e)}")
            result.missing_records.append({
                'error': f"验证过程错误: {str(e)}"
            })
        
        finally:
            result.finalize()
            logger.info(f"验证完成: 数据库总计{result.actual_count}条记录, 缺失{len(result.missing_records)}条")
            
        return result
    
    def _clean_row_data(self, row_data: Dict[str, Any]) -> Dict[str, Any]:
        """清理行数据，移除空值和系统字段"""
        cleaned = {}
        
        # 移除系统字段
        system_fields = ['id', 'created_at', 'updated_at']
        
        for key, value in row_data.items():
            if key in system_fields:
                continue
                
            # 处理空值
            if value is None or value == '' or str(value).strip() == '':
                continue
                
            # 转换数据类型
            if isinstance(value, str):
                value = value.strip()
                
            # 特殊字段的类型转换
            value = self._convert_field_type(key, value)
                
            cleaned[key] = value
            
        return cleaned
    
    def _convert_field_type(self, field_name: str, value: Any) -> Any:
        """转换字段类型"""
        # 日期字段转换 - 处理Excel日期序列号
        date_fields = ['effective_from', 'effective_to', 'created_at', 'updated_at', 
                      'start_date', 'end_date', 'date', 'datetime']
        
        if field_name.lower() in date_fields or field_name.endswith('_date') or field_name.endswith('_at'):
            if value is not None and value != '':
                try:
                    # 检查是否是Excel序列号（整数或浮点数）
                    if isinstance(value, (int, float)):
                        # Excel日期序列号 - 转换为datetime
                        # Excel的epoch是1899年12月30日
                        excel_epoch = datetime(1899, 12, 30)
                        return excel_epoch + timedelta(days=int(value))
                    elif isinstance(value, str):
                        # 尝试解析字符串日期
                        # 首先尝试常见格式
                        for fmt in ['%Y-%m-%d', '%Y/%m/%d', '%Y-%m-%d %H:%M:%S', '%Y/%m/%d %H:%M:%S']:
                            try:
                                return datetime.strptime(value, fmt)
                            except ValueError:
                                continue
                        # 如果都失败了，尝试通用解析
                        from dateutil import parser
                        return parser.parse(value)
                    else:
                        # 如果已经是datetime对象，直接返回
                        return value
                except Exception as e:
                    logger.warning(f"无法转换日期字段 {field_name} 的值 {value}: {str(e)}")
                    return value
        
        # 布尔字段转换
        boolean_fields = ['status', 'is_active', 'is_enabled', 'enabled', 'active']
        
        if field_name.lower() in boolean_fields or field_name.endswith('_status'):
            if isinstance(value, str):
                value_lower = value.lower()
                if value_lower in ['true', '1', 'yes', 'enabled', 'active', 'on']:
                    return True
                elif value_lower in ['false', '0', 'no', 'disabled', 'inactive', 'off']:
                    return False
                else:
                    # 默认启用
                    return True
            elif isinstance(value, (int, float)):
                return bool(value)
            
        return value
    
    def _find_existing_record(self, cleaned_data: Dict[str, Any]):
        """查找现有记录，用于导入模式判断"""
        try:
            if self.table_name == 'products':
                # 产品表：根据product_name_en, country_id, port_id查找
                if 'product_name_en' in cleaned_data:
                    query = self.db.query(self.crud.model).filter(
                        self.crud.model.product_name_en == cleaned_data['product_name_en']
                    )
                    if 'country_id' in cleaned_data:
                        query = query.filter(self.crud.model.country_id == cleaned_data['country_id'])
                    if 'port_id' in cleaned_data:
                        query = query.filter(self.crud.model.port_id == cleaned_data['port_id'])
                    return query.first()

            elif self.table_name == 'categories':
                if 'name' in cleaned_data:
                    return self.db.query(self.crud.model).filter(
                        self.crud.model.name == cleaned_data['name']
                    ).first()

            elif self.table_name == 'suppliers':
                if 'name' in cleaned_data:
                    query = self.db.query(self.crud.model).filter(
                        self.crud.model.name == cleaned_data['name']
                    )
                    if 'country_id' in cleaned_data:
                        query = query.filter(self.crud.model.country_id == cleaned_data['country_id'])
                    return query.first()

            elif self.table_name == 'countries':
                if 'name' in cleaned_data:
                    return self.db.query(self.crud.model).filter(
                        self.crud.model.name == cleaned_data['name']
                    ).first()

            elif self.table_name == 'ports':
                if 'name' in cleaned_data:
                    query = self.db.query(self.crud.model).filter(
                        self.crud.model.name == cleaned_data['name']
                    )
                    if 'country_id' in cleaned_data:
                        query = query.filter(self.crud.model.country_id == cleaned_data['country_id'])
                    return query.first()

            # 默认处理：通用name字段查找
            if 'name' in cleaned_data:
                return self.db.query(self.crud.model).filter(
                    self.crud.model.name == cleaned_data['name']
                ).first()

            return None

        except Exception as e:
            logger.error(f"查找现有记录时发生错误: {str(e)}")
            return None

    def _check_record_exists(self, cleaned_data: Dict[str, Any]) -> bool:
        """检查记录是否存在于数据库中"""
        try:
            if self.table_name == 'products':
                # 产品表特殊处理
                if 'product_name_en' in cleaned_data:
                    existing = self.db.query(self.crud.model).filter(
                        self.crud.model.product_name_en == cleaned_data['product_name_en']
                    ).first()
                    return existing is not None
                    
            elif self.table_name == 'categories':
                if 'name' in cleaned_data:
                    existing = self.db.query(self.crud.model).filter(
                        self.crud.model.name == cleaned_data['name']
                    ).first()
                    return existing is not None
                    
            elif self.table_name == 'suppliers':
                if 'name' in cleaned_data:
                    existing = self.db.query(self.crud.model).filter(
                        self.crud.model.name == cleaned_data['name']
                    ).first()
                    return existing is not None
                    
            # 通用处理：检查name字段
            if 'name' in cleaned_data:
                existing = self.db.query(self.crud.model).filter(
                    self.crud.model.name == cleaned_data['name']
                ).first()
                return existing is not None
                
            return True  # 如果没有合适的字段检查，默认认为存在
            
        except Exception as e:
            logger.error(f"检查记录存在性时发生错误: {str(e)}")
            return False