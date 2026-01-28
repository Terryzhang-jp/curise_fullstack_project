"""Expand cruise_orders field lengths to accommodate longer values

Revision ID: 008_expand_fields
Revises: 007_add_auto_process_fields
Create Date: 2025-12-02

问题背景:
- Gemini 解析返回的 currency 值如 'S-US Dollar' (11字符) 超过了 VARCHAR(10) 限制
- ship_code 值如 'SL-0650 PRDA LOC ADD-ON BANGKOK LG' 可能超过 VARCHAR(50)
- port_code 值可能超过 VARCHAR(10)

修复方案:
- currency: VARCHAR(10) -> VARCHAR(50)
- ship_code: VARCHAR(50) -> VARCHAR(200)
- port_code: VARCHAR(10) -> VARCHAR(50)
- order_type: VARCHAR(10) -> VARCHAR(50)
"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '008_expand_fields'
down_revision = '007_add_auto_process_fields'
branch_labels = None
depends_on = None


def upgrade():
    # 扩大 currency 字段: VARCHAR(10) -> VARCHAR(50)
    op.alter_column('cruise_orders', 'currency',
                    existing_type=sa.String(10),
                    type_=sa.String(50),
                    existing_nullable=True)

    # 扩大 ship_code 字段: VARCHAR(50) -> VARCHAR(200)
    op.alter_column('cruise_orders', 'ship_code',
                    existing_type=sa.String(50),
                    type_=sa.String(200),
                    existing_nullable=True)

    # 扩大 port_code 字段: VARCHAR(10) -> VARCHAR(50)
    op.alter_column('cruise_orders', 'port_code',
                    existing_type=sa.String(10),
                    type_=sa.String(50),
                    existing_nullable=True)

    # 扩大 order_type 字段: VARCHAR(10) -> VARCHAR(50)
    op.alter_column('cruise_orders', 'order_type',
                    existing_type=sa.String(10),
                    type_=sa.String(50),
                    existing_nullable=True)


def downgrade():
    # 恢复 currency 字段: VARCHAR(50) -> VARCHAR(10)
    op.alter_column('cruise_orders', 'currency',
                    existing_type=sa.String(50),
                    type_=sa.String(10),
                    existing_nullable=True)

    # 恢复 ship_code 字段: VARCHAR(200) -> VARCHAR(50)
    op.alter_column('cruise_orders', 'ship_code',
                    existing_type=sa.String(200),
                    type_=sa.String(50),
                    existing_nullable=True)

    # 恢复 port_code 字段: VARCHAR(50) -> VARCHAR(10)
    op.alter_column('cruise_orders', 'port_code',
                    existing_type=sa.String(50),
                    type_=sa.String(10),
                    existing_nullable=True)

    # 恢复 order_type 字段: VARCHAR(50) -> VARCHAR(10)
    op.alter_column('cruise_orders', 'order_type',
                    existing_type=sa.String(50),
                    type_=sa.String(10),
                    existing_nullable=True)
