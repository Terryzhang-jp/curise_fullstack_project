"""
询价单设置 CRUD 操作
包含国家级别和订单级别的设置管理
"""

from typing import Optional, List
from sqlalchemy.orm import Session
from decimal import Decimal

from app.crud.base import CRUDBase
from app.models.models import InquiryCountrySettings, InquiryOrderSettings, Country, CruiseOrder, Port
from app.schemas.inquiry_settings import (
    InquiryCountrySettingsCreate,
    InquiryCountrySettingsUpdate,
    InquiryOrderSettingsCreate,
    InquiryOrderSettingsUpdate,
    JAPAN_PRESET,
    DEFAULT_PRESET
)


class CRUDInquirySettings(CRUDBase[InquiryCountrySettings, InquiryCountrySettingsCreate, InquiryCountrySettingsUpdate]):
    """询价单设置 CRUD 操作"""

    def get_by_country_id(self, db: Session, *, country_id: int) -> Optional[InquiryCountrySettings]:
        """根据国家ID获取设置"""
        return db.query(InquiryCountrySettings).filter(
            InquiryCountrySettings.country_id == country_id
        ).first()

    def get_or_create_default(self, db: Session, *, country_id: int) -> InquiryCountrySettings:
        """
        获取国家的询价单设置，如果不存在则创建默认设置
        日本(id=2)使用日本预设，其他国家使用默认预设
        """
        existing = self.get_by_country_id(db, country_id=country_id)
        if existing:
            return existing

        # 根据国家ID选择预设
        preset = JAPAN_PRESET if country_id == 9 else DEFAULT_PRESET  # Japan country_id = 9

        # 创建新设置
        settings_data = InquiryCountrySettingsCreate(
            country_id=country_id,
            currency=preset.currency,
            tax_rate=preset.tax_rate,
            sheet_name_prefix=preset.sheet_name_prefix,
            filename_prefix=preset.filename_prefix,
            show_japanese_name=preset.show_japanese_name,
            language=preset.language
        )
        return self.create(db, obj_in=settings_data)

    def get_all_with_country(self, db: Session) -> List[dict]:
        """获取所有设置，包含国家信息"""
        results = db.query(
            InquiryCountrySettings,
            Country.name.label("country_name"),
            Country.code.label("country_code")
        ).join(
            Country, InquiryCountrySettings.country_id == Country.id
        ).all()

        return [
            {
                **{k: v for k, v in row[0].__dict__.items() if not k.startswith('_')},
                "country_name": row.country_name,
                "country_code": row.country_code
            }
            for row in results
        ]

    def apply_japan_preset(self, db: Session, *, country_id: int) -> InquiryCountrySettings:
        """应用日本预设"""
        settings = self.get_by_country_id(db, country_id=country_id)
        if not settings:
            return self.get_or_create_default(db, country_id=country_id)

        update_data = InquiryCountrySettingsUpdate(
            currency=JAPAN_PRESET.currency,
            tax_rate=JAPAN_PRESET.tax_rate,
            sheet_name_prefix=JAPAN_PRESET.sheet_name_prefix,
            filename_prefix=JAPAN_PRESET.filename_prefix,
            show_japanese_name=JAPAN_PRESET.show_japanese_name,
            language=JAPAN_PRESET.language
        )
        return self.update(db, db_obj=settings, obj_in=update_data)

    def apply_default_preset(self, db: Session, *, country_id: int) -> InquiryCountrySettings:
        """应用默认(英文)预设"""
        settings = self.get_by_country_id(db, country_id=country_id)
        if not settings:
            return self.get_or_create_default(db, country_id=country_id)

        update_data = InquiryCountrySettingsUpdate(
            currency=DEFAULT_PRESET.currency,
            tax_rate=DEFAULT_PRESET.tax_rate,
            sheet_name_prefix=DEFAULT_PRESET.sheet_name_prefix,
            filename_prefix=DEFAULT_PRESET.filename_prefix,
            show_japanese_name=DEFAULT_PRESET.show_japanese_name,
            language=DEFAULT_PRESET.language
        )
        return self.update(db, db_obj=settings, obj_in=update_data)


# 创建单例实例
inquiry_settings = CRUDInquirySettings(InquiryCountrySettings)


# ==================== 订单级别询价单设置 CRUD ====================

class CRUDInquiryOrderSettings(CRUDBase[InquiryOrderSettings, InquiryOrderSettingsCreate, InquiryOrderSettingsUpdate]):
    """订单询价单设置 CRUD 操作"""

    def get_by_order_id(self, db: Session, *, order_id: int) -> Optional[InquiryOrderSettings]:
        """根据订单ID获取设置"""
        return db.query(InquiryOrderSettings).filter(
            InquiryOrderSettings.order_id == order_id
        ).first()

    def get_or_create_default(self, db: Session, *, order_id: int) -> InquiryOrderSettings:
        """
        获取订单的询价单设置，如果不存在则根据订单信息创建默认设置
        优先使用订单中的实际数据，再回退到预设值
        """
        existing = self.get_by_order_id(db, order_id=order_id)
        if existing:
            return existing

        # 获取订单信息
        order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
        if not order:
            raise ValueError(f"Order {order_id} not found")

        # 根据国家ID选择预设作为基础
        is_japan = order.country_id == 9  # Japan country_id = 9
        preset = JAPAN_PRESET if is_japan else DEFAULT_PRESET

        # 🔧 从订单中获取货币，如果订单有货币信息则使用订单的，否则用预设
        # 订单货币格式可能是 "$ - Australian Dollar"，需要提取货币代码
        order_currency = preset.currency  # 默认使用预设
        if order.currency:
            # 尝试从订单货币中提取货币代码
            currency_str = order.currency.strip()
            # 常见格式: "$ - Australian Dollar", "JPY", "USD"
            if 'Australian' in currency_str or 'AUD' in currency_str:
                order_currency = 'AUD'
            elif 'Japanese' in currency_str or 'JPY' in currency_str or '円' in currency_str:
                order_currency = 'JPY'
            elif 'US' in currency_str or 'USD' in currency_str:
                order_currency = 'USD'
            elif 'Euro' in currency_str or 'EUR' in currency_str:
                order_currency = 'EUR'
            elif 'Pound' in currency_str or 'GBP' in currency_str:
                order_currency = 'GBP'
            elif 'Chinese' in currency_str or 'CNY' in currency_str or 'RMB' in currency_str:
                order_currency = 'CNY'
            elif len(currency_str) == 3 and currency_str.isupper():
                # 如果是3字母货币代码
                order_currency = currency_str

        # 🔧 从港口获取交货地址
        default_delivery_address = None
        if order.port_id:
            port = db.query(Port).filter(Port.id == order.port_id).first()
            if port and port.location:
                default_delivery_address = port.location
        # 如果没有港口location，使用订单的destination
        if not default_delivery_address and order.destination:
            default_delivery_address = order.destination

        # 创建新设置，使用订单实际数据
        settings_data = InquiryOrderSettingsCreate(
            order_id=order_id,
            currency=order_currency,  # 使用订单货币
            tax_rate=preset.tax_rate,
            sheet_name_prefix=preset.sheet_name_prefix,
            filename_prefix=preset.filename_prefix,
            show_japanese_name=preset.show_japanese_name,
            language=preset.language,
            default_delivery_address=default_delivery_address  # 使用港口地址
        )
        return self.create(db, obj_in=settings_data)

    def upsert(self, db: Session, *, order_id: int, obj_in: InquiryOrderSettingsUpdate) -> InquiryOrderSettings:
        """
        更新或创建订单询价单设置
        如果设置不存在，先创建默认设置再更新
        """
        settings = self.get_or_create_default(db, order_id=order_id)
        return self.update(db, db_obj=settings, obj_in=obj_in)

    def apply_japan_preset(self, db: Session, *, order_id: int) -> InquiryOrderSettings:
        """应用日本预设到订单"""
        settings = self.get_or_create_default(db, order_id=order_id)

        update_data = InquiryOrderSettingsUpdate(
            currency=JAPAN_PRESET.currency,
            tax_rate=JAPAN_PRESET.tax_rate,
            sheet_name_prefix=JAPAN_PRESET.sheet_name_prefix,
            filename_prefix=JAPAN_PRESET.filename_prefix,
            show_japanese_name=JAPAN_PRESET.show_japanese_name,
            language=JAPAN_PRESET.language
        )
        return self.update(db, db_obj=settings, obj_in=update_data)

    def apply_default_preset(self, db: Session, *, order_id: int) -> InquiryOrderSettings:
        """应用默认(英文)预设到订单"""
        settings = self.get_or_create_default(db, order_id=order_id)

        update_data = InquiryOrderSettingsUpdate(
            currency=DEFAULT_PRESET.currency,
            tax_rate=DEFAULT_PRESET.tax_rate,
            sheet_name_prefix=DEFAULT_PRESET.sheet_name_prefix,
            filename_prefix=DEFAULT_PRESET.filename_prefix,
            show_japanese_name=DEFAULT_PRESET.show_japanese_name,
            language=DEFAULT_PRESET.language
        )
        return self.update(db, db_obj=settings, obj_in=update_data)

    def get_with_order_info(self, db: Session, *, order_id: int) -> Optional[dict]:
        """获取设置，包含订单信息"""
        result = db.query(
            InquiryOrderSettings,
            CruiseOrder.order_number,
            CruiseOrder.ship_name
        ).join(
            CruiseOrder, InquiryOrderSettings.order_id == CruiseOrder.id
        ).filter(
            InquiryOrderSettings.order_id == order_id
        ).first()

        if not result:
            return None

        return {
            **{k: v for k, v in result[0].__dict__.items() if not k.startswith('_')},
            "order_number": result.order_number,
            "ship_name": result.ship_name
        }


# 创建单例实例
inquiry_order_settings = CRUDInquiryOrderSettings(InquiryOrderSettings)
