"""
港口表验证器

有外键依赖的验证器示例。
验证规则：
1. 必填字段：name, country_id 或 country_name
2. 字段长度：name <= 100, code <= 50, location <= 200
3. 格式验证：code可选但如果提供需要符合港口代码格式
4. 外键验证：country_id 必须在countries表中存在
5. 唯一性：code必须唯一（如果提供）
6. 业务规则：港口名称与国家名称的合理性检查
"""

from typing import Dict, List, Any, Optional
from sqlalchemy.orm import Session
import logging
import re

from ..core.base_validator import BaseValidator
from ..core.validation_result import ValidationResult
from ...models.models import Port, Country

logger = logging.getLogger(__name__)


class PortValidator(BaseValidator):
    """港口表验证器"""
    
    def __init__(self, db: Session):
        super().__init__(db, 'ports')
        
        # 验证器特定配置
        self.required_fields = ['name']  # country_id/country_name 在业务规则中验证
        self.length_configs = {
            'name': 100,
            'code': 50, 
            'location': 200
        }
        self.unique_constraints = [
            ['code']   # code必须唯一（如果提供）
        ]
        self.foreign_key_configs = {
            'country_name': {
                'table': 'countries',
                'field': 'name',
                'required': True
            }
        }
    
    def validate_single(self, data: Dict[str, Any], row_number: Optional[int] = None) -> ValidationResult:
        """
        验证单条港口数据
        
        Args:
            data: 港口数据字典，包含 name, country_name, code, location 等字段
            row_number: 行号（用于错误定位）
            
        Returns:
            ValidationResult: 验证结果
        """
        result = ValidationResult(is_valid=True)
        
        # 数据清理
        cleaned_data = self.clean_data(data)
        
        # 1. 必填字段验证
        self.validate_required_fields(cleaned_data, self.required_fields, result, row_number)
        
        # 2. 国家字段验证（country_id 或 country_name 必须有一个）
        self._validate_country_reference(cleaned_data, result, row_number)
        
        # 如果核心验证失败，跳过后续验证
        if not result.is_valid:
            return result
        
        # 3. 字段长度验证
        self.validate_field_length(cleaned_data, self.length_configs, result, row_number)
        
        # 4. 格式验证
        self._validate_port_format(cleaned_data, result, row_number)
        
        # 5. 外键验证
        self.validate_foreign_keys(cleaned_data, self.foreign_key_configs, result, row_number)
        
        # 6. 唯一性验证（只对非空字段验证）
        self._validate_unique_constraints_with_nulls(cleaned_data, result, row_number)
        
        # 7. 业务规则验证
        self.validate_business_rules(cleaned_data, result, row_number)
        
        logger.debug(f"Port validation completed for row {row_number}: valid={result.is_valid}")
        return result
    
    def _validate_country_reference(self, data: Dict[str, Any], result: ValidationResult, 
                                   row_number: Optional[int] = None) -> None:
        """验证国家引用（country_id 或 country_name 必须有一个）"""
        country_id = data.get('country_id')
        country_name = data.get('country_name')
        
        # 检查是否提供了国家引用
        has_country_id = country_id is not None and str(country_id).strip()
        has_country_name = country_name is not None and str(country_name).strip()
        
        if not has_country_id and not has_country_name:
            result.add_error(
                field="country",
                message="必须提供国家信息（country_id 或 country_name）",
                value=None,
                row_number=row_number,
                error_code="REQUIRED_COUNTRY",
                suggestion="请提供 country_name 字段，如：中国、日本、Singapore"
            )
            return
        
        # 如果同时提供了两个字段，给出警告
        if has_country_id and has_country_name:
            result.add_warning(
                field="country",
                message="同时提供了 country_id 和 country_name，将优先使用 country_name",
                row_number=row_number,
                suggestion="建议只提供其中一个字段"
            )
    
    def _validate_port_format(self, data: Dict[str, Any], result: ValidationResult, 
                             row_number: Optional[int] = None) -> None:
        """验证港口格式"""
        name = data.get('name')
        code = data.get('code')
        location = data.get('location')
        
        # 验证港口名称格式
        if name is not None:
            name_str = str(name).strip()
            
            # 检查是否包含不当的特殊字符
            invalid_chars = re.findall(r'[<>\"\'&;]', name_str)
            if invalid_chars:
                result.add_error(
                    field="name",
                    message=f"港口名称不能包含以下特殊字符: {', '.join(set(invalid_chars))}",
                    value=name,
                    row_number=row_number,
                    error_code="PORT_NAME_INVALID_CHARS",
                    suggestion="请移除不当的特殊字符"
                )
        
        # 验证港口代码格式（如果提供）
        if code is not None and str(code).strip():
            code_str = str(code).strip()
            
            # 港口代码通常是3-6位字母数字组合
            if not re.match(r'^[A-Za-z0-9]{2,6}$', code_str):
                result.add_warning(
                    field="code",
                    message="港口代码建议为2-6位字母数字组合",
                    value=code,
                    row_number=row_number,
                    suggestion="参考：SH（上海）, CNNBO（宁波）, SGSIN（新加坡）"
                )
            
            # 建议代码使用大写格式
            if code_str != code_str.upper():
                result.add_warning(
                    field="code",
                    message=f"建议港口代码使用大写格式: {code_str} -> {code_str.upper()}",
                    value=code,
                    row_number=row_number,
                    suggestion="港口代码通常使用大写格式"
                )
                # 更新数据中的code为标准化格式
                data['code'] = code_str.upper()
        
        # 验证位置信息格式（如果提供）
        if location is not None and str(location).strip():
            location_str = str(location).strip()
            
            # 检查位置信息是否过于简单
            if len(location_str) < 3:
                result.add_warning(
                    field="location",
                    message="位置信息过于简短",
                    value=location,
                    row_number=row_number,
                    suggestion="建议提供更详细的位置描述"
                )
    
    def _validate_unique_constraints_with_nulls(self, data: Dict[str, Any], result: ValidationResult, 
                                              row_number: Optional[int] = None) -> None:
        """验证唯一性约束（处理NULL值）"""
        # code字段唯一性（仅当提供了code时验证）
        code = data.get('code')
        if code and str(code).strip():
            if self._check_uniqueness_in_database(['code'], [code]):
                result.add_error(
                    field="code",
                    message=f"港口代码 '{code}' 已存在",
                    value=code,
                    row_number=row_number,
                    error_code="UNIQUE_CONSTRAINT",
                    suggestion="请使用不同的港口代码或留空"
                )
    
    def validate_business_rules(self, data: Dict[str, Any], result: ValidationResult, 
                              row_number: Optional[int] = None) -> None:
        """验证业务规则"""
        name = data.get('name', '').strip()
        country_name = data.get('country_name', '').strip()
        location = data.get('location', '').strip()
        
        # 检查港口名称长度
        if name and len(name) < 2:
            result.add_warning(
                field="name",
                message="港口名称过于简短",
                value=name,
                row_number=row_number,
                suggestion="建议使用完整的港口名称"
            )
        
        # 检查港口名称和国家的合理性匹配
        if name and country_name:
            self._validate_port_country_match(name, country_name, result, row_number)
        
        # 检查名称和位置的一致性
        if name and location:
            # 如果位置信息与名称相同，提供建议
            if name.lower() == location.lower():
                result.add_warning(
                    field="location",
                    message="位置信息与港口名称相同",
                    value=location,
                    row_number=row_number,
                    suggestion="建议在位置信息中提供更详细的地理描述"
                )
    
    def _validate_port_country_match(self, port_name: str, country_name: str, 
                                   result: ValidationResult, row_number: Optional[int] = None) -> None:
        """验证港口名称与国家的匹配关系"""
        # 常见的港口-国家映射关系
        port_country_hints = {
            # 中国港口
            '上海': ['中国', 'China'],
            '深圳': ['中国', 'China'],
            '宁波': ['中国', 'China'],
            '青岛': ['中国', 'China'],
            '天津': ['中国', 'China'],
            '大连': ['中国', 'China'],
            'Shanghai': ['中国', 'China'],
            'Shenzhen': ['中国', 'China'],
            'Ningbo': ['中国', 'China'],
            'Qingdao': ['中国', 'China'],
            
            # 日本港口
            '横滨': ['日本', 'Japan'],
            '东京': ['日本', 'Japan'],
            '神户': ['日本', 'Japan'],
            '名古屋': ['日本', 'Japan'],
            'Yokohama': ['日本', 'Japan'],
            'Tokyo': ['日本', 'Japan'],
            'Kobe': ['日本', 'Japan'],
            'Nagoya': ['日本', 'Japan'],
            
            # 新加坡
            '新加坡': ['新加坡', 'Singapore'],
            'Singapore': ['新加坡', 'Singapore'],
            
            # 韩国港口
            '釜山': ['韩国', 'Korea'],
            '仁川': ['韩国', 'Korea'],
            'Busan': ['韩国', 'Korea'],
            'Incheon': ['韩国', 'Korea'],
        }
        
        # 检查港口名称是否与预期国家匹配
        for port_key, expected_countries in port_country_hints.items():
            if port_key.lower() in port_name.lower():
                if not any(country.lower() in country_name.lower() or country_name.lower() in country.lower() 
                          for country in expected_countries):
                    result.add_warning(
                        field="country_name",
                        message=f"港口 '{port_name}' 通常属于 {'/'.join(expected_countries)}，请确认国家信息",
                        value=country_name,
                        row_number=row_number,
                        suggestion=f"请确认 '{port_name}' 是否真的位于 '{country_name}'"
                    )
                break
    
    def _check_uniqueness_in_database(self, fields: List[str], values: List[Any]) -> bool:
        """检查数据库中的唯一性"""
        try:
            if len(fields) == 1:
                field = fields[0]
                value = values[0]
                
                # 查询数据库
                existing = self.db.query(Port).filter(
                    getattr(Port, field) == value
                ).first()
                
                return existing is not None
            else:
                # 多字段唯一性约束
                filters = []
                for field, value in zip(fields, values):
                    filters.append(getattr(Port, field) == value)
                
                existing = self.db.query(Port).filter(*filters).first()
                return existing is not None
                
        except Exception as e:
            logger.error(f"Error checking uniqueness for {fields}: {str(e)}")
            return False
    
    def clean_data(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """清理港口数据"""
        cleaned = super().clean_data(data)
        
        # 特殊清理逻辑
        if 'name' in cleaned and cleaned['name']:
            # 去除多余空格，标准化名称格式
            cleaned['name'] = ' '.join(str(cleaned['name']).split())
        
        if 'code' in cleaned and cleaned['code']:
            # 港口代码转大写，去除空格
            cleaned['code'] = str(cleaned['code']).upper().replace(' ', '')
        
        if 'location' in cleaned and cleaned['location']:
            # 位置信息标准化
            cleaned['location'] = str(cleaned['location']).strip()
        
        if 'country_name' in cleaned and cleaned['country_name']:
            # 国家名称标准化
            cleaned['country_name'] = str(cleaned['country_name']).strip()
        
        return cleaned
    
    def preload_reference_data(self) -> None:
        """预加载参考数据"""
        try:
            # 加载现有港口数据（用于唯一性检查）
            existing_ports = self.db.query(Port).all()
            self.reference_data['existing_codes'] = {
                port.code: port.id for port in existing_ports if port.code
            }
            
            # 加载国家数据（用于外键验证）
            countries = self.db.query(Country).all()
            self.reference_data['countries'] = {
                country.name: {
                    'id': country.id,
                    'code': country.code,
                    'name': country.name
                } for country in countries
            }
            
            logger.info(f"Preloaded {len(existing_ports)} existing ports and {len(countries)} countries for validation")
            
        except Exception as e:
            logger.error(f"Error preloading port reference data: {str(e)}")
        
        self._is_reference_data_loaded = True