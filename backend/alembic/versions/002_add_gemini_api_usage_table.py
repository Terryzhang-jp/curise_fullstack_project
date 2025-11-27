"""Add gemini_api_usage table

Revision ID: 002_add_gemini_api_usage
Revises: 001_add_email_config
Create Date: 2025-10-28

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '002_add_gemini_api_usage'
down_revision = '001_add_email_config'
branch_labels = None
depends_on = None


def upgrade():
    """
    创建gemini_api_usage表用于记录Gemini API使用情况
    """
    op.create_table(
        'gemini_api_usage',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=True),
        sa.Column('upload_id', sa.Integer(), nullable=True),
        sa.Column('file_name', sa.String(255), nullable=True),
        sa.Column('request_type', sa.String(50), server_default='pdf_parse', nullable=False),
        sa.Column('model_name', sa.String(100), server_default='gemini-2.5-flash', nullable=False),
        sa.Column('input_tokens', sa.Integer(), server_default='0', nullable=False),
        sa.Column('output_tokens', sa.Integer(), server_default='0', nullable=False),
        sa.Column('total_tokens', sa.Integer(), server_default='0', nullable=False),
        sa.Column('input_cost', sa.Numeric(12, 8), server_default='0.0', nullable=False),
        sa.Column('output_cost', sa.Numeric(12, 8), server_default='0.0', nullable=False),
        sa.Column('total_cost', sa.Numeric(12, 8), server_default='0.0', nullable=False),
        sa.Column('processing_time', sa.Numeric(10, 2), nullable=True),
        sa.Column('pdf_pages', sa.Integer(), nullable=True),
        sa.Column('products_extracted', sa.Integer(), nullable=True),
        sa.Column('status', sa.String(50), server_default='success', nullable=False),
        sa.Column('error_message', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('month_year', sa.String(7), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['upload_id'], ['file_uploads.id'], ondelete='SET NULL'),
    )

    # 创建索引
    op.create_index('ix_gemini_api_usage_id', 'gemini_api_usage', ['id'])
    op.create_index('ix_gemini_api_usage_created_at', 'gemini_api_usage', ['created_at'])
    op.create_index('ix_gemini_api_usage_month_year', 'gemini_api_usage', ['month_year'])


def downgrade():
    """
    删除gemini_api_usage表
    """
    op.drop_index('ix_gemini_api_usage_month_year', table_name='gemini_api_usage')
    op.drop_index('ix_gemini_api_usage_created_at', table_name='gemini_api_usage')
    op.drop_index('ix_gemini_api_usage_id', table_name='gemini_api_usage')
    op.drop_table('gemini_api_usage')
