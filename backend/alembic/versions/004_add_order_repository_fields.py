"""add order repository fields

Revision ID: 004_order_repository
Revises: 002_add_gemini_api_usage_table
Create Date: 2025-11-05

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '004_order_repository'
down_revision = '002_add_gemini_api_usage_table'
branch_labels = None
depends_on = None


def upgrade():
    """
    添加订单仓库功能所需的新字段
    - CruiseOrder: 17个新字段（处理状态、解析结果、验证结果、性能指标、时间戳等）
    - CruiseOrderItem: 23个新字段（Gemini结果6个、OCR结果6个、验证标记4个、确认值6个、其他1个）
    """

    # ==================== CruiseOrder表新增字段 ====================

    # 处理状态
    op.add_column('cruise_orders', sa.Column('processing_status', sa.String(30), nullable=True))

    # 原始结果存储
    op.add_column('cruise_orders', sa.Column('gemini_raw_result', postgresql.JSON(astext_type=sa.Text()), nullable=True))
    op.add_column('cruise_orders', sa.Column('ocr_raw_result', postgresql.JSON(astext_type=sa.Text()), nullable=True))

    # 验证结果
    op.add_column('cruise_orders', sa.Column('validation_summary', postgresql.JSON(astext_type=sa.Text()), nullable=True))
    op.add_column('cruise_orders', sa.Column('has_validation_issues', sa.Boolean(), default=False, nullable=True))
    op.add_column('cruise_orders', sa.Column('validation_issues_count', sa.Integer(), default=0, nullable=True))

    # 性能指标
    op.add_column('cruise_orders', sa.Column('gemini_processing_time', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_orders', sa.Column('ocr_processing_time', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_orders', sa.Column('gemini_avg_confidence', sa.Numeric(5, 2), nullable=True))
    op.add_column('cruise_orders', sa.Column('ocr_avg_confidence', sa.Numeric(5, 2), nullable=True))

    # 时间戳
    op.add_column('cruise_orders', sa.Column('gemini_started_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('cruise_orders', sa.Column('gemini_completed_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('cruise_orders', sa.Column('ocr_started_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('cruise_orders', sa.Column('ocr_completed_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('cruise_orders', sa.Column('validation_completed_at', sa.DateTime(timezone=True), nullable=True))
    op.add_column('cruise_orders', sa.Column('reviewed_at', sa.DateTime(timezone=True), nullable=True))

    # 审核人员关联
    op.add_column('cruise_orders', sa.Column('reviewed_by_user_id', sa.Integer(), nullable=True))

    # 错误信息
    op.add_column('cruise_orders', sa.Column('gemini_error_message', sa.Text(), nullable=True))
    op.add_column('cruise_orders', sa.Column('ocr_error_message', sa.Text(), nullable=True))

    # 创建索引
    op.create_index('ix_cruise_orders_processing_status', 'cruise_orders', ['processing_status'])
    op.create_index('ix_cruise_orders_has_validation_issues', 'cruise_orders', ['has_validation_issues'])

    # 创建外键约束
    op.create_foreign_key(
        'fk_cruise_orders_reviewed_by_user',
        'cruise_orders', 'users',
        ['reviewed_by_user_id'], ['id'],
        ondelete='SET NULL'
    )

    # ==================== CruiseOrderItem表新增字段 ====================

    # Gemini解析结果 (6个字段)
    op.add_column('cruise_order_items', sa.Column('gemini_product_code', sa.String(100), nullable=True))
    op.add_column('cruise_order_items', sa.Column('gemini_product_name', sa.String(500), nullable=True))
    op.add_column('cruise_order_items', sa.Column('gemini_quantity', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('gemini_unit', sa.String(20), nullable=True))
    op.add_column('cruise_order_items', sa.Column('gemini_unit_price', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('gemini_confidence', sa.Numeric(5, 2), nullable=True))

    # OCR解析结果 (6个字段)
    op.add_column('cruise_order_items', sa.Column('ocr_product_code', sa.String(100), nullable=True))
    op.add_column('cruise_order_items', sa.Column('ocr_product_name', sa.String(500), nullable=True))
    op.add_column('cruise_order_items', sa.Column('ocr_quantity', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('ocr_unit', sa.String(20), nullable=True))
    op.add_column('cruise_order_items', sa.Column('ocr_unit_price', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('ocr_confidence', sa.Numeric(5, 2), nullable=True))

    # 验证标记 (4个字段)
    op.add_column('cruise_order_items', sa.Column('has_code_mismatch', sa.Boolean(), default=False, nullable=True))
    op.add_column('cruise_order_items', sa.Column('has_name_mismatch', sa.Boolean(), default=False, nullable=True))
    op.add_column('cruise_order_items', sa.Column('has_quantity_mismatch', sa.Boolean(), default=False, nullable=True))
    op.add_column('cruise_order_items', sa.Column('has_price_mismatch', sa.Boolean(), default=False, nullable=True))

    # 验证详情
    op.add_column('cruise_order_items', sa.Column('validation_details', postgresql.JSON(astext_type=sa.Text()), nullable=True))

    # 确认值 (6个字段)
    op.add_column('cruise_order_items', sa.Column('confirmed_product_code', sa.String(100), nullable=True))
    op.add_column('cruise_order_items', sa.Column('confirmed_product_name', sa.String(500), nullable=True))
    op.add_column('cruise_order_items', sa.Column('confirmed_quantity', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('confirmed_unit_price', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('is_manually_corrected', sa.Boolean(), default=False, nullable=True))
    op.add_column('cruise_order_items', sa.Column('correction_note', sa.Text(), nullable=True))

    # 创建索引
    op.create_index('ix_cruise_order_items_has_code_mismatch', 'cruise_order_items', ['has_code_mismatch'])
    op.create_index('ix_cruise_order_items_has_name_mismatch', 'cruise_order_items', ['has_name_mismatch'])
    op.create_index('ix_cruise_order_items_has_quantity_mismatch', 'cruise_order_items', ['has_quantity_mismatch'])
    op.create_index('ix_cruise_order_items_has_price_mismatch', 'cruise_order_items', ['has_price_mismatch'])


def downgrade():
    """
    回滚：删除所有订单仓库相关字段
    """

    # ==================== CruiseOrderItem表删除字段 ====================

    # 删除索引
    op.drop_index('ix_cruise_order_items_has_price_mismatch', 'cruise_order_items')
    op.drop_index('ix_cruise_order_items_has_quantity_mismatch', 'cruise_order_items')
    op.drop_index('ix_cruise_order_items_has_name_mismatch', 'cruise_order_items')
    op.drop_index('ix_cruise_order_items_has_code_mismatch', 'cruise_order_items')

    # 删除确认值字段
    op.drop_column('cruise_order_items', 'correction_note')
    op.drop_column('cruise_order_items', 'is_manually_corrected')
    op.drop_column('cruise_order_items', 'confirmed_unit_price')
    op.drop_column('cruise_order_items', 'confirmed_quantity')
    op.drop_column('cruise_order_items', 'confirmed_product_name')
    op.drop_column('cruise_order_items', 'confirmed_product_code')

    # 删除验证详情
    op.drop_column('cruise_order_items', 'validation_details')

    # 删除验证标记
    op.drop_column('cruise_order_items', 'has_price_mismatch')
    op.drop_column('cruise_order_items', 'has_quantity_mismatch')
    op.drop_column('cruise_order_items', 'has_name_mismatch')
    op.drop_column('cruise_order_items', 'has_code_mismatch')

    # 删除OCR字段
    op.drop_column('cruise_order_items', 'ocr_confidence')
    op.drop_column('cruise_order_items', 'ocr_unit_price')
    op.drop_column('cruise_order_items', 'ocr_unit')
    op.drop_column('cruise_order_items', 'ocr_quantity')
    op.drop_column('cruise_order_items', 'ocr_product_name')
    op.drop_column('cruise_order_items', 'ocr_product_code')

    # 删除Gemini字段
    op.drop_column('cruise_order_items', 'gemini_confidence')
    op.drop_column('cruise_order_items', 'gemini_unit_price')
    op.drop_column('cruise_order_items', 'gemini_unit')
    op.drop_column('cruise_order_items', 'gemini_quantity')
    op.drop_column('cruise_order_items', 'gemini_product_name')
    op.drop_column('cruise_order_items', 'gemini_product_code')

    # ==================== CruiseOrder表删除字段 ====================

    # 删除外键约束
    op.drop_constraint('fk_cruise_orders_reviewed_by_user', 'cruise_orders', type_='foreignkey')

    # 删除索引
    op.drop_index('ix_cruise_orders_has_validation_issues', 'cruise_orders')
    op.drop_index('ix_cruise_orders_processing_status', 'cruise_orders')

    # 删除错误信息
    op.drop_column('cruise_orders', 'ocr_error_message')
    op.drop_column('cruise_orders', 'gemini_error_message')

    # 删除审核人员
    op.drop_column('cruise_orders', 'reviewed_by_user_id')

    # 删除时间戳
    op.drop_column('cruise_orders', 'reviewed_at')
    op.drop_column('cruise_orders', 'validation_completed_at')
    op.drop_column('cruise_orders', 'ocr_completed_at')
    op.drop_column('cruise_orders', 'ocr_started_at')
    op.drop_column('cruise_orders', 'gemini_completed_at')
    op.drop_column('cruise_orders', 'gemini_started_at')

    # 删除性能指标
    op.drop_column('cruise_orders', 'ocr_avg_confidence')
    op.drop_column('cruise_orders', 'gemini_avg_confidence')
    op.drop_column('cruise_orders', 'ocr_processing_time')
    op.drop_column('cruise_orders', 'gemini_processing_time')

    # 删除验证结果
    op.drop_column('cruise_orders', 'validation_issues_count')
    op.drop_column('cruise_orders', 'has_validation_issues')
    op.drop_column('cruise_orders', 'validation_summary')

    # 删除原始结果
    op.drop_column('cruise_orders', 'ocr_raw_result')
    op.drop_column('cruise_orders', 'gemini_raw_result')

    # 删除处理状态
    op.drop_column('cruise_orders', 'processing_status')
