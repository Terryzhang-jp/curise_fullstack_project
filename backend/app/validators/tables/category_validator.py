"""
分类表验证器

简单表验证器，类似于CountryValidator。
验证规则：
1. 必填字段：name
2. 字段长度：name <= 100, code <= 50, description <= 1000
3. 唯一性：name, code都必须唯一（如果提供了code）
4. 业务规则：分类名称不能包含特殊字符
"""

from typing import Dict, List, Any, Optional
from sqlalchemy.orm import Session
import logging
import re

from ..core.base_validator import BaseValidator
from ..core.validation_result import ValidationResult
from ...models.models import Category

logger = logging.getLogger(__name__)


class CategoryValidator(BaseValidator):
    """分类表验证器"""
    
    def __init__(self, db: Session):
        super().__init__(db, 'categories')
        
        # 验证器特定配置
        self.required_fields = ['name']
        self.length_configs = {
            'name': 100,
            'code': 50,
            'description': 1000
        }
        self.unique_constraints = [
            ['name'],  # name必须唯一
            ['code']   # code必须唯一（如果提供）
        ]
    
    def validate_single(self, data: Dict[str, Any], row_number: Optional[int] = None) -> ValidationResult:
        """
        验证单条分类数据
        
        Args:
            data: 分类数据字典，包含 name, code, description 等字段
            row_number: 行号（用于错误定位）
            
        Returns:
            ValidationResult: 验证结果
        """
        result = ValidationResult(is_valid=True)
        
        # 数据清理
        cleaned_data = self.clean_data(data)
        
        # 1. 必填字段验证
        self.validate_required_fields(cleaned_data, self.required_fields, result, row_number)
        
        # 如果必填字段验证失败，跳过后续验证
        if not result.is_valid:
            return result
        
        # 2. 字段长度验证
        self.validate_field_length(cleaned_data, self.length_configs, result, row_number)
        
        # 3. 格式验证
        self._validate_category_format(cleaned_data, result, row_number)
        
        # 4. 唯一性验证（只对非空字段验证）
        self._validate_unique_constraints_with_nulls(cleaned_data, result, row_number)
        
        # 5. 业务规则验证
        self.validate_business_rules(cleaned_data, result, row_number)
        
        logger.debug(f"Category validation completed for row {row_number}: valid={result.is_valid}")
        return result
    
    def _validate_category_format(self, data: Dict[str, Any], result: ValidationResult, 
                                 row_number: Optional[int] = None) -> None:
        """验证分类格式"""
        name = data.get('name')
        code = data.get('code')
        
        # 验证分类名称格式
        if name is not None:
            name_str = str(name).strip()
            
            # 检查是否包含不当的特殊字符（保留常用的分类字符）
            invalid_chars = re.findall(r'[<>\"\'&;]', name_str)
            if invalid_chars:
                result.add_error(
                    field="name",
                    message=f"分类名称不能包含以下特殊字符: {', '.join(set(invalid_chars))}",
                    value=name,
                    row_number=row_number,
                    error_code="CATEGORY_NAME_INVALID_CHARS",
                    suggestion="请移除不当的特殊字符，可以使用中文、英文、数字、空格、连字符、括号等"
                )
        
        # 验证分类代码格式（如果提供）
        if code is not None and str(code).strip():
            code_str = str(code).strip()
            
            # 分类代码建议使用字母、数字、下划线、连字符
            if not re.match(r'^[A-Za-z0-9_\-]+$', code_str):
                result.add_warning(
                    field="code",
                    message="分类代码建议只包含字母、数字、下划线、连字符",
                    value=code,
                    row_number=row_number,
                    suggestion="建议使用如 FOOD_BEVERAGE, ELECTRONICS, CLOTHING 等格式"
                )
            
            # 建议代码使用大写格式
            if code_str != code_str.upper():
                result.add_warning(
                    field="code",
                    message=f"建议分类代码使用大写格式: {code_str} -> {code_str.upper()}",
                    value=code,
                    row_number=row_number,
                    suggestion="建议使用大写格式的分类代码"
                )
                # 更新数据中的code为标准化格式
                data['code'] = code_str.upper()
    
    def _validate_unique_constraints_with_nulls(self, data: Dict[str, Any], result: ValidationResult, 
                                              row_number: Optional[int] = None) -> None:
        """验证唯一性约束（处理NULL值）"""
        # name字段唯一性（必须验证）
        name = data.get('name')
        if name and str(name).strip():
            if self._check_uniqueness_in_database(['name'], [name]):
                result.add_error(
                    field="name",
                    message=f"分类名称 '{name}' 已存在",
                    value=name,
                    row_number=row_number,
                    error_code="UNIQUE_CONSTRAINT",
                    suggestion="请使用不同的分类名称"
                )
        
        # code字段唯一性（仅当提供了code时验证）
        code = data.get('code')
        if code and str(code).strip():
            if self._check_uniqueness_in_database(['code'], [code]):
                result.add_error(
                    field="code",
                    message=f"分类代码 '{code}' 已存在",
                    value=code,
                    row_number=row_number,
                    error_code="UNIQUE_CONSTRAINT",
                    suggestion="请使用不同的分类代码或留空"
                )
    
    def validate_business_rules(self, data: Dict[str, Any], result: ValidationResult, 
                              row_number: Optional[int] = None) -> None:
        """验证业务规则"""
        name = data.get('name', '').strip()
        description = data.get('description', '').strip()
        
        # 检查分类名称是否过于简单
        if name and len(name) < 2:
            result.add_warning(
                field="name",
                message="分类名称过于简短",
                value=name,
                row_number=row_number,
                suggestion="建议使用更具描述性的分类名称"
            )
        
        # 检查名称和描述是否重复
        if name and description and name.lower() == description.lower():
            result.add_warning(
                field="description",
                message="分类描述与名称相同，建议提供更详细的描述信息",
                value=description,
                row_number=row_number,
                suggestion="描述字段用于提供比名称更详细的说明"
            )
        
        # 常见分类名称建议
        common_categories = {
            'food': ['食品', '食物', 'Food', 'FOOD'],
            'beverage': ['饮料', '饮品', 'Beverage', 'BEVERAGE'],
            'electronics': ['电子产品', '电子', 'Electronics', 'ELECTRONICS'],
            'clothing': ['服装', '衣服', 'Clothing', 'CLOTHING'],
            'medical': ['医疗', '医药', 'Medical', 'MEDICAL'],
            'office': ['办公用品', '文具', 'Office', 'OFFICE']
        }
        
        if name:
            # 提供分类代码建议
            code = data.get('code')
            if not code or not str(code).strip():
                for key, names in common_categories.items():
                    if any(name.lower() in cat_name.lower() or cat_name.lower() in name.lower() 
                          for cat_name in names):
                        result.add_warning(
                            field="code",
                            message=f"建议为分类 '{name}' 添加代码",
                            value=code,
                            row_number=row_number,
                            suggestion=f"建议使用代码: {key.upper()}"
                        )
                        break
    
    def _check_uniqueness_in_database(self, fields: List[str], values: List[Any]) -> bool:
        """检查数据库中的唯一性"""
        try:
            if len(fields) == 1:
                field = fields[0]
                value = values[0]
                
                # 查询数据库
                existing = self.db.query(Category).filter(
                    getattr(Category, field) == value
                ).first()
                
                return existing is not None
            else:
                # 多字段唯一性约束
                filters = []
                for field, value in zip(fields, values):
                    filters.append(getattr(Category, field) == value)
                
                existing = self.db.query(Category).filter(*filters).first()
                return existing is not None
                
        except Exception as e:
            logger.error(f"Error checking uniqueness for {fields}: {str(e)}")
            return False
    
    def clean_data(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """清理分类数据"""
        cleaned = super().clean_data(data)
        
        # 特殊清理逻辑
        if 'name' in cleaned and cleaned['name']:
            # 去除多余空格，标准化名称格式
            cleaned['name'] = ' '.join(str(cleaned['name']).split())
        
        if 'code' in cleaned and cleaned['code']:
            # 分类代码转大写，去除空格
            cleaned['code'] = str(cleaned['code']).upper().replace(' ', '_')
        
        if 'description' in cleaned and cleaned['description']:
            # 描述去除首尾空格但保留内部格式
            cleaned['description'] = str(cleaned['description']).strip()
        
        return cleaned
    
    def preload_reference_data(self) -> None:
        """预加载参考数据（分类表是基础表，无外键依赖）"""
        try:
            existing_categories = self.db.query(Category).all()
            
            # 建立现有数据的索引，用于快速唯一性检查
            self.reference_data['existing_names'] = {category.name: category.id for category in existing_categories}
            self.reference_data['existing_codes'] = {
                category.code: category.id for category in existing_categories if category.code
            }
            
            logger.info(f"Preloaded {len(existing_categories)} existing categories for uniqueness validation")
            
        except Exception as e:
            logger.error(f"Error preloading category reference data: {str(e)}")
        
        self._is_reference_data_loaded = True