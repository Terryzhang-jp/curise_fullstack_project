"""Add order repository fields for dual-parser validation

Revision ID: 004_add_order_repository
Revises: 763921598f3f
Create Date: 2025-11-05

订单仓库功能：为CruiseOrder和CruiseOrderItem表添加双重解析验证字段
- Gemini解析结果存储
- PaddleOCR验证结果存储
- 交叉验证结果
- 性能指标和时间戳
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '004_add_order_repository'
down_revision = '763921598f3f'
branch_labels = None
depends_on = None


def upgrade():
    """
    添加订单仓库功能字段到cruise_orders和cruise_order_items表
    """

    # ========== 扩展 cruise_orders 表 ==========

    # 处理状态
    op.add_column('cruise_orders', sa.Column('processing_status', sa.String(30), nullable=True))

    # 解析结果存储 (JSON)
    op.add_column('cruise_orders', sa.Column('gemini_raw_result', postgresql.JSON(astext_type=sa.Text()), nullable=True))
    op.add_column('cruise_orders', sa.Column('ocr_raw_result', postgresql.JSON(astext_type=sa.Text()), nullable=True))

    # Validation结果
    op.add_column('cruise_orders', sa.Column('validation_summary', postgresql.JSON(astext_type=sa.Text()), nullable=True))
    op.add_column('cruise_orders', sa.Column('has_validation_issues', sa.Boolean(), server_default='false', nullable=False))
    op.add_column('cruise_orders', sa.Column('validation_issues_count', sa.Integer(), server_default='0', nullable=False))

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
    op.add_column('cruise_orders', sa.Column('reviewed_by_user_id', sa.Integer(), nullable=True))

    # 错误信息
    op.add_column('cruise_orders', sa.Column('gemini_error_message', sa.Text(), nullable=True))
    op.add_column('cruise_orders', sa.Column('ocr_error_message', sa.Text(), nullable=True))

    # 创建索引以提升查询性能
    op.create_index('ix_cruise_orders_processing_status', 'cruise_orders', ['processing_status'])
    op.create_index('ix_cruise_orders_has_validation_issues', 'cruise_orders', ['has_validation_issues'])

    # 添加外键约束
    op.create_foreign_key(
        'fk_cruise_orders_reviewed_by_user',
        'cruise_orders', 'users',
        ['reviewed_by_user_id'], ['id'],
        ondelete='SET NULL'
    )

    # ========== 扩展 cruise_order_items 表 ==========

    # Gemini解析结果
    op.add_column('cruise_order_items', sa.Column('gemini_product_code', sa.String(100), nullable=True))
    op.add_column('cruise_order_items', sa.Column('gemini_product_name', sa.String(500), nullable=True))
    op.add_column('cruise_order_items', sa.Column('gemini_quantity', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('gemini_unit', sa.String(20), nullable=True))
    op.add_column('cruise_order_items', sa.Column('gemini_unit_price', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('gemini_confidence', sa.Numeric(5, 2), nullable=True))

    # OCR解析结果
    op.add_column('cruise_order_items', sa.Column('ocr_product_code', sa.String(100), nullable=True))
    op.add_column('cruise_order_items', sa.Column('ocr_product_name', sa.String(500), nullable=True))
    op.add_column('cruise_order_items', sa.Column('ocr_quantity', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('ocr_unit', sa.String(20), nullable=True))
    op.add_column('cruise_order_items', sa.Column('ocr_unit_price', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('ocr_confidence', sa.Numeric(5, 2), nullable=True))

    # Validation标记
    op.add_column('cruise_order_items', sa.Column('has_code_mismatch', sa.Boolean(), server_default='false', nullable=False))
    op.add_column('cruise_order_items', sa.Column('has_name_mismatch', sa.Boolean(), server_default='false', nullable=False))
    op.add_column('cruise_order_items', sa.Column('has_quantity_mismatch', sa.Boolean(), server_default='false', nullable=False))
    op.add_column('cruise_order_items', sa.Column('has_price_mismatch', sa.Boolean(), server_default='false', nullable=False))

    # 差异详情
    op.add_column('cruise_order_items', sa.Column('validation_details', postgresql.JSON(astext_type=sa.Text()), nullable=True))

    # 最终确认值
    op.add_column('cruise_order_items', sa.Column('confirmed_product_code', sa.String(100), nullable=True))
    op.add_column('cruise_order_items', sa.Column('confirmed_product_name', sa.String(500), nullable=True))
    op.add_column('cruise_order_items', sa.Column('confirmed_quantity', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('confirmed_unit_price', sa.Numeric(10, 2), nullable=True))
    op.add_column('cruise_order_items', sa.Column('is_manually_corrected', sa.Boolean(), server_default='false', nullable=False))
    op.add_column('cruise_order_items', sa.Column('correction_note', sa.Text(), nullable=True))


def downgrade():
    """
    移除订单仓库功能字段
    """

    # ========== 回滚 cruise_order_items 表 ==========
    op.drop_column('cruise_order_items', 'correction_note')
    op.drop_column('cruise_order_items', 'is_manually_corrected')
    op.drop_column('cruise_order_items', 'confirmed_unit_price')
    op.drop_column('cruise_order_items', 'confirmed_quantity')
    op.drop_column('cruise_order_items', 'confirmed_product_name')
    op.drop_column('cruise_order_items', 'confirmed_product_code')
    op.drop_column('cruise_order_items', 'validation_details')
    op.drop_column('cruise_order_items', 'has_price_mismatch')
    op.drop_column('cruise_order_items', 'has_quantity_mismatch')
    op.drop_column('cruise_order_items', 'has_name_mismatch')
    op.drop_column('cruise_order_items', 'has_code_mismatch')
    op.drop_column('cruise_order_items', 'ocr_confidence')
    op.drop_column('cruise_order_items', 'ocr_unit_price')
    op.drop_column('cruise_order_items', 'ocr_unit')
    op.drop_column('cruise_order_items', 'ocr_quantity')
    op.drop_column('cruise_order_items', 'ocr_product_name')
    op.drop_column('cruise_order_items', 'ocr_product_code')
    op.drop_column('cruise_order_items', 'gemini_confidence')
    op.drop_column('cruise_order_items', 'gemini_unit_price')
    op.drop_column('cruise_order_items', 'gemini_unit')
    op.drop_column('cruise_order_items', 'gemini_quantity')
    op.drop_column('cruise_order_items', 'gemini_product_name')
    op.drop_column('cruise_order_items', 'gemini_product_code')

    # ========== 回滚 cruise_orders 表 ==========
    op.drop_constraint('fk_cruise_orders_reviewed_by_user', 'cruise_orders', type_='foreignkey')
    op.drop_index('ix_cruise_orders_has_validation_issues', table_name='cruise_orders')
    op.drop_index('ix_cruise_orders_processing_status', table_name='cruise_orders')

    op.drop_column('cruise_orders', 'ocr_error_message')
    op.drop_column('cruise_orders', 'gemini_error_message')
    op.drop_column('cruise_orders', 'reviewed_by_user_id')
    op.drop_column('cruise_orders', 'reviewed_at')
    op.drop_column('cruise_orders', 'validation_completed_at')
    op.drop_column('cruise_orders', 'ocr_completed_at')
    op.drop_column('cruise_orders', 'ocr_started_at')
    op.drop_column('cruise_orders', 'gemini_completed_at')
    op.drop_column('cruise_orders', 'gemini_started_at')
    op.drop_column('cruise_orders', 'ocr_avg_confidence')
    op.drop_column('cruise_orders', 'gemini_avg_confidence')
    op.drop_column('cruise_orders', 'ocr_processing_time')
    op.drop_column('cruise_orders', 'gemini_processing_time')
    op.drop_column('cruise_orders', 'validation_issues_count')
    op.drop_column('cruise_orders', 'has_validation_issues')
    op.drop_column('cruise_orders', 'validation_summary')
    op.drop_column('cruise_orders', 'ocr_raw_result')
    op.drop_column('cruise_orders', 'gemini_raw_result')
    op.drop_column('cruise_orders', 'processing_status')
