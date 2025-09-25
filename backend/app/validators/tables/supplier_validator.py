"""
供应商表验证器

中等复杂度验证器，包含多个字段和外键依赖。
验证规则：
1. 必填字段：name, country_name（或country_id）
2. 字段长度：name <= 100, contact <= 100, email <= 100, phone <= 20
3. 格式验证：email格式，phone格式（可选）
4. 外键验证：country_id 必须在countries表中存在
5. 唯一性：name在同一国家内必须唯一（业务规则）
6. 业务规则：联系方式合理性，供应商信息完整性
"""

from typing import Dict, List, Any, Optional
from sqlalchemy.orm import Session
import logging
import re

from ..core.base_validator import BaseValidator
from ..core.validation_result import ValidationResult
from ...models.models import Supplier, Country

logger = logging.getLogger(__name__)


class SupplierValidator(BaseValidator):
    """供应商表验证器"""
    
    def __init__(self, db: Session):
        super().__init__(db, 'suppliers')
        
        # 验证器特定配置
        self.required_fields = ['name']  # country相关字段在业务规则中验证
        self.length_configs = {
            'name': 100,
            'contact': 100,
            'email': 100,
            'phone': 20
        }
        self.format_configs = {
            'email': 'email',  # 如果提供email，必须是有效格式
        }
        self.foreign_key_configs = {
            'country_name': {
                'table': 'countries',
                'field': 'name', 
                'required': True
            }
        }
        # 业务唯一性约束：同一国家内supplier name不能重复
        self.business_unique_constraints = [
            ['name', 'country_id']  # 组合唯一性
        ]
    
    def validate_single(self, data: Dict[str, Any], row_number: Optional[int] = None) -> ValidationResult:
        """
        验证单条供应商数据
        
        Args:
            data: 供应商数据字典，包含 name, country_name, contact, email, phone 等字段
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
        self.validate_field_format(cleaned_data, self.format_configs, result, row_number)
        self._validate_supplier_format(cleaned_data, result, row_number)
        
        # 5. 外键验证
        self.validate_foreign_keys(cleaned_data, self.foreign_key_configs, result, row_number)
        
        # 6. 业务唯一性验证
        self._validate_business_unique_constraints(cleaned_data, result, row_number)
        
        # 7. 业务规则验证
        self.validate_business_rules(cleaned_data, result, row_number)
        
        logger.debug(f"Supplier validation completed for row {row_number}: valid={result.is_valid}")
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
    
    def _validate_supplier_format(self, data: Dict[str, Any], result: ValidationResult, 
                                 row_number: Optional[int] = None) -> None:
        """验证供应商格式"""
        name = data.get('name')
        contact = data.get('contact')
        phone = data.get('phone')
        
        # 验证供应商名称格式
        if name is not None:
            name_str = str(name).strip()
            
            # 检查是否包含不当的特殊字符
            invalid_chars = re.findall(r'[<>\"\'&;]', name_str)
            if invalid_chars:
                result.add_error(
                    field="name",
                    message=f"供应商名称不能包含以下特殊字符: {', '.join(set(invalid_chars))}",
                    value=name,
                    row_number=row_number,
                    error_code="SUPPLIER_NAME_INVALID_CHARS",
                    suggestion="请移除不当的特殊字符"
                )
            
            # 检查名称是否过短
            if len(name_str) < 2:
                result.add_warning(
                    field="name",
                    message="供应商名称过于简短",
                    value=name,
                    row_number=row_number,
                    suggestion="建议使用完整的供应商名称"
                )
        
        # 验证联系人格式（如果提供）
        if contact is not None and str(contact).strip():
            contact_str = str(contact).strip()
            
            # 联系人名称不应该包含邮箱或电话格式
            if '@' in contact_str:
                result.add_warning(
                    field="contact",
                    message="联系人字段似乎包含邮箱地址",
                    value=contact,
                    row_number=row_number,
                    suggestion="联系人应填写姓名，邮箱请填写在email字段中"
                )
            
            if re.search(r'[\d\-\+\(\)]{7,}', contact_str):
                result.add_warning(
                    field="contact",
                    message="联系人字段似乎包含电话号码",
                    value=contact,
                    row_number=row_number,
                    suggestion="联系人应填写姓名，电话请填写在phone字段中"
                )
        
        # 验证电话格式（如果提供）
        if phone is not None and str(phone).strip():
            phone_str = str(phone).strip()
            
            # 基础电话格式检查
            if not self.validation_rules.is_valid_phone(phone_str):
                result.add_warning(
                    field="phone",
                    message="电话号码格式可能不正确",
                    value=phone,
                    row_number=row_number,
                    suggestion="请确认电话号码格式，如：+86-138-0013-8000, 021-12345678"
                )
            
            # 检查电话号码长度
            digits_only = re.sub(r'[\D]', '', phone_str)
            if len(digits_only) < 7:
                result.add_warning(
                    field="phone",
                    message="电话号码位数过少",
                    value=phone,
                    row_number=row_number,
                    suggestion="请提供完整的电话号码"
                )
    
    def _validate_business_unique_constraints(self, data: Dict[str, Any], result: ValidationResult, 
                                            row_number: Optional[int] = None) -> None:
        """验证业务唯一性约束"""
        name = data.get('name')
        country_name = data.get('country_name')
        
        if name and country_name and str(name).strip() and str(country_name).strip():
            # 检查同一国家内是否有同名供应商
            if self._check_supplier_name_uniqueness_in_country(name, country_name):
                result.add_error(
                    field="name",
                    message=f"供应商名称 '{name}' 在国家 '{country_name}' 中已存在",
                    value=name,
                    row_number=row_number,
                    error_code="BUSINESS_UNIQUE_CONSTRAINT",
                    suggestion="请使用不同的供应商名称或确认是否为同一供应商"
                )
    
    def _check_supplier_name_uniqueness_in_country(self, supplier_name: str, country_name: str) -> bool:
        """检查供应商名称在特定国家内的唯一性"""
        try:
            # 通过country_name查找country_id
            country_data = self.reference_data.get('countries', {}).get(country_name)
            if not country_data:
                # 如果找不到国家，跳过唯一性检查
                return False
            
            country_id = country_data['id']
            
            # 查询同一国家内是否有同名供应商
            existing = self.db.query(Supplier).filter(
                Supplier.name == supplier_name,
                Supplier.country_id == country_id
            ).first()
            
            return existing is not None
            
        except Exception as e:
            logger.error(f"Error checking supplier name uniqueness: {str(e)}")
            return False
    
    def validate_business_rules(self, data: Dict[str, Any], result: ValidationResult, 
                              row_number: Optional[int] = None) -> None:
        """验证业务规则"""
        name = data.get('name', '').strip()
        contact = data.get('contact', '').strip()
        email = data.get('email', '').strip()
        phone = data.get('phone', '').strip()
        country_name = data.get('country_name', '').strip()
        
        # 检查联系方式完整性
        contact_methods = []
        if contact:
            contact_methods.append('联系人')
        if email:
            contact_methods.append('邮箱')
        if phone:
            contact_methods.append('电话')
        
        if len(contact_methods) == 0:
            result.add_warning(
                field="contact",
                message="未提供任何联系方式",
                row_number=row_number,
                suggestion="建议至少提供联系人、邮箱或电话中的一项信息"
            )
        elif len(contact_methods) == 1:
            result.add_warning(
                field="contact",
                message=f"仅提供了{contact_methods[0]}信息",
                row_number=row_number,
                suggestion="建议提供多种联系方式以确保沟通畅通"
            )
        
        # 检查供应商名称与国家的匹配关系
        if name and country_name:
            self._validate_supplier_country_match(name, country_name, result, row_number)
        
        # 检查email和phone的一致性
        if email and phone:
            # 提取邮箱中的国家信息（如果是国际邮箱域名）
            email_domains_country = {
                '.cn': '中国',
                '.jp': '日本', 
                '.kr': '韩国',
                '.sg': '新加坡'
            }
            
            email_lower = email.lower()
            for domain, country in email_domains_country.items():
                if domain in email_lower and country not in country_name:
                    result.add_warning(
                        field="email",
                        message=f"邮箱域名 '{domain}' 通常对应 {country}，与供应商国家不匹配",
                        value=email,
                        row_number=row_number,
                        suggestion="请确认供应商的国家信息是否正确"
                    )
                    break
    
    def _validate_supplier_country_match(self, supplier_name: str, country_name: str, 
                                       result: ValidationResult, row_number: Optional[int] = None) -> None:
        """验证供应商名称与国家的匹配关系"""
        # 供应商名称中的国家/地区关键词
        name_country_hints = {
            '中国': ['北京', '上海', '深圳', '广州', '杭州', '苏州', '天津', '青岛', '大连', '宁波'],
            '日本': ['东京', '大阪', '横滨', '名古屋', '神户', '福冈', '仙台', 'Tokyo', 'Osaka'],
            '韩国': ['首尔', '釜山', '仁川', 'Seoul', 'Busan'],
            'Korea': ['首尔', '釜山', '仁川', 'Seoul', 'Busan'],
            '新加坡': ['Singapore'],
            'Singapore': ['新加坡'],
            '美国': ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'],
            '德国': ['Berlin', 'Munich', 'Hamburg', 'Frankfurt'],
        }
        
        # 检查供应商名称中是否包含与其声明国家不符的地区关键词
        name_lower = supplier_name.lower()
        for hint_country, cities in name_country_hints.items():
            if any(city.lower() in name_lower for city in cities):
                if (hint_country.lower() not in country_name.lower() and 
                    country_name.lower() not in hint_country.lower()):
                    result.add_warning(
                        field="country_name",
                        message=f"供应商名称 '{supplier_name}' 似乎包含 {hint_country} 的地理信息，但国家标注为 '{country_name}'",
                        value=country_name,
                        row_number=row_number,
                        suggestion=f"请确认供应商是否真的位于 '{country_name}' 而非 '{hint_country}'"
                    )
                break
    
    def clean_data(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """清理供应商数据"""
        cleaned = super().clean_data(data)
        
        # 特殊清理逻辑
        for field in ['name', 'contact', 'email', 'phone', 'country_name']:
            if field in cleaned and cleaned[field]:
                cleaned[field] = str(cleaned[field]).strip()
        
        # 邮箱转小写
        if 'email' in cleaned and cleaned['email']:
            cleaned['email'] = cleaned['email'].lower()
        
        # 电话号码标准化（移除多余空格）
        if 'phone' in cleaned and cleaned['phone']:
            # 保留常见的电话格式符号，但移除多余空格
            phone = str(cleaned['phone']).strip()
            phone = re.sub(r'\s+', ' ', phone)  # 多个空格合并为一个
            cleaned['phone'] = phone
        
        return cleaned
    
    def preload_reference_data(self) -> None:
        """预加载参考数据"""
        try:
            # 加载现有供应商数据（用于唯一性检查）
            existing_suppliers = self.db.query(Supplier).all()
            suppliers_by_country = {}
            for supplier in existing_suppliers:
                country_id = supplier.country_id
                if country_id not in suppliers_by_country:
                    suppliers_by_country[country_id] = []
                suppliers_by_country[country_id].append(supplier.name)
            
            self.reference_data['suppliers_by_country'] = suppliers_by_country
            
            # 加载国家数据（用于外键验证）
            countries = self.db.query(Country).all()
            self.reference_data['countries'] = {
                country.name: {
                    'id': country.id,
                    'code': country.code,
                    'name': country.name
                } for country in countries
            }
            
            logger.info(f"Preloaded {len(existing_suppliers)} existing suppliers and {len(countries)} countries for validation")
            
        except Exception as e:
            logger.error(f"Error preloading supplier reference data: {str(e)}")
        
        self._is_reference_data_loaded = True