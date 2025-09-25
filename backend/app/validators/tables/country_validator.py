"""
国家表验证器

最简单的验证器，用作基础模板。
验证规则：
1. 必填字段：name, code
2. 字段长度：name <= 100, code <= 3  
3. 格式验证：code为2-3位大写字母（ISO标准）
4. 唯一性：name, code都必须唯一
"""

from typing import Dict, List, Any, Optional
from sqlalchemy.orm import Session
import logging

from ..core.base_validator import BaseValidator
from ..core.validation_result import ValidationResult
from ...models.models import Country

logger = logging.getLogger(__name__)


class CountryValidator(BaseValidator):
    """国家表验证器"""
    
    def __init__(self, db: Session):
        super().__init__(db, 'countries')
        
        # 验证器特定配置
        self.required_fields = ['name', 'code']
        self.length_configs = {
            'name': 100,
            'code': 3
        }
        self.unique_constraints = [
            ['name'],  # name必须唯一
            ['code']   # code必须唯一
        ]
    
    def validate_single(self, data: Dict[str, Any], row_number: Optional[int] = None) -> ValidationResult:
        """
        验证单条国家数据
        
        Args:
            data: 国家数据字典，包含 name, code 等字段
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
        self._validate_country_code_format(cleaned_data, result, row_number)
        
        # 4. 唯一性验证
        self.validate_unique_constraints(cleaned_data, self.unique_constraints, result, row_number)
        
        # 5. 业务规则验证
        self.validate_business_rules(cleaned_data, result, row_number)
        
        logger.debug(f"Country validation completed for row {row_number}: valid={result.is_valid}")
        return result
    
    def _validate_country_code_format(self, data: Dict[str, Any], result: ValidationResult, 
                                    row_number: Optional[int] = None) -> None:
        """验证国家代码格式"""
        code = data.get('code')
        if code is not None:
            # 转换为大写
            code_upper = str(code).upper().strip()
            
            # 检查长度（ISO标准：2位或3位）
            if len(code_upper) < 2 or len(code_upper) > 3:
                result.add_error(
                    field="code",
                    message=f"国家代码长度必须为2-3位字符，当前为 {len(code_upper)} 位",
                    value=code,
                    row_number=row_number,
                    error_code="COUNTRY_CODE_LENGTH",
                    suggestion="请使用2位或3位ISO国家代码，如: CN, USA, JPN"
                )
                return
            
            # 检查是否为纯字母
            if not code_upper.isalpha():
                result.add_error(
                    field="code",
                    message=f"国家代码必须为纯字母，不能包含数字或特殊字符",
                    value=code,
                    row_number=row_number,
                    error_code="COUNTRY_CODE_FORMAT", 
                    suggestion="请使用纯字母的ISO国家代码，如: CN, USA, JPN"
                )
                return
            
            # 更新为标准化的大写格式（如果原数据不是大写）
            if code != code_upper:
                result.add_warning(
                    field="code",
                    message=f"国家代码已标准化为大写格式: {code} -> {code_upper}",
                    value=code,
                    row_number=row_number,
                    suggestion="建议直接使用大写格式的国家代码"
                )
                # 更新数据中的code为标准化格式
                data['code'] = code_upper
    
    def validate_business_rules(self, data: Dict[str, Any], result: ValidationResult, 
                              row_number: Optional[int] = None) -> None:
        """验证业务规则"""
        # 检查常见的国家代码和名称匹配
        name = data.get('name', '').strip()
        code = data.get('code', '').upper().strip()
        
        if name and code:
            # 简单的名称-代码匹配检查（可扩展）
            common_mappings = {
                'CN': ['中国', '中华人民共和国', 'China'],
                'US': ['美国', '美利坚合众国', 'United States'],
                'JP': ['日本', 'Japan'],
                'KR': ['韩国', '大韩民国', 'Korea'],
                'SG': ['新加坡', 'Singapore'],
                'HK': ['香港', 'Hong Kong'],
                'TW': ['台湾', 'Taiwan']
            }
            
            if code in common_mappings:
                expected_names = common_mappings[code]
                if not any(expected_name.lower() in name.lower() or name.lower() in expected_name.lower() 
                          for expected_name in expected_names):
                    result.add_warning(
                        field="name",
                        message=f"国家名称 '{name}' 与代码 '{code}' 可能不匹配",
                        value=name,
                        row_number=row_number,
                        suggestion=f"请确认名称是否正确，{code} 通常对应: {', '.join(expected_names)}"
                    )
    
    def _check_uniqueness_in_database(self, fields: List[str], values: List[Any]) -> bool:
        """检查数据库中的唯一性"""
        try:
            if len(fields) == 1:
                field = fields[0]
                value = values[0]
                
                # 查询数据库
                existing = self.db.query(Country).filter(
                    getattr(Country, field) == value
                ).first()
                
                return existing is not None
            else:
                # 多字段唯一性约束（Country表目前没有，但保留逻辑）
                filters = []
                for field, value in zip(fields, values):
                    filters.append(getattr(Country, field) == value)
                
                existing = self.db.query(Country).filter(*filters).first()
                return existing is not None
                
        except Exception as e:
            logger.error(f"Error checking uniqueness for {fields}: {str(e)}")
            # 发生错误时返回False，不阻止验证继续
            return False
    
    def clean_data(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """清理国家数据"""
        cleaned = super().clean_data(data)
        
        # 特殊清理逻辑
        if 'name' in cleaned and cleaned['name']:
            # 去除多余空格，标准化名称格式
            cleaned['name'] = ' '.join(cleaned['name'].split())
        
        if 'code' in cleaned and cleaned['code']:
            # 国家代码统一转大写
            cleaned['code'] = str(cleaned['code']).upper().strip()
        
        return cleaned
    
    def preload_reference_data(self) -> None:
        """预加载参考数据（国家表是基础表，无外键依赖）"""
        # 国家表是基础表，没有外键依赖，但可以加载现有数据用于唯一性检查
        try:
            existing_countries = self.db.query(Country).all()
            
            # 建立现有数据的索引，用于快速唯一性检查
            self.reference_data['existing_names'] = {country.name: country.id for country in existing_countries}
            self.reference_data['existing_codes'] = {country.code: country.id for country in existing_countries}
            
            logger.info(f"Preloaded {len(existing_countries)} existing countries for uniqueness validation")
            
        except Exception as e:
            logger.error(f"Error preloading country reference data: {str(e)}")
        
        self._is_reference_data_loaded = True