"""
直接运行数据库迁移 - 添加 country_id 和 port_id 字段
"""
import os
import sys

# 添加项目路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine, text
from app.core.config import settings

def run_migration():
    """执行迁移"""
    # 获取数据库URL
    database_url = settings.SQLALCHEMY_DATABASE_URI
    print(f"Connecting to database...")

    engine = create_engine(database_url)

    with engine.connect() as conn:
        # 检查字段是否已存在
        result = conn.execute(text("""
            SELECT column_name
            FROM information_schema.columns
            WHERE table_name = 'cruise_orders'
            AND column_name IN ('country_id', 'port_id')
        """))
        existing_columns = [row[0] for row in result]

        if 'country_id' in existing_columns and 'port_id' in existing_columns:
            print("Fields already exist. Migration skipped.")
            return

        # 添加 country_id 字段
        if 'country_id' not in existing_columns:
            print("Adding country_id column...")
            conn.execute(text("""
                ALTER TABLE cruise_orders
                ADD COLUMN country_id INTEGER REFERENCES countries(id) ON DELETE SET NULL
            """))
            print("  ✓ country_id added")

        # 添加 port_id 字段
        if 'port_id' not in existing_columns:
            print("Adding port_id column...")
            conn.execute(text("""
                ALTER TABLE cruise_orders
                ADD COLUMN port_id INTEGER REFERENCES ports(id) ON DELETE SET NULL
            """))
            print("  ✓ port_id added")

        # 创建索引
        print("Creating index on country_id...")
        conn.execute(text("""
            CREATE INDEX IF NOT EXISTS ix_cruise_orders_country_id
            ON cruise_orders(country_id)
        """))
        print("  ✓ Index created")

        conn.commit()
        print("\n✅ Migration completed successfully!")

if __name__ == "__main__":
    run_migration()
