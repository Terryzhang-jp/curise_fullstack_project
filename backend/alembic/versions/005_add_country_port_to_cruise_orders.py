"""add country_id and port_id to cruise_orders

Revision ID: 005_add_country_port
Revises: 004_order_repository
Create Date: 2025-11-24

"""
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = '005_add_country_port'
down_revision = '004_order_repository'
branch_labels = None
depends_on = None


def upgrade():
    """
    添加 country_id 和 port_id 字段到 cruise_orders 表
    用于产品匹配功能
    """
    # 添加 country_id 字段
    op.add_column('cruise_orders', sa.Column('country_id', sa.Integer(), nullable=True))

    # 添加 port_id 字段
    op.add_column('cruise_orders', sa.Column('port_id', sa.Integer(), nullable=True))

    # 创建外键约束
    op.create_foreign_key(
        'fk_cruise_orders_country',
        'cruise_orders', 'countries',
        ['country_id'], ['id'],
        ondelete='SET NULL'
    )

    op.create_foreign_key(
        'fk_cruise_orders_port',
        'cruise_orders', 'ports',
        ['port_id'], ['id'],
        ondelete='SET NULL'
    )

    # 创建索引以提高查询性能
    op.create_index('ix_cruise_orders_country_id', 'cruise_orders', ['country_id'])


def downgrade():
    """
    回滚：删除 country_id 和 port_id 字段
    """
    # 删除索引
    op.drop_index('ix_cruise_orders_country_id', 'cruise_orders')

    # 删除外键约束
    op.drop_constraint('fk_cruise_orders_port', 'cruise_orders', type_='foreignkey')
    op.drop_constraint('fk_cruise_orders_country', 'cruise_orders', type_='foreignkey')

    # 删除字段
    op.drop_column('cruise_orders', 'port_id')
    op.drop_column('cruise_orders', 'country_id')
