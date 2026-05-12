"""
询价单设置 API 端点
用于管理国家级别和订单级别的询价单生成配置
"""

from typing import List, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import logging

from app.api import deps
from app.crud.crud_inquiry_settings import inquiry_settings, inquiry_order_settings
from app.crud.crud_country import country as country_crud
from app.models.models import CruiseOrder
from app.schemas.inquiry_settings import (
    InquiryCountrySettings,
    InquiryCountrySettingsCreate,
    InquiryCountrySettingsUpdate,
    InquiryCountrySettingsWithCountry,
    InquiryOrderSettings,
    InquiryOrderSettingsCreate,
    InquiryOrderSettingsUpdate,
    InquiryOrderSettingsWithOrder,
    JAPAN_PRESET,
    DEFAULT_PRESET
)

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/", response_model=List[InquiryCountrySettings])
def get_all_inquiry_settings(
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    获取所有国家的询价单设置列表
    """
    return inquiry_settings.get_multi(db)


@router.get("/with-country", response_model=List[InquiryCountrySettingsWithCountry])
def get_all_inquiry_settings_with_country(
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    获取所有询价单设置，包含国家信息
    """
    return inquiry_settings.get_all_with_country(db)


@router.get("/country/{country_id}", response_model=InquiryCountrySettings)
def get_inquiry_settings_by_country(
    country_id: int,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    根据国家ID获取询价单设置
    如果不存在，会自动创建默认设置（日本使用日本预设，其他使用默认预设）
    """
    # 验证国家存在
    country_obj = country_crud.get(db, id=country_id)
    if not country_obj:
        raise HTTPException(status_code=404, detail="国家不存在")

    # 获取或创建默认设置
    settings = inquiry_settings.get_or_create_default(db, country_id=country_id)
    return settings


@router.post("/", response_model=InquiryCountrySettings)
def create_inquiry_settings(
    settings_in: InquiryCountrySettingsCreate,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    为国家创建询价单设置
    """
    # 验证国家存在
    country_obj = country_crud.get(db, id=settings_in.country_id)
    if not country_obj:
        raise HTTPException(status_code=404, detail="国家不存在")

    # 检查是否已存在
    existing = inquiry_settings.get_by_country_id(db, country_id=settings_in.country_id)
    if existing:
        raise HTTPException(status_code=400, detail="该国家的询价单设置已存在")

    return inquiry_settings.create(db, obj_in=settings_in)


@router.put("/country/{country_id}", response_model=InquiryCountrySettings)
def update_inquiry_settings(
    country_id: int,
    settings_in: InquiryCountrySettingsUpdate,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    更新国家的询价单设置
    """
    # 获取现有设置，如果不存在则创建默认
    settings_obj = inquiry_settings.get_or_create_default(db, country_id=country_id)

    return inquiry_settings.update(db, db_obj=settings_obj, obj_in=settings_in)


@router.post("/country/{country_id}/apply-japan-preset", response_model=InquiryCountrySettings)
def apply_japan_preset(
    country_id: int,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    为国家应用日本预设
    - 货币: JPY
    - 税率: 8%
    - 工作表名: 発注書
    - 显示日语名称: True
    """
    # 验证国家存在
    country_obj = country_crud.get(db, id=country_id)
    if not country_obj:
        raise HTTPException(status_code=404, detail="国家不存在")

    return inquiry_settings.apply_japan_preset(db, country_id=country_id)


@router.post("/country/{country_id}/apply-default-preset", response_model=InquiryCountrySettings)
def apply_default_preset(
    country_id: int,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    为国家应用默认(英文)预设
    - 货币: USD
    - 税率: 0%
    - 工作表名: Purchase Order
    - 显示日语名称: False
    """
    # 验证国家存在
    country_obj = country_crud.get(db, id=country_id)
    if not country_obj:
        raise HTTPException(status_code=404, detail="国家不存在")

    return inquiry_settings.apply_default_preset(db, country_id=country_id)


@router.get("/presets")
def get_available_presets() -> Any:
    """
    获取可用的预设模板列表
    """
    return {
        "presets": [
            {
                "name": JAPAN_PRESET.name,
                "currency": JAPAN_PRESET.currency,
                "tax_rate": float(JAPAN_PRESET.tax_rate),
                "sheet_name_prefix": JAPAN_PRESET.sheet_name_prefix,
                "filename_prefix": JAPAN_PRESET.filename_prefix,
                "show_japanese_name": JAPAN_PRESET.show_japanese_name,
                "language": JAPAN_PRESET.language
            },
            {
                "name": DEFAULT_PRESET.name,
                "currency": DEFAULT_PRESET.currency,
                "tax_rate": float(DEFAULT_PRESET.tax_rate),
                "sheet_name_prefix": DEFAULT_PRESET.sheet_name_prefix,
                "filename_prefix": DEFAULT_PRESET.filename_prefix,
                "show_japanese_name": DEFAULT_PRESET.show_japanese_name,
                "language": DEFAULT_PRESET.language
            }
        ]
    }


@router.delete("/country/{country_id}")
def delete_inquiry_settings(
    country_id: int,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    删除国家的询价单设置
    """
    settings_obj = inquiry_settings.get_by_country_id(db, country_id=country_id)
    if not settings_obj:
        raise HTTPException(status_code=404, detail="询价单设置不存在")

    inquiry_settings.remove(db, id=settings_obj.id)
    return {"message": "删除成功"}


# ==================== 订单级别询价单设置 API ====================

@router.get("/order/{order_id}", response_model=InquiryOrderSettings)
def get_order_inquiry_settings(
    order_id: int,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    根据订单ID获取询价单设置
    如果不存在，会自动根据订单的国家创建默认设置
    """
    # 验证订单存在
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="订单不存在")

    # 获取或创建默认设置
    settings = inquiry_order_settings.get_or_create_default(db, order_id=order_id)
    return settings


@router.put("/order/{order_id}", response_model=InquiryOrderSettings)
def update_order_inquiry_settings(
    order_id: int,
    settings_in: InquiryOrderSettingsUpdate,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    更新订单的询价单设置
    如果设置不存在，会先创建默认设置再更新
    """
    # 验证订单存在
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="订单不存在")

    return inquiry_order_settings.upsert(db, order_id=order_id, obj_in=settings_in)


@router.post("/order/{order_id}/apply-japan-preset", response_model=InquiryOrderSettings)
def apply_japan_preset_to_order(
    order_id: int,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    为订单应用日本预设
    - 货币: JPY
    - 税率: 8%
    - 工作表名: 発注書
    - 显示日语名称: True
    """
    # 验证订单存在
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="订单不存在")

    return inquiry_order_settings.apply_japan_preset(db, order_id=order_id)


@router.post("/order/{order_id}/apply-default-preset", response_model=InquiryOrderSettings)
def apply_default_preset_to_order(
    order_id: int,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    为订单应用默认(英文)预设
    - 货币: USD
    - 税率: 0%
    - 工作表名: Purchase Order
    - 显示日语名称: False
    """
    # 验证订单存在
    order = db.query(CruiseOrder).filter(CruiseOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="订单不存在")

    return inquiry_order_settings.apply_default_preset(db, order_id=order_id)


@router.delete("/order/{order_id}")
def delete_order_inquiry_settings(
    order_id: int,
    db: Session = Depends(deps.get_db),
) -> Any:
    """
    删除订单的询价单设置
    """
    settings_obj = inquiry_order_settings.get_by_order_id(db, order_id=order_id)
    if not settings_obj:
        raise HTTPException(status_code=404, detail="订单询价单设置不存在")

    inquiry_order_settings.remove(db, id=settings_obj.id)
    return {"message": "删除成功"}
