"""
询价单国家设置 Schema
用于API请求和响应的数据验证
"""

from typing import Optional
from pydantic import BaseModel, Field
from datetime import datetime
from decimal import Decimal


# 共享属性
class InquiryCountrySettingsBase(BaseModel):
    """询价单设置基础模型"""
    currency: str = Field(default="USD", description="货币代码: JPY, USD, EUR等")
    tax_rate: Decimal = Field(default=Decimal("0"), ge=0, le=1, description="税率 (0-1), 例如 0.08 = 8%")
    sheet_name_prefix: str = Field(default="Purchase Order", description="工作表名前缀")
    filename_prefix: str = Field(default="PurchaseOrder", description="文件名前缀")
    show_japanese_name: bool = Field(default=False, description="E列是否显示日语产品名称")
    language: str = Field(default="en", description="语言: ja, en, zh")
    default_delivery_address: Optional[str] = Field(default=None, description="默认交货地址")
    default_contact_person: Optional[str] = Field(default=None, description="默认担当者")


# 创建时的属性
class InquiryCountrySettingsCreate(InquiryCountrySettingsBase):
    """创建询价单设置"""
    country_id: int = Field(..., description="国家ID")


# 更新时的属性
class InquiryCountrySettingsUpdate(BaseModel):
    """更新询价单设置 - 所有字段可选"""
    currency: Optional[str] = None
    tax_rate: Optional[Decimal] = None
    sheet_name_prefix: Optional[str] = None
    filename_prefix: Optional[str] = None
    show_japanese_name: Optional[bool] = None
    language: Optional[str] = None
    default_delivery_address: Optional[str] = None
    default_contact_person: Optional[str] = None


# 数据库模型返回
class InquiryCountrySettings(InquiryCountrySettingsBase):
    """询价单设置完整模型"""
    id: int
    country_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# 带国家信息的返回
class InquiryCountrySettingsWithCountry(InquiryCountrySettings):
    """带国家信息的询价单设置"""
    country_name: Optional[str] = None
    country_code: Optional[str] = None


# 预设模板 - 用于快速设置
class InquirySettingsPreset(BaseModel):
    """预设模板"""
    name: str = Field(..., description="预设名称")
    currency: str
    tax_rate: Decimal
    sheet_name_prefix: str
    filename_prefix: str
    show_japanese_name: bool
    language: str


# 可用预设列表
JAPAN_PRESET = InquirySettingsPreset(
    name="Japan",
    currency="JPY",
    tax_rate=Decimal("0.08"),
    sheet_name_prefix="発注書",
    filename_prefix="発注書_",
    show_japanese_name=True,
    language="ja"
)

DEFAULT_PRESET = InquirySettingsPreset(
    name="Default (English)",
    currency="USD",
    tax_rate=Decimal("0"),
    sheet_name_prefix="Purchase Order",
    filename_prefix="PurchaseOrder_",
    show_japanese_name=False,
    language="en"
)


# ==================== 订单级别询价单设置 (Per-Order Settings) ====================

class InquiryOrderSettingsBase(BaseModel):
    """订单询价单设置基础模型"""
    currency: str = Field(default="USD", description="货币代码: JPY, USD, EUR等")
    tax_rate: Decimal = Field(default=Decimal("0"), ge=0, le=1, description="税率 (0-1), 例如 0.08 = 8%")
    sheet_name_prefix: str = Field(default="Purchase Order", description="工作表名前缀")
    filename_prefix: str = Field(default="PurchaseOrder_", description="文件名前缀")
    show_japanese_name: bool = Field(default=False, description="E列是否显示日语产品名称")
    language: str = Field(default="en", description="语言: ja, en, zh")
    default_delivery_address: Optional[str] = Field(default=None, description="默认交货地址")
    default_contact_person: Optional[str] = Field(default=None, description="默认担当者")
    supplier_company: Optional[str] = Field(default=None, description="供应商公司名")
    supplier_address: Optional[str] = Field(default=None, description="供应商地址")
    supplier_phone: Optional[str] = Field(default=None, description="供应商电话")
    supplier_fax: Optional[str] = Field(default=None, description="供应商传真")


class InquiryOrderSettingsCreate(InquiryOrderSettingsBase):
    """创建订单询价单设置"""
    order_id: int = Field(..., description="订单ID (cruise_orders.id)")


class InquiryOrderSettingsUpdate(BaseModel):
    """更新订单询价单设置 - 所有字段可选"""
    currency: Optional[str] = None
    tax_rate: Optional[Decimal] = None
    sheet_name_prefix: Optional[str] = None
    filename_prefix: Optional[str] = None
    show_japanese_name: Optional[bool] = None
    language: Optional[str] = None
    default_delivery_address: Optional[str] = None
    default_contact_person: Optional[str] = None
    supplier_company: Optional[str] = None
    supplier_address: Optional[str] = None
    supplier_phone: Optional[str] = None
    supplier_fax: Optional[str] = None


class InquiryOrderSettings(InquiryOrderSettingsBase):
    """订单询价单设置完整模型"""
    id: int
    order_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class InquiryOrderSettingsWithOrder(InquiryOrderSettings):
    """带订单信息的询价单设置"""
    order_number: Optional[str] = None
    ship_name: Optional[str] = None
