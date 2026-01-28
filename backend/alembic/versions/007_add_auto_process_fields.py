"""add auto process fields for inquiry excel generation

Revision ID: 007_add_auto_process
Revises: 006_add_processing_progress
Create Date: 2025-11-30

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '007_add_auto_process'
down_revision = '006_add_processing_progress'
branch_labels = None
depends_on = None


def upgrade():
    """
    添加自动处理功能字段到 cruise_orders 表
    用于核验完成后自动生成询价单Excel并上传到Supabase Storage
    """
    # 自动处理状态: pending, processing, completed, failed
    op.add_column('cruise_orders', sa.Column('auto_process_status', sa.String(30), nullable=True))

    # 自动处理开始时间
    op.add_column('cruise_orders', sa.Column('auto_process_started_at', sa.DateTime(timezone=True), nullable=True))

    # 自动处理完成时间
    op.add_column('cruise_orders', sa.Column('auto_process_completed_at', sa.DateTime(timezone=True), nullable=True))

    # 自动处理错误信息
    op.add_column('cruise_orders', sa.Column('auto_process_error', sa.Text(), nullable=True))

    # 自动处理结果 (JSON格式存储生成的文件信息)
    op.add_column('cruise_orders', sa.Column('auto_process_result', sa.JSON(), nullable=True))

    # 创建索引以优化查询
    op.create_index('ix_cruise_orders_auto_process_status', 'cruise_orders', ['auto_process_status'])


def downgrade():
    """
    回滚：删除自动处理功能字段
    """
    op.drop_index('ix_cruise_orders_auto_process_status', table_name='cruise_orders')
    op.drop_column('cruise_orders', 'auto_process_result')
    op.drop_column('cruise_orders', 'auto_process_error')
    op.drop_column('cruise_orders', 'auto_process_completed_at')
    op.drop_column('cruise_orders', 'auto_process_started_at')
    op.drop_column('cruise_orders', 'auto_process_status')
