"""
数据验证服务
提供Excel数据与数据库数据的对比验证功能
"""

from typing import List, Dict, Any, Optional, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import text, inspect
import json
import logging

logger = logging.getLogger(__name__)


class ValidationOptions:
    """验证选项"""
    def __init__(self, check_uniqueness: bool = True, check_foreign_keys: bool = True, strict_mode: bool = False):
        self.check_uniqueness = check_uniqueness
        self.check_foreign_keys = check_foreign_keys
        self.strict_mode = strict_mode


class ConflictData:
    """冲突数据"""
    def __init__(self, row_index: int, excel_row: Dict, database_row: Dict, 
                 conflict_fields: List[str], conflict_type: str, suggestion: str,
                 specific_error_message: str = "", affected_columns: List[str] = None,
                 suggested_action: str = "", severity_level: str = "medium"):
        self.row_index = row_index
        self.excel_row = excel_row
        self.database_row = database_row
        self.conflict_fields = conflict_fields
        self.conflict_type = conflict_type
        self.suggestion = suggestion
        self.specific_error_message = specific_error_message
        self.affected_columns = affected_columns or conflict_fields
        self.suggested_action = suggested_action
        self.severity_level = severity_level

    def to_dict(self):
        return {
            "row_index": self.row_index,
            "excel_row": self.excel_row,
            "database_row": self.database_row,
            "conflict_fields": self.conflict_fields,
            "conflict_type": self.conflict_type,
            "suggestion": self.suggestion,
            "specific_error_message": self.specific_error_message,
            "affected_columns": self.affected_columns,
            "suggested_action": self.suggested_action,
            "severity_level": self.severity_level
        }


class ValidationReport:
    """验证报告"""
    def __init__(self, total_rows: int):
        self.is_valid = True
        self.total_rows = total_rows
        self.valid_rows = total_rows
        self.conflict_rows = 0
        self.conflicts: List[ConflictData] = []
        self.conflicted_rows: set = set()  # 追踪已有冲突的行号
        self.summary = {
            "uniqueness_conflicts": 0,
            "foreign_key_conflicts": 0,
            "business_rule_conflicts": 0,
            "duplicate_full_row_conflicts": 0
        }
        self.recommendations: List[str] = []

    def add_conflict(self, conflict: ConflictData):
        """添加冲突"""
        self.conflicts.append(conflict)
        
        # 检查这一行是否已经被标记为冲突行
        if conflict.row_index not in self.conflicted_rows:
            # 第一次遇到此行的冲突，更新行计数
            self.conflicted_rows.add(conflict.row_index)
            self.conflict_rows += 1
            self.valid_rows -= 1
        
        self.is_valid = False
        
        # 更新摘要
        if conflict.conflict_type == "duplicate":
            self.summary["uniqueness_conflicts"] += 1
        elif conflict.conflict_type == "reference_error":
            self.summary["foreign_key_conflicts"] += 1
        elif conflict.conflict_type == "business_rule":
            self.summary["business_rule_conflicts"] += 1
        elif conflict.conflict_type == "duplicate_full_row":
            self.summary["duplicate_full_row_conflicts"] += 1

    def to_dict(self):
        return {
            "is_valid": self.is_valid,
            "total_rows": self.total_rows,
            "valid_rows": self.valid_rows,
            "conflict_rows": self.conflict_rows,
            "conflicts": [c.to_dict() for c in self.conflicts],
            "summary": self.summary,
            "recommendations": self.recommendations
        }


class DataValidationService:
    """数据验证服务"""
    
    def __init__(self, db: Session, table_name: str, excel_data: List[Dict[str, Any]], options: ValidationOptions):
        self.db = db
        self.table_name = table_name
        self.excel_data = excel_data
        self.options = options
        self.table_rules = self._get_table_rules()
        # 进度回调函数（用于流式响应）
        self.progress_callback = None
        self.step_complete_callback = None

    def _get_table_rules(self) -> Dict[str, Any]:
        """获取表的验证规则"""
        rules = {
            "unique_fields": self._get_unique_fields(),
            "foreign_keys": self._get_foreign_keys(),
            "required_fields": self._get_required_fields(),
            "business_rules": []
        }
        return rules

    def _get_unique_fields(self) -> List[List[str]]:
        """获取唯一性字段组合"""
        unique_rules = {
            'categories': [['name'], ['code']],
            'products': [['product_name_en', 'country_id'], ['sku']],
            'suppliers': [['name', 'country_id'], ['email']],
            'countries': [['name'], ['code']],
            'ports': [['name', 'country_id']],
            'companies': [['name']],
            'ships': [['name', 'company_id']]
        }
        return unique_rules.get(self.table_name, [['name']])

    def _get_foreign_keys(self) -> Dict[str, str]:
        """获取外键关系"""
        foreign_keys = {
            'products': {
                'category_id': 'categories',
                'supplier_id': 'suppliers',
                'country_id': 'countries',
                'port_id': 'ports'
            },
            'suppliers': {
                'country_id': 'countries'
            },
            'ports': {
                'country_id': 'countries'
            },
            'ships': {
                'company_id': 'companies'
            }
        }
        return foreign_keys.get(self.table_name, {})

    def _get_required_fields(self) -> List[str]:
        """获取必填字段（排除自增主键和时间戳）"""
        try:
            # 使用SQLAlchemy的inspect获取表结构
            inspector = inspect(self.db.bind)
            columns = inspector.get_columns(self.table_name)
            
            required_fields = []
            for column in columns:
                # 排除id、时间戳等系统字段
                if column['name'] in ['id', 'created_at', 'updated_at']:
                    continue
                # 包含不可为空的字段
                if not column['nullable']:
                    required_fields.append(column['name'])
            
            return required_fields
        except Exception as e:
            logger.error(f"获取必填字段失败: {e}")
            # fallback到默认规则
            return ['name']

    def _get_all_business_fields(self) -> List[str]:
        """获取所有业务字段（排除系统字段）用于完全相同行检测"""
        try:
            inspector = inspect(self.db.bind)
            columns = inspector.get_columns(self.table_name)
            
            business_fields = []
            for column in columns:
                # 排除系统字段
                if column['name'] in ['id', 'created_at', 'updated_at']:
                    continue
                business_fields.append(column['name'])
            
            return business_fields
        except Exception as e:
            logger.error(f"获取业务字段失败: {e}")
            return []

    def get_table_rules(self) -> Dict[str, Any]:
        """公开获取表规则的方法"""
        return self.table_rules

    def set_progress_callback(self, callback):
        """设置进度回调函数"""
        self.progress_callback = callback

    def set_step_complete_callback(self, callback):
        """设置步骤完成回调函数"""
        self.step_complete_callback = callback

    async def validate(self) -> ValidationReport:
        """执行完整验证"""
        report = ValidationReport(len(self.excel_data))
        
        logger.info(f"开始验证 {self.table_name} 表，共 {len(self.excel_data)} 行数据")
        
        # 1. 唯一性验证
        if self.options.check_uniqueness:
            await self._validate_uniqueness(report)
        
        # 2. 外键验证
        if self.options.check_foreign_keys:
            await self._validate_foreign_keys(report)
        
        # 3. 完全相同数据行验证
        await self._validate_duplicate_full_rows(report)
        
        # 4. 业务规则验证
        await self._validate_business_rules(report)
        
        # 5. 生成建议
        self._generate_recommendations(report)
        
        return report

    async def _validate_uniqueness(self, report: ValidationReport):
        """验证数据唯一性"""
        logger.info("开始唯一性验证")
        
        for unique_group in self.table_rules["unique_fields"]:
            await self._check_unique_group(unique_group, report)

    async def _check_unique_group(self, fields: List[str], report: ValidationReport):
        """检查一组字段的唯一性"""
        # 检查Excel数据中每一行是否与数据库冲突
        for i, row in enumerate(self.excel_data):
            # 发送进度回调（如果已设置）
            if self.progress_callback:
                await self.progress_callback(
                    current=i + 1,
                    total=len(self.excel_data),
                    step="uniqueness_check",
                    step_name="唯一性检查",
                    message=f"正在检查第 {i + 1} 行唯一性..."
                )

            # 构建查询条件
            conditions = []
            params = {}

            for field in fields:
                if field in row and row[field] is not None:
                    conditions.append(f"{field} = :{field}")
                    params[field] = row[field]

            if not conditions:
                continue  # 如果没有值可以比较，跳过
            
            # 执行数据库查询
            query = f"SELECT * FROM {self.table_name} WHERE {' AND '.join(conditions)} LIMIT 1"
            
            try:
                result = self.db.execute(text(query), params).fetchone()
                
                if result:
                    # 发现冲突
                    database_row = dict(result._mapping) if hasattr(result, '_mapping') else dict(result)
                    
                    conflict = ConflictData(
                        row_index=i,
                        excel_row=row,
                        database_row=database_row,
                        conflict_fields=fields,
                        conflict_type="duplicate",
                        suggestion=f"VALIDATION_DUPLICATE_FIELDS_SUGGESTION|{', '.join(fields)}",
                        specific_error_message=f"VALIDATION_DUPLICATE_FIELDS_ERROR|{i+2}|{', '.join(fields)}|{database_row.get('id', 'unknown')}",
                        affected_columns=fields,
                        suggested_action="VALIDATION_DUPLICATE_FIELDS_ACTION",
                        severity_level="medium"
                    )
                    
                    report.add_conflict(conflict)
                    logger.warning(f"发现唯一性冲突: 行 {i+2}, 字段 {fields}")
                    
            except Exception as e:
                logger.error(f"唯一性查询失败: {e}")

    async def _validate_foreign_keys(self, report: ValidationReport):
        """验证外键引用"""
        logger.info("开始外键验证")
        
        for fk_field, ref_table in self.table_rules["foreign_keys"].items():
            await self._check_foreign_key(fk_field, ref_table, report)

    async def _check_foreign_key(self, fk_field: str, ref_table: str, report: ValidationReport):
        """检查单个外键"""
        for i, row in enumerate(self.excel_data):
            # 发送进度回调（如果已设置）
            if self.progress_callback:
                await self.progress_callback(
                    current=i + 1,
                    total=len(self.excel_data),
                    step="foreign_key_check",
                    step_name="外键检查",
                    message=f"正在检查第 {i + 1} 行外键关系..."
                )

            if fk_field not in row or row[fk_field] is None:
                continue

            fk_value = row[fk_field]
            
            # 查询引用表中是否存在该值
            query = f"SELECT id FROM {ref_table} WHERE id = :fk_value LIMIT 1"
            
            try:
                result = self.db.execute(text(query), {"fk_value": fk_value}).fetchone()
                
                if not result:
                    # 外键引用不存在
                    conflict = ConflictData(
                        row_index=i,
                        excel_row=row,
                        database_row={},
                        conflict_fields=[fk_field],
                        conflict_type="reference_error",
                        suggestion=f"VALIDATION_FOREIGN_KEY_SUGGESTION|{fk_field}|{fk_value}|{ref_table}",
                        specific_error_message=f"VALIDATION_FOREIGN_KEY_ERROR|{i+2}|{fk_field}|{fk_value}|{ref_table}",
                        affected_columns=[fk_field],
                        suggested_action=f"VALIDATION_FOREIGN_KEY_ACTION|{fk_field}|{ref_table}",
                        severity_level="high"
                    )
                    
                    report.add_conflict(conflict)
                    logger.warning(f"外键引用错误: 行 {i+2}, {fk_field}={fk_value}")
                    
            except Exception as e:
                logger.error(f"外键查询失败: {e}")

    async def _validate_duplicate_full_rows(self, report: ValidationReport):
        """验证完全相同的数据行"""
        logger.info("开始完全相同数据行验证")
        
        # 获取所有业务字段
        business_fields = self._get_all_business_fields()
        
        if not business_fields:
            logger.warning(f"表 {self.table_name} 没有找到业务字段，跳过完全相同行验证")
            return
        
        logger.info(f"检查字段: {business_fields}")

        for i, excel_row in enumerate(self.excel_data):
            # 发送进度回调（如果已设置）
            if self.progress_callback:
                await self.progress_callback(
                    current=i + 1,
                    total=len(self.excel_data),
                    step="duplicate_check",
                    step_name="重复行检查",
                    message=f"正在检查第 {i + 1} 行是否重复..."
                )

            # 构建完整数据行的查询条件
            conditions = []
            params = {}
            
            for field in business_fields:
                if field in excel_row:
                    value = excel_row[field]
                    if value is None or value == '':
                        # 处理NULL值的特殊情况
                        conditions.append(f"{field} IS NULL")
                    else:
                        param_name = f"{field}_{i}"  # 避免参数名冲突
                        conditions.append(f"{field} = :{param_name}")
                        params[param_name] = value
                else:
                    # Excel中没有这个字段，假设为NULL
                    conditions.append(f"{field} IS NULL")
            
            if not conditions:
                continue
            
            # 构建查询语句 - 使用参数化查询避免SQL注入
            # 注意：表名仍需要字符串拼接，但字段值都是参数化的
            query = f"SELECT * FROM {self.table_name} WHERE {' AND '.join(conditions)} LIMIT 1"
            
            try:
                result = self.db.execute(text(query), params).fetchone()
                
                if result:
                    # 发现完全相同的数据行
                    database_row = dict(result._mapping) if hasattr(result, '_mapping') else dict(result)
                    
                    # 构建详细的错误信息
                    specific_error = f"VALIDATION_DUPLICATE_ROW_ERROR|{i+2}|{database_row.get('id', 'unknown')}"
                    suggested_action = "VALIDATION_DUPLICATE_ROW_ACTION"

                    conflict = ConflictData(
                        row_index=i,
                        excel_row=excel_row,
                        database_row=database_row,
                        conflict_fields=business_fields,
                        conflict_type="duplicate_full_row",
                        suggestion="VALIDATION_DUPLICATE_ROW_SUGGESTION",
                        specific_error_message=specific_error,
                        affected_columns=business_fields,
                        suggested_action=suggested_action,
                        severity_level="high"
                    )
                    
                    report.add_conflict(conflict)
                    logger.warning(f"发现完全相同数据行: Excel第{i+2}行 ↔ 数据库记录ID={database_row.get('id')}")
                    
            except Exception as e:
                logger.error(f"完全相同行查询失败 (行 {i+2}): {e}")
                # 记录错误但继续验证其他行

    async def _validate_business_rules(self, report: ValidationReport):
        """验证业务规则"""
        logger.info("开始业务规则验证")
        
        # 根据不同表实现特定的业务规则
        if self.table_name == "categories":
            await self._validate_category_rules(report)
        elif self.table_name == "products":
            await self._validate_product_rules(report)
        # 可以继续添加其他表的规则

    async def _validate_category_rules(self, report: ValidationReport):
        """验证分类表的业务规则"""
        for i, row in enumerate(self.excel_data):
            # 示例规则：分类代码必须是大写字母
            if 'code' in row and row['code']:
                code = str(row['code']).strip()
                if code != code.upper():
                    conflict = ConflictData(
                        row_index=i,
                        excel_row=row,
                        database_row={},
                        conflict_fields=['code'],
                        conflict_type="business_rule",
                        suggestion="分类代码应该使用大写字母"
                    )
                    report.add_conflict(conflict)

    async def _validate_product_rules(self, report: ValidationReport):
        """验证产品表的业务规则"""
        for i, row in enumerate(self.excel_data):
            # 示例规则：价格必须大于0
            if 'price' in row and row['price'] is not None:
                try:
                    price = float(row['price'])
                    if price <= 0:
                        conflict = ConflictData(
                            row_index=i,
                            excel_row=row,
                            database_row={},
                            conflict_fields=['price'],
                            conflict_type="business_rule",
                            suggestion="产品价格必须大于0"
                        )
                        report.add_conflict(conflict)
                except (ValueError, TypeError):
                    conflict = ConflictData(
                        row_index=i,
                        excel_row=row,
                        database_row={},
                        conflict_fields=['price'],
                        conflict_type="business_rule",
                        suggestion="产品价格必须是有效的数字"
                    )
                    report.add_conflict(conflict)

    def _generate_recommendations(self, report: ValidationReport):
        """生成处理建议"""
        if report.is_valid:
            report.recommendations.append("所有数据验证通过，可以安全导入")
        else:
            if report.summary["uniqueness_conflicts"] > 0:
                report.recommendations.append(f"发现 {report.summary['uniqueness_conflicts']} 个唯一性冲突，建议检查重复数据")
            
            if report.summary["foreign_key_conflicts"] > 0:
                report.recommendations.append(f"发现 {report.summary['foreign_key_conflicts']} 个外键引用错误，请确认关联数据存在")
            
            if report.summary["business_rule_conflicts"] > 0:
                report.recommendations.append(f"发现 {report.summary['business_rule_conflicts']} 个业务规则违反，请检查数据格式")
            
            if report.summary["duplicate_full_row_conflicts"] > 0:
                report.recommendations.append(f"发现 {report.summary['duplicate_full_row_conflicts']} 个完全相同的数据行，建议删除重复行或修改数据")
            
            report.recommendations.append("可以选择跳过冲突数据或修正后重新上传")