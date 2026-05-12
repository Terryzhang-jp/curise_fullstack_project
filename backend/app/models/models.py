from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, DateTime, Numeric, Text, UniqueConstraint, CheckConstraint, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
from app.db.base_class import Base

# 导入邮件配置模型
from .email_config import EmailConfig

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(100), unique=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100))
    role = Column(String(20), default="user")  # superadmin, admin, user
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 认证增强字段
    is_default_password = Column(Boolean, default=False)  # 是否使用默认密码
    password_changed_at = Column(DateTime, nullable=True)  # 最后修改密码时间
    failed_login_attempts = Column(Integer, default=0)  # 登录失败次数
    locked_until = Column(DateTime, nullable=True)  # 锁定截止时间
    last_failed_login = Column(DateTime, nullable=True)  # 最后失败登录时间
    last_login = Column(DateTime, nullable=True)  # 最后成功登录时间

    # 关系
    file_uploads = relationship("FileUpload", back_populates="upload_user")
    audit_logs = relationship("AuditLog", back_populates="user")
    sessions = relationship("UserSession", back_populates="user")

class Country(Base):
    __tablename__ = "countries"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    code = Column(String(3), nullable=False)
    status = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    ports = relationship("Port", back_populates="country")
    companies = relationship("Company", back_populates="country")
    suppliers = relationship("Supplier", back_populates="country")
    products = relationship("Product", back_populates="country")
    inquiry_settings = relationship("InquiryCountrySettings", back_populates="country", uselist=False)


class InquiryCountrySettings(Base):
    """
    询价单国家设置 - 存储每个国家的询价单生成配置
    用于控制Excel文件的语言、货币、税率等设置
    """
    __tablename__ = "inquiry_country_settings"

    id = Column(Integer, primary_key=True, index=True)
    country_id = Column(Integer, ForeignKey("countries.id"), unique=True, nullable=False)

    # 货币设置
    currency = Column(String(10), default="USD")  # 货币代码: JPY, USD, EUR, etc.

    # 税率设置
    tax_rate = Column(Numeric(5, 4), default=0)  # 税率，例如 0.08 = 8%

    # 文件/工作表名称模板 (用于区分日本和非日本订单)
    sheet_name_prefix = Column(String(50), default="Purchase Order")  # 工作表名前缀: "発注書" 或 "Purchase Order"
    filename_prefix = Column(String(50), default="PurchaseOrder")     # 文件名前缀: "発注書_" 或 "PurchaseOrder_"

    # 显示设置
    show_japanese_name = Column(Boolean, default=False)  # E列是否显示日语产品名称
    language = Column(String(10), default="en")          # 语言: ja, en, zh

    # 默认值设置 (可选)
    default_delivery_address = Column(String(500), nullable=True)  # 默认交货地址
    default_contact_person = Column(String(100), nullable=True)    # 默认担当者

    # 审计字段
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    country = relationship("Country", back_populates="inquiry_settings")


class Port(Base):
    __tablename__ = "ports"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    code = Column(String(50), unique=True)
    country_id = Column(Integer, ForeignKey("countries.id"))
    location = Column(String(200))
    status = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    country = relationship("Country", back_populates="ports")
    orders = relationship("Order", back_populates="port")
    products = relationship("Product", back_populates="port")

class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    country_id = Column(Integer, ForeignKey("countries.id"))
    contact = Column(String(100))
    email = Column(String(100))
    phone = Column(String(20))
    status = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    country = relationship("Country", back_populates="companies")
    ships = relationship("Ship", back_populates="company")
    orders = relationship("Order", back_populates="company")

class Ship(Base):
    __tablename__ = "ships"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    company_id = Column(Integer, ForeignKey("companies.id"))
    ship_type = Column(String(50))
    capacity = Column(Integer, nullable=False, default=0)
    status = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    company = relationship("Company", back_populates="ships")
    orders = relationship("Order", back_populates="ship")

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    code = Column(String(50), unique=True)
    description = Column(Text)
    status = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    products = relationship("Product", back_populates="category")
    suppliers = relationship("Supplier", secondary="supplier_categories", back_populates="categories")

class SupplierCategory(Base):
    __tablename__ = "supplier_categories"

    supplier_id = Column(Integer, ForeignKey("suppliers.id", ondelete='CASCADE'), primary_key=True)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete='CASCADE'), primary_key=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint('supplier_id', 'category_id', name='uq_supplier_category'),
    )

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    product_name_en = Column(String(100), nullable=False)
    product_name_jp = Column(String(100), nullable=True)
    code = Column(String(50), nullable=True)
    country_id = Column(Integer, ForeignKey("countries.id"))
    category_id = Column(Integer, ForeignKey("categories.id"))
    supplier_id = Column(Integer, ForeignKey("suppliers.id", ondelete="SET NULL"))
    port_id = Column(Integer, ForeignKey("ports.id", ondelete="SET NULL"), nullable=True)
    unit = Column(String(20))
    price = Column(Numeric(10, 2))
    unit_size = Column(String(50), nullable=True)
    pack_size = Column(String(50), nullable=True)  # 改为字符串类型，支持 "30个", "1箱" 等格式
    country_of_origin = Column(String(50), nullable=True)
    brand = Column(String(100), nullable=True)
    currency = Column(String(20), nullable=True)
    effective_from = Column(DateTime, nullable=True)
    effective_to = Column(DateTime, nullable=True)
    status = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint('country_id', 'product_name_en', 'port_id', name='uix_country_product_name_port'),
        CheckConstraint('price >= 0', name='check_product_price_positive'),
    )

    category = relationship("Category", back_populates="products")
    country = relationship("Country", back_populates="products")
    supplier = relationship("Supplier", back_populates="products")
    port = relationship("Port", back_populates="products")
    order_items = relationship("OrderItem", back_populates="product")

class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    country_id = Column(Integer, ForeignKey("countries.id"))
    contact = Column(String(100))
    email = Column(String(100))
    phone = Column(String(20))
    status = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    country = relationship("Country", back_populates="suppliers")
    products = relationship("Product", back_populates="supplier")
    order_items = relationship("OrderItem", back_populates="supplier")
    categories = relationship("Category", secondary="supplier_categories", back_populates="suppliers")

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_no = Column(String(50), unique=True, nullable=False)
    ship_id = Column(Integer, ForeignKey("ships.id"))
    company_id = Column(Integer, ForeignKey("companies.id"))
    port_id = Column(Integer, ForeignKey("ports.id"))
    order_date = Column(DateTime, nullable=False)
    delivery_date = Column(DateTime)
    status = Column(String(20), default="not_started")  # not_started, partially_processed, fully_processed
    total_amount = Column(Numeric(10, 2), default=0)
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    ship = relationship("Ship", back_populates="orders")
    company = relationship("Company", back_populates="orders")
    port = relationship("Port", back_populates="orders")
    order_items = relationship("OrderItem", back_populates="order")

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    supplier_id = Column(Integer, ForeignKey("suppliers.id"))
    quantity = Column(Numeric(10, 2))
    price = Column(Numeric(10, 2))
    total = Column(Numeric(10, 2))
    status = Column(String(20), default="unprocessed")  # unprocessed, processed
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    order = relationship("Order", back_populates="order_items")
    product = relationship("Product", back_populates="order_items")
    supplier = relationship("Supplier", back_populates="order_items")

# 文件上传记录表
class FileUpload(Base):
    __tablename__ = "file_uploads"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=False)
    file_type = Column(String(50), nullable=False)
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=True)
    ship_id = Column(Integer, ForeignKey("ships.id"), nullable=True)
    upload_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String(20), default="uploaded")  # uploaded, processing, processed, failed
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    processed_at = Column(DateTime(timezone=True), nullable=True)

    # 关系
    country = relationship("Country")
    ship = relationship("Ship")
    upload_user = relationship("User", back_populates="file_uploads")
    cruise_orders = relationship("CruiseOrder", back_populates="file_upload")

# 邮轮订单表
class CruiseOrder(Base):
    __tablename__ = "cruise_orders"

    id = Column(Integer, primary_key=True, index=True)
    file_upload_id = Column(Integer, ForeignKey("file_uploads.id"), nullable=False)
    order_number = Column(String(100), nullable=False)  # PO号
    order_date = Column(DateTime, nullable=True)
    currency = Column(String(10), nullable=True)
    ship_code = Column(String(50), nullable=True)
    ship_name = Column(String(100), nullable=True)
    loading_date = Column(DateTime, nullable=True)
    supplier_name = Column(String(200), nullable=True)
    supplier_code = Column(String(100), nullable=True)
    total_amount = Column(Numeric(15, 2), nullable=True)
    order_type = Column(String(10), nullable=True)  # OP, OF等
    destination = Column(String(200), nullable=True)
    port_code = Column(String(10), nullable=True)
    raw_header_data = Column(JSON, nullable=True)  # 存储原始HEADER数据
    status = Column(String(20), default="pending")  # pending, confirmed, processed
    is_selected = Column(Boolean, default=False)  # 用户是否选择了这个订单
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    confirmed_at = Column(DateTime(timezone=True), nullable=True)

    # ===== 订单仓库功能：国家和港口关联 =====
    country_id = Column(Integer, ForeignKey("countries.id"), nullable=True)
    port_id = Column(Integer, ForeignKey("ports.id"), nullable=True)

    # ===== 订单仓库功能：双重解析验证字段 =====

    # 处理状态（订单仓库功能专用）
    processing_status = Column(String(30), nullable=True, index=True)
    # 可能的值: uploading, gemini_parsing, gemini_parsed,
    #          ocr_validating, ocr_validated, validation_complete, manually_verified

    # 解析结果存储
    gemini_raw_result = Column(JSON, nullable=True)  # Gemini完整JSON输出
    ocr_raw_result = Column(JSON, nullable=True)     # PaddleOCR完整JSON输出

    # Validation结果
    validation_summary = Column(JSON, nullable=True)
    # 格式: {
    #   "po_number": {"status": "match/mismatch", "gemini": "xxx", "ocr": "xxx"},
    #   "vendor_name": {...},
    #   ...
    # }

    has_validation_issues = Column(Boolean, default=False, index=True)
    validation_issues_count = Column(Integer, default=0)

    # 产品匹配结果缓存
    match_result_cache = Column(JSON, nullable=True)  # 缓存匹配结果
    match_result_updated_at = Column(DateTime(timezone=True), nullable=True)  # 缓存更新时间

    # 性能指标
    gemini_processing_time = Column(Numeric(10, 2), nullable=True)  # 秒
    ocr_processing_time = Column(Numeric(10, 2), nullable=True)
    gemini_avg_confidence = Column(Numeric(5, 2), nullable=True)    # 百分比
    ocr_avg_confidence = Column(Numeric(5, 2), nullable=True)

    # 时间戳
    gemini_started_at = Column(DateTime(timezone=True), nullable=True)
    gemini_completed_at = Column(DateTime(timezone=True), nullable=True)
    ocr_started_at = Column(DateTime(timezone=True), nullable=True)
    ocr_completed_at = Column(DateTime(timezone=True), nullable=True)
    validation_completed_at = Column(DateTime(timezone=True), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)
    reviewed_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    # 错误信息
    gemini_error_message = Column(Text, nullable=True)
    ocr_error_message = Column(Text, nullable=True)

    # 关系
    file_upload = relationship("FileUpload", back_populates="cruise_orders")
    order_items = relationship("CruiseOrderItem", back_populates="cruise_order")
    reviewed_by_user = relationship("User", foreign_keys=[reviewed_by_user_id])
    inquiry_settings = relationship("InquiryOrderSettings", back_populates="cruise_order", uselist=False)

# 邮轮订单项目表
class CruiseOrderItem(Base):
    __tablename__ = "cruise_order_items"

    id = Column(Integer, primary_key=True, index=True)
    cruise_order_id = Column(Integer, ForeignKey("cruise_orders.id"), nullable=False)
    line_number = Column(Integer, nullable=True)  # 行号
    product_id = Column(Integer, ForeignKey("products.id"), nullable=True)  # 匹配到的产品ID
    product_code = Column(String(100), nullable=True)  # 原始产品代码
    product_name = Column(String(500), nullable=False)  # 原始产品名称
    quantity = Column(Numeric(10, 2), nullable=False)
    unit = Column(String(20), nullable=True)
    unit_price = Column(Numeric(10, 2), nullable=True)
    total_price = Column(Numeric(15, 2), nullable=True)
    raw_detail_data = Column(JSON, nullable=True)  # 存储原始DETAIL数据
    match_status = Column(String(20), default="unmatched")  # unmatched, matched, manual
    match_confidence = Column(Numeric(3, 2), nullable=True)  # 匹配置信度 0-1
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # ==================== 订单仓库功能：明细级别双重解析验证字段 ====================

    # Gemini解析结果
    gemini_product_code = Column(String(100), nullable=True)  # Gemini识别的产品代码
    gemini_product_name = Column(String(500), nullable=True)  # Gemini识别的产品名称
    gemini_quantity = Column(Numeric(10, 2), nullable=True)  # Gemini识别的数量
    gemini_unit = Column(String(20), nullable=True)  # Gemini识别的单位
    gemini_unit_price = Column(Numeric(10, 2), nullable=True)  # Gemini识别的单价
    gemini_confidence = Column(Numeric(5, 2), nullable=True)  # Gemini识别置信度(%)

    # OCR解析结果
    ocr_product_code = Column(String(100), nullable=True)  # OCR识别的产品代码
    ocr_product_name = Column(String(500), nullable=True)  # OCR识别的产品名称
    ocr_quantity = Column(Numeric(10, 2), nullable=True)  # OCR识别的数量
    ocr_unit = Column(String(20), nullable=True)  # OCR识别的单位
    ocr_unit_price = Column(Numeric(10, 2), nullable=True)  # OCR识别的单价
    ocr_confidence = Column(Numeric(5, 2), nullable=True)  # OCR识别置信度(%)

    # Validation标记 - 字段级别不匹配标记
    has_code_mismatch = Column(Boolean, default=False)  # 产品代码是否不匹配
    has_name_mismatch = Column(Boolean, default=False)  # 产品名称是否不匹配
    has_quantity_mismatch = Column(Boolean, default=False)  # 数量是否不匹配
    has_price_mismatch = Column(Boolean, default=False)  # 价格是否不匹配

    # 差异详情 - 存储详细的对比结果
    validation_details = Column(JSON, nullable=True)
    # 格式示例: {
    #   "product_code": {"match": true, "gemini": "99PRD010586", "ocr": "99PRD010586"},
    #   "quantity": {"match": false, "gemini": 100.0, "ocr": 101.0, "diff_pct": 1.0},
    #   "product_name": {"match": true, "gemini": "APPLE...", "ocr": "APPLE...", "similarity": 0.99},
    #   "unit_price": {"match": true, "gemini": 4.40, "ocr": 4.40, "diff_pct": 0.0}
    # }

    # 最终确认值 - 用户审核后的确认数据
    confirmed_product_code = Column(String(100), nullable=True)  # 用户确认的产品代码
    confirmed_product_name = Column(String(500), nullable=True)  # 用户确认的产品名称
    confirmed_quantity = Column(Numeric(10, 2), nullable=True)  # 用户确认的数量
    confirmed_unit_price = Column(Numeric(10, 2), nullable=True)  # 用户确认的单价
    is_manually_corrected = Column(Boolean, default=False)  # 是否手动修正过
    correction_note = Column(Text, nullable=True)  # 修正说明

    # ==================== 订单仓库功能字段结束 ====================

    # 关系
    cruise_order = relationship("CruiseOrder", back_populates="order_items")
    matched_product = relationship("Product")

# 邮件模板表
class EmailTemplate(Base):
    __tablename__ = "email_templates"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    subject = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

# Gemini API使用记录表
class GeminiAPIUsage(Base):
    """Gemini API使用记录表 - 用于监控和限额控制"""
    __tablename__ = "gemini_api_usage"

    id = Column(Integer, primary_key=True, index=True)

    # 基本信息
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    upload_id = Column(Integer, ForeignKey("file_uploads.id"), nullable=True)
    file_name = Column(String(255), nullable=True)

    # API调用信息
    request_type = Column(String(50), default="pdf_parse")  # pdf_parse, ocr, etc
    model_name = Column(String(100), default="gemini-2.5-flash")

    # Token使用量
    input_tokens = Column(Integer, default=0)
    output_tokens = Column(Integer, default=0)
    total_tokens = Column(Integer, default=0)

    # 成本信息（美元）
    input_cost = Column(Numeric(12, 8), default=0.0)
    output_cost = Column(Numeric(12, 8), default=0.0)
    total_cost = Column(Numeric(12, 8), default=0.0)

    # 性能信息
    processing_time = Column(Numeric(10, 2), nullable=True)  # 秒
    pdf_pages = Column(Integer, nullable=True)  # PDF页数
    products_extracted = Column(Integer, nullable=True)  # 提取的产品数

    # 状态
    status = Column(String(50), default="success")  # success, error, timeout
    error_message = Column(Text, nullable=True)

    # 时间戳
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    month_year = Column(String(7), index=True)  # 格式: "2025-10" 用于月度统计

    # 关联
    user = relationship("User", backref="gemini_api_usage")
    file_upload = relationship("FileUpload", backref="gemini_api_usage")


# 审计日志表
class AuditLog(Base):
    """审计日志表 - 记录用户重要操作"""
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(50), nullable=False)  # login, logout, create, delete, update
    resource_type = Column(String(50), nullable=True)  # user, product, order, supplier等
    resource_id = Column(Integer, nullable=True)
    details = Column(JSON, nullable=True)  # 额外信息（JSON格式）
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    # 关联
    user = relationship("User", back_populates="audit_logs")


# 用户会话表
class UserSession(Base):
    """用户会话表"""
    __tablename__ = "user_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    token_jti = Column(String(100), unique=True, index=True)  # JWT ID
    ip_address = Column(String(45))
    user_agent = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow)
    last_activity = Column(DateTime, default=datetime.utcnow, index=True)
    is_active = Column(Boolean, default=True)

    # 关联
    user = relationship("User", back_populates="sessions")


class InquiryOrderSettings(Base):
    """
    询价单订单设置 - 存储每个订单的询价单生成配置
    每个订单可以有独立的设置，用于控制Excel文件的语言、货币、税率等
    """
    __tablename__ = "inquiry_order_settings"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("cruise_orders.id", ondelete="CASCADE"), unique=True, nullable=False)

    # 货币设置
    currency = Column(String(10), default="USD")  # 货币代码: JPY, USD, EUR, etc.

    # 税率设置
    tax_rate = Column(Numeric(5, 4), default=0)  # 税率，例如 0.08 = 8%

    # 文件/工作表名称模板
    sheet_name_prefix = Column(String(50), default="Purchase Order")  # 工作表名前缀
    filename_prefix = Column(String(50), default="PurchaseOrder_")    # 文件名前缀

    # 显示设置
    show_japanese_name = Column(Boolean, default=False)  # E列是否显示日语产品名称
    language = Column(String(10), default="en")          # 语言: ja, en, zh

    # 默认值设置
    default_delivery_address = Column(String(500), nullable=True)  # 默认交货地址
    default_contact_person = Column(String(100), nullable=True)    # 默认担当者

    # 供应商信息
    supplier_company = Column(String(200), nullable=True)  # 供应商公司名
    supplier_address = Column(String(500), nullable=True)  # 供应商地址
    supplier_phone = Column(String(50), nullable=True)     # 供应商电话
    supplier_fax = Column(String(50), nullable=True)       # 供应商传真

    # 审计字段
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    cruise_order = relationship("CruiseOrder", back_populates="inquiry_settings")

