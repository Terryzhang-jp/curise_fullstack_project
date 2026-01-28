"""add processing progress tracking fields

Revision ID: 006_add_processing_progress
Revises: 005_add_country_port
Create Date: 2025-11-27

"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '006_add_processing_progress'
down_revision = '005_add_country_port'
branch_labels = None
depends_on = None


def upgrade():
    """
    添加处理进度跟踪字段到 cruise_orders 表
    用于前端实时显示处理进度
    """
    # 处理阶段: uploading, gemini_parsing, ocr_validating, cross_validating, complete, error
    op.add_column('cruise_orders', sa.Column('processing_stage', sa.String(50), nullable=True))

    # 处理进度百分比 (0-100)
    op.add_column('cruise_orders', sa.Column('processing_progress', sa.Integer(), nullable=True, default=0))

    # 处理状态消息 (用于显示当前正在做什么)
    op.add_column('cruise_orders', sa.Column('processing_message', sa.String(200), nullable=True))

    # PDF页数 (用于显示处理进度)
    op.add_column('cruise_orders', sa.Column('pdf_page_count', sa.Integer(), nullable=True))


def downgrade():
    """
    回滚：删除处理进度跟踪字段
    """
    op.drop_column('cruise_orders', 'pdf_page_count')
    op.drop_column('cruise_orders', 'processing_message')
    op.drop_column('cruise_orders', 'processing_progress')
    op.drop_column('cruise_orders', 'processing_stage')
