"""
产品表验证器

最复杂的验证器，包含多个外键依赖和复杂业务规则。
验证规则：
1. 必填字段：product_name_en, country_name, category_name
2. 字段长度：product_name_en <= 100, product_name_jp <= 100, code <= 50, unit <= 20, currency <= 20, brand <= 100
3. 格式验证：price必须是正数，日期范围，货币格式
4. 外键验证：country, category, supplier, port都必须存在
5. 复合唯一性：country_id + product_name_en + port_id 组合唯一
6. 业务规则：价格范围，日期逻辑，产品属性一致性
"""

from typing import Dict, List, Any, Optional
from sqlalchemy.orm import Session
import logging
import re
from decimal import Decimal, InvalidOperation
from datetime import datetime

from ..core.base_validator import BaseValidator
from ..core.validation_result import ValidationResult
from ...models.models import Product, Country, Category, Supplier, Port

logger = logging.getLogger(__name__)


class ProductValidator(BaseValidator):
    """产品表验证器"""
    
    def __init__(self, db: Session):
        super().__init__(db, 'products')
        
        # 验证器特定配置
        self.required_fields = ['product_name_en', 'country_name', 'category_name']
        self.length_configs = {
            'product_name_en': 100,
            'product_name_jp': 100,
            'code': 50,
            'unit': 20,
            'currency': 20,
            'brand': 100,
            'country_of_origin': 50,
            'unit_size': 50,
            'pack_size': 50
        }
        self.foreign_key_configs = {
            'country_name': {
                'table': 'countries',
                'field': 'name',
                'required': True
            },
            'category_name': {
                'table': 'categories',
                'field': 'name',
                'required': True
            },
            'supplier_name': {
                'table': 'suppliers',
                'field': 'name', 
                'required': False
            },
            'port_name': {
                'table': 'ports',
                'field': 'name',
                'required': False
            }
        }
        # 复合唯一性约束：同一国家+港口下产品名称英文不能重复
        self.composite_unique_constraints = [
            ['country_id', 'product_name_en', 'port_id']
        ]
    
    def validate_single(self, data: Dict[str, Any], row_number: Optional[int] = None) -> ValidationResult:
        """
        验证单条产品数据
        
        Args:
            data: 产品数据字典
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
        self._validate_product_format(cleaned_data, result, row_number)
        
        # 4. 外键验证
        self.validate_foreign_keys(cleaned_data, self.foreign_key_configs, result, row_number)
        
        # 5. 复合唯一性验证
        self._validate_composite_unique_constraints(cleaned_data, result, row_number)
        
        # 6. 业务规则验证
        self.validate_business_rules(cleaned_data, result, row_number)
        
        logger.debug(f"Product validation completed for row {row_number}: valid={result.is_valid}")
        return result
    
    def _validate_product_format(self, data: Dict[str, Any], result: ValidationResult, 
                                row_number: Optional[int] = None) -> None:
        """验证产品格式"""
        # 验证价格格式
        price = data.get('price')
        if price is not None:
            self._validate_price_format(price, data.get('currency', 'JPY'), result, row_number)
        
        # 验证日期格式和逻辑
        effective_from = data.get('effective_from')
        effective_to = data.get('effective_to')
        self._validate_date_range(effective_from, effective_to, result, row_number)
        
        # 验证货币代码
        currency = data.get('currency')
        if currency:
            self._validate_currency_format(currency, result, row_number)
        
        # 验证产品代码格式（如果提供）
        code = data.get('code')
        if code and str(code).strip():
            self._validate_product_code_format(code, result, row_number)
        
        # 验证单位和包装规格
        unit = data.get('unit')
        unit_size = data.get('unit_size')
        pack_size = data.get('pack_size')
        self._validate_unit_and_packaging(unit, unit_size, pack_size, result, row_number)
    
    def _validate_price_format(self, price: Any, currency: str, result: ValidationResult, 
                              row_number: Optional[int] = None) -> None:
        """验证价格格式"""
        if price is None:
            return
            
        try:
            # 尝试转换为数字
            if isinstance(price, str):
                price_decimal = Decimal(str(price).replace(',', ''))
            else:
                price_decimal = Decimal(str(price))
            
            # 检查价格是否为正数
            if price_decimal < 0:
                result.add_error(
                    field="price",
                    message="价格不能为负数",
                    value=price,
                    row_number=row_number,
                    error_code="NEGATIVE_PRICE",
                    suggestion="请提供正确的产品价格"
                )
                return
            
            # 检查价格精度（最多2位小数）
            if price_decimal.as_tuple().exponent < -2:
                result.add_warning(
                    field="price",
                    message="价格小数位数过多，将四舍五入到2位小数",
                    value=price,
                    row_number=row_number,
                    suggestion="建议价格保留2位小数"
                )
            
            # 根据货币检查价格合理性
            currency_upper = currency.upper() if currency else 'JPY'
            if not self.validation_rules.is_valid_price(price_decimal, currency_upper):
                max_prices = {'JPY': 10000000, 'USD': 100000, 'EUR': 100000, 'CNY': 1000000}
                max_price = max_prices.get(currency_upper, 1000000)
                result.add_warning(
                    field="price",
                    message=f"价格 {price_decimal} {currency_upper} 可能过高",
                    value=price,
                    row_number=row_number,
                    suggestion=f"请确认价格，{currency_upper} 建议最高不超过 {max_price:,}"
                )
                
        except (ValueError, TypeError, InvalidOperation):
            result.add_error(
                field="price",
                message=f"价格格式无效: {price}",
                value=price,
                row_number=row_number,
                error_code="INVALID_PRICE_FORMAT",
                suggestion="请提供有效的数字格式，如: 123.45"
            )
    
    def _validate_date_range(self, start_date: Any, end_date: Any, result: ValidationResult, 
                           row_number: Optional[int] = None) -> None:
        """验证日期范围"""
        if start_date is None and end_date is None:
            return
        
        # 验证开始日期格式
        if start_date is not None and not self.validation_rules.is_valid_date(start_date):
            result.add_error(
                field="effective_from",
                message=f"生效开始日期格式无效: {start_date}",
                value=start_date,
                row_number=row_number,
                error_code="INVALID_DATE_FORMAT",
                suggestion="请使用 YYYY-MM-DD 格式，如: 2024-01-01"
            )
            return
        
        # 验证结束日期格式
        if end_date is not None and not self.validation_rules.is_valid_date(end_date):
            result.add_error(
                field="effective_to",
                message=f"生效结束日期格式无效: {end_date}",
                value=end_date,
                row_number=row_number,
                error_code="INVALID_DATE_FORMAT",
                suggestion="请使用 YYYY-MM-DD 格式，如: 2024-12-31"
            )
            return
        
        # 验证日期范围逻辑
        if start_date and end_date:
            if not self.validation_rules.is_valid_date_range(start_date, end_date):
                result.add_error(
                    field="effective_to",
                    message=f"结束日期 {end_date} 不能早于开始日期 {start_date}",
                    value=end_date,
                    row_number=row_number,
                    error_code="INVALID_DATE_RANGE",
                    suggestion="请确保结束日期晚于或等于开始日期"
                )
    
    def _validate_currency_format(self, currency: str, result: ValidationResult, 
                                 row_number: Optional[int] = None) -> None:
        """验证货币代码格式"""
        if not currency or not str(currency).strip():
            return
            
        currency_str = str(currency).upper().strip()
        
        # 检查是否为有效的ISO货币代码格式
        if not self.validation_rules.is_valid_iso_currency_code(currency_str):
            result.add_error(
                field="currency",
                message=f"货币代码格式无效: {currency}",
                value=currency,
                row_number=row_number,
                error_code="INVALID_CURRENCY_CODE",
                suggestion="请使用3位ISO货币代码，如: JPY, USD, EUR, CNY"
            )
            return
        
        # 检查是否为常用货币
        common_currencies = ['JPY', 'USD', 'EUR', 'CNY', 'KRW', 'SGD', 'HKD']
        if currency_str not in common_currencies:
            result.add_warning(
                field="currency",
                message=f"货币代码 '{currency_str}' 不在常用货币列表中",
                value=currency,
                row_number=row_number,
                suggestion=f"常用货币: {', '.join(common_currencies)}"
            )
    
    def _validate_product_code_format(self, code: str, result: ValidationResult, 
                                    row_number: Optional[int] = None) -> None:
        """验证产品代码格式"""
        code_str = str(code).strip()
        
        # 产品代码建议格式：字母数字组合，可包含连字符和下划线
        if not re.match(r'^[A-Za-z0-9_\-]+$', code_str):
            result.add_warning(
                field="code",
                message="产品代码建议只包含字母、数字、下划线、连字符",
                value=code,
                row_number=row_number,
                suggestion="建议使用如 PROD001, FOOD-A001 等格式"
            )
        
        # 建议使用大写格式
        if code_str != code_str.upper():
            result.add_warning(
                field="code",
                message=f"建议产品代码使用大写格式: {code_str} -> {code_str.upper()}",
                value=code,
                row_number=row_number,
                suggestion="产品代码建议使用大写格式"
            )
    
    def _validate_unit_and_packaging(self, unit: str, unit_size: str, pack_size: str, 
                                   result: ValidationResult, row_number: Optional[int] = None) -> None:
        """验证单位和包装规格"""
        # 验证单位格式
        if unit:
            unit_str = str(unit).strip()
            common_units = ['个', '件', 'kg', 'g', 'L', 'ml', '箱', '袋', '包', 'pcs', 'box', 'pack']
            
            if unit_str and not any(common_unit in unit_str for common_unit in common_units):
                result.add_warning(
                    field="unit",
                    message=f"单位 '{unit}' 不在常见单位列表中",
                    value=unit,
                    row_number=row_number,
                    suggestion=f"常见单位: {', '.join(common_units)}"
                )
        
        # 验证单位规格和包装规格的一致性
        if unit_size and pack_size:
            unit_size_str = str(unit_size).lower()
            pack_size_str = str(pack_size).lower()
            
            # 检查是否包含矛盾的数量信息
            if ('kg' in unit_size_str and 'g' in pack_size_str) or ('L' in unit_size_str and 'ml' in pack_size_str):
                result.add_warning(
                    field="pack_size",
                    message="包装规格与单位规格可能存在单位不一致",
                    value=pack_size,
                    row_number=row_number,
                    suggestion="请确保单位规格和包装规格使用一致的计量单位"
                )
    
    def _validate_composite_unique_constraints(self, data: Dict[str, Any], result: ValidationResult, 
                                             row_number: Optional[int] = None) -> None:
        """验证复合唯一性约束"""
        product_name_en = data.get('product_name_en')
        country_name = data.get('country_name')
        port_name = data.get('port_name')  # 可选
        
        if product_name_en and country_name:
            # 获取country_id和port_id
            country_data = self.reference_data.get('countries', {}).get(country_name)
            if not country_data:
                return  # 国家不存在，已在外键验证中处理
            
            country_id = country_data['id']
            port_id = None
            
            if port_name:
                port_data = self.reference_data.get('ports', {}).get(port_name)
                if port_data:
                    port_id = port_data['id']
            
            # 检查复合唯一性
            if self._check_composite_uniqueness_in_database(country_id, product_name_en, port_id):
                if port_name:
                    result.add_error(
                        field="product_name_en",
                        message=f"产品 '{product_name_en}' 在国家 '{country_name}' 和港口 '{port_name}' 的组合已存在",
                        value=product_name_en,
                        row_number=row_number,
                        error_code="COMPOSITE_UNIQUE_CONSTRAINT",
                        suggestion="请修改产品名称、国家或港口信息"
                    )
                else:
                    result.add_error(
                        field="product_name_en",
                        message=f"产品 '{product_name_en}' 在国家 '{country_name}' 中已存在（无特定港口）",
                        value=product_name_en,
                        row_number=row_number,
                        error_code="COMPOSITE_UNIQUE_CONSTRAINT",
                        suggestion="请修改产品名称或指定特定港口"
                    )
    
    def _check_composite_uniqueness_in_database(self, country_id: int, product_name_en: str, 
                                              port_id: Optional[int] = None) -> bool:
        """检查复合唯一性约束"""
        try:
            query = self.db.query(Product).filter(
                Product.country_id == country_id,
                Product.product_name_en == product_name_en
            )
            
            if port_id is not None:
                query = query.filter(Product.port_id == port_id)
            else:
                query = query.filter(Product.port_id.is_(None))
            
            existing = query.first()
            return existing is not None
            
        except Exception as e:
            logger.error(f"Error checking composite uniqueness: {str(e)}")
            return False
    
    def validate_business_rules(self, data: Dict[str, Any], result: ValidationResult, 
                              row_number: Optional[int] = None) -> None:
        """验证业务规则"""
        # 验证产品名称和分类的匹配
        self._validate_product_category_match(data, result, row_number)
        
        # 验证供应商和产品国家的匹配
        self._validate_supplier_country_match(data, result, row_number)
        
        # 验证港口和国家的匹配
        self._validate_port_country_match(data, result, row_number)
        
        # 验证价格和产品类型的合理性
        self._validate_price_category_consistency(data, result, row_number)
        
        # 验证产品属性完整性
        self._validate_product_completeness(data, result, row_number)
    
    def _validate_product_category_match(self, data: Dict[str, Any], result: ValidationResult, 
                                       row_number: Optional[int] = None) -> None:
        """验证产品名称与分类的匹配"""
        product_name = data.get('product_name_en', '').lower()
        category_name = data.get('category_name', '').lower()
        
        # 常见的产品-分类关键词匹配
        category_keywords = {
            'food': ['food', 'meat', 'fish', 'rice', 'bread', 'fruit', 'vegetable'],
            'beverage': ['drink', 'water', 'juice', 'coffee', 'tea', 'wine', 'beer'],
            'electronics': ['computer', 'phone', 'camera', 'tv', 'electronic'],
            'clothing': ['shirt', 'pants', 'dress', 'shoe', 'cloth'],
            'medical': ['medicine', 'drug', 'medical', 'health'],
        }
        
        for cat_key, keywords in category_keywords.items():
            if any(keyword in product_name for keyword in keywords):
                if cat_key not in category_name:
                    result.add_warning(
                        field="category_name",
                        message=f"产品名称 '{data.get('product_name_en')}' 似乎属于 {cat_key.upper()} 分类，但分类标注为 '{data.get('category_name')}'",
                        value=data.get('category_name'),
                        row_number=row_number,
                        suggestion="请确认产品分类是否正确"
                    )
                break
    
    def _validate_supplier_country_match(self, data: Dict[str, Any], result: ValidationResult, 
                                       row_number: Optional[int] = None) -> None:
        """验证供应商国家与产品国家的匹配"""
        supplier_name = data.get('supplier_name')
        product_country = data.get('country_name')
        
        if supplier_name and product_country:
            # 从参考数据中查找供应商信息
            suppliers_data = self.reference_data.get('suppliers', {})
            supplier_info = suppliers_data.get(supplier_name)
            
            if supplier_info:
                supplier_country = supplier_info.get('country_name')
                if supplier_country and supplier_country != product_country:
                    result.add_warning(
                        field="supplier_name",
                        message=f"供应商 '{supplier_name}' 所在国家 '{supplier_country}' 与产品国家 '{product_country}' 不匹配",
                        value=supplier_name,
                        row_number=row_number,
                        suggestion="请确认供应商信息或产品国家信息是否正确"
                    )
    
    def _validate_port_country_match(self, data: Dict[str, Any], result: ValidationResult, 
                                   row_number: Optional[int] = None) -> None:
        """验证港口与国家的匹配"""
        port_name = data.get('port_name')
        country_name = data.get('country_name')
        
        if port_name and country_name:
            # 从参考数据中查找港口信息
            ports_data = self.reference_data.get('ports', {})
            port_info = ports_data.get(port_name)
            
            if port_info:
                port_country = port_info.get('country_name')
                if port_country and port_country != country_name:
                    result.add_error(
                        field="port_name",
                        message=f"港口 '{port_name}' 属于国家 '{port_country}'，与产品国家 '{country_name}' 不匹配",
                        value=port_name,
                        row_number=row_number,
                        error_code="PORT_COUNTRY_MISMATCH",
                        suggestion="请选择正确的港口或修改产品国家信息"
                    )
    
    def _validate_price_category_consistency(self, data: Dict[str, Any], result: ValidationResult, 
                                           row_number: Optional[int] = None) -> None:
        """验证价格与产品分类的一致性"""
        price = data.get('price')
        category_name = data.get('category_name', '').lower()
        currency = data.get('currency', 'JPY').upper()
        
        if price and category_name:
            try:
                price_val = float(price)
                
                # 根据分类设置价格合理范围（以JPY为基准）
                category_price_ranges = {
                    'food': (100, 10000),      # 食品：100-10000日元
                    'beverage': (50, 5000),    # 饮料：50-5000日元
                    'electronics': (1000, 500000),  # 电子产品：1000-500000日元
                    'clothing': (500, 50000),  # 服装：500-50000日元
                    'medical': (200, 100000),  # 医疗：200-100000日元
                }
                
                # 货币转换系数（粗略估算）
                currency_factors = {
                    'JPY': 1,
                    'USD': 150,  # 1 USD = 150 JPY
                    'EUR': 160,  # 1 EUR = 160 JPY  
                    'CNY': 20,   # 1 CNY = 20 JPY
                }
                
                factor = currency_factors.get(currency, 1)
                price_in_jpy = price_val * factor
                
                for cat_key, (min_price, max_price) in category_price_ranges.items():
                    if cat_key in category_name:
                        if price_in_jpy < min_price or price_in_jpy > max_price:
                            result.add_warning(
                                field="price",
                                message=f"{category_name} 分类的价格 {price} {currency} 可能不在合理范围内",
                                value=price,
                                row_number=row_number,
                                suggestion=f"{category_name} 建议价格范围：{min_price//factor}-{max_price//factor} {currency}"
                            )
                        break
                        
            except (ValueError, TypeError):
                pass  # 价格格式错误已在格式验证中处理
    
    def _validate_product_completeness(self, data: Dict[str, Any], result: ValidationResult, 
                                     row_number: Optional[int] = None) -> None:
        """验证产品信息完整性"""
        completeness_score = 0
        total_fields = 0
        
        # 核心字段（必填，已验证）
        core_fields = ['product_name_en', 'country_name', 'category_name']
        for field in core_fields:
            total_fields += 1
            if data.get(field):
                completeness_score += 1
        
        # 重要字段
        important_fields = ['price', 'unit', 'supplier_name', 'brand', 'currency']
        for field in important_fields:
            total_fields += 1
            if data.get(field):
                completeness_score += 1
        
        # 补充字段
        additional_fields = ['product_name_jp', 'code', 'country_of_origin', 'unit_size', 'pack_size']
        for field in additional_fields:
            total_fields += 1
            if data.get(field):
                completeness_score += 1
        
        completeness_percentage = (completeness_score / total_fields) * 100
        
        if completeness_percentage < 50:
            result.add_warning(
                field="completeness",
                message=f"产品信息完整度较低 ({completeness_percentage:.0f}%)",
                row_number=row_number,
                suggestion="建议补充更多产品信息，如价格、单位、供应商、品牌等"
            )
        elif completeness_percentage < 70:
            result.add_warning(
                field="completeness",
                message=f"产品信息完整度中等 ({completeness_percentage:.0f}%)",
                row_number=row_number,
                suggestion="建议补充部分产品信息以提高数据质量"
            )
    
    def clean_data(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """清理产品数据"""
        cleaned = super().clean_data(data)
        
        # 特殊清理逻辑
        string_fields = ['product_name_en', 'product_name_jp', 'code', 'unit', 'brand', 
                        'currency', 'country_of_origin', 'unit_size', 'pack_size',
                        'country_name', 'category_name', 'supplier_name', 'port_name']
        
        for field in string_fields:
            if field in cleaned and cleaned[field]:
                cleaned[field] = str(cleaned[field]).strip()
        
        # 货币代码转大写
        if 'currency' in cleaned and cleaned['currency']:
            cleaned['currency'] = cleaned['currency'].upper()
        
        # 产品代码转大写
        if 'code' in cleaned and cleaned['code']:
            cleaned['code'] = cleaned['code'].upper()
        
        # 价格标准化（移除逗号）
        if 'price' in cleaned and cleaned['price']:
            try:
                price_str = str(cleaned['price']).replace(',', '')
                cleaned['price'] = Decimal(price_str)
            except (ValueError, InvalidOperation):
                pass  # 保持原值，在格式验证中处理错误
        
        return cleaned
    
    def preload_reference_data(self) -> None:
        """预加载参考数据"""
        try:
            # 加载国家数据
            countries = self.db.query(Country).all()
            self.reference_data['countries'] = {
                country.name: {
                    'id': country.id,
                    'code': country.code,
                    'name': country.name
                } for country in countries
            }
            
            # 加载分类数据
            categories = self.db.query(Category).all()
            self.reference_data['categories'] = {
                category.name: {
                    'id': category.id,
                    'name': category.name,
                    'code': category.code
                } for category in categories
            }
            
            # 加载供应商数据
            suppliers = self.db.query(Supplier).join(Country).all()
            self.reference_data['suppliers'] = {
                supplier.name: {
                    'id': supplier.id,
                    'name': supplier.name,
                    'country_id': supplier.country_id,
                    'country_name': supplier.country.name if supplier.country else None
                } for supplier in suppliers
            }
            
            # 加载港口数据
            ports = self.db.query(Port).join(Country).all()
            self.reference_data['ports'] = {
                port.name: {
                    'id': port.id,
                    'name': port.name,
                    'country_id': port.country_id,
                    'country_name': port.country.name if port.country else None
                } for port in ports
            }
            
            logger.info(f"Preloaded reference data: {len(countries)} countries, {len(categories)} categories, "
                       f"{len(suppliers)} suppliers, {len(ports)} ports")
            
        except Exception as e:
            logger.error(f"Error preloading product reference data: {str(e)}")
        
        self._is_reference_data_loaded = True