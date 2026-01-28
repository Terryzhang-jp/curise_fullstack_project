#!/usr/bin/env python3
"""
Migration 008: 扩大 cruise_orders 表字段长度

问题背景:
- Gemini 解析返回的 currency 值如 'S-US Dollar' (11字符) 超过了 VARCHAR(10) 限制
- ship_code 值如 'SL-0650 PRDA LOC ADD-ON BANGKOK LG' 可能超过 VARCHAR(50)

修复方案:
- currency: VARCHAR(10) -> VARCHAR(50)
- ship_code: VARCHAR(50) -> VARCHAR(200)
- port_code: VARCHAR(10) -> VARCHAR(50)
- order_type: VARCHAR(10) -> VARCHAR(50)
"""

import os
import sys
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("SUPABASE_DB_URL")

if not DATABASE_URL:
    print("错误: 未找到 SUPABASE_DB_URL 环境变量")
    sys.exit(1)


def check_column_types(cursor):
    """检查当前字段类型"""
    query = """
    SELECT column_name, character_maximum_length
    FROM information_schema.columns
    WHERE table_name = 'cruise_orders'
    AND column_name IN ('currency', 'ship_code', 'port_code', 'order_type')
    ORDER BY column_name;
    """
    cursor.execute(query)
    print("   字段长度:")
    for row in cursor.fetchall():
        print(f"   - {row[0]}: VARCHAR({row[1]})")


def run_migration():
    import psycopg2

    print("=" * 60)
    print("Migration 008: 扩大 cruise_orders 表字段长度")
    print("=" * 60)

    try:
        print("\n1. 连接数据库...")
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        cursor = conn.cursor()
        print("   ✓ 连接成功")

        print("\n2. 迁移前状态:")
        check_column_types(cursor)

        print("\n3. 执行字段扩展...")

        # 逐条执行 ALTER 语句
        statements = [
            ("currency", "ALTER TABLE cruise_orders ALTER COLUMN currency TYPE VARCHAR(50)"),
            ("ship_code", "ALTER TABLE cruise_orders ALTER COLUMN ship_code TYPE VARCHAR(200)"),
            ("port_code", "ALTER TABLE cruise_orders ALTER COLUMN port_code TYPE VARCHAR(50)"),
            ("order_type", "ALTER TABLE cruise_orders ALTER COLUMN order_type TYPE VARCHAR(50)"),
        ]

        for field, sql in statements:
            try:
                cursor.execute(sql)
                print(f"   ✓ {field} 字段已扩展")
            except Exception as e:
                print(f"   ✗ {field} 字段扩展失败: {e}")

        print("\n4. 迁移后状态:")
        check_column_types(cursor)

        cursor.close()
        conn.close()

        print("\n" + "=" * 60)
        print("迁移完成! 现在可以重新上传订单了。")
        print("=" * 60)

    except Exception as e:
        print(f"\n❌ 迁移失败: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


if __name__ == "__main__":
    run_migration()
