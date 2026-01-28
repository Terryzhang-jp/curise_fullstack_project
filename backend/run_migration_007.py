#!/usr/bin/env python3
"""
Migration 007: 添加核验状态字段
用于人工核验流程
"""

import os
import sys
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("SUPABASE_DB_URL")

if not DATABASE_URL:
    print("错误: 未找到 SUPABASE_DB_URL 环境变量")
    sys.exit(1)

MIGRATION_SQL = """
-- Migration 007: 添加核验状态字段

-- 核验状态: auto_passed(自动通过), pending(待核验), verified(已核验)
ALTER TABLE cruise_order_items ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) DEFAULT 'pending';

-- 核验来源: gemini, ocr, manual
ALTER TABLE cruise_order_items ADD COLUMN IF NOT EXISTS verification_source VARCHAR(20);

-- 为现有记录设置初始状态
-- 如果没有任何差异，设为 auto_passed
UPDATE cruise_order_items
SET verification_status = 'auto_passed'
WHERE (has_code_mismatch = false OR has_code_mismatch IS NULL)
  AND (has_name_mismatch = false OR has_name_mismatch IS NULL)
  AND (has_quantity_mismatch = false OR has_quantity_mismatch IS NULL)
  AND (has_price_mismatch = false OR has_price_mismatch IS NULL);

-- 如果有差异且已有确认值，设为 verified
UPDATE cruise_order_items
SET verification_status = 'verified'
WHERE (has_code_mismatch = true OR has_name_mismatch = true
       OR has_quantity_mismatch = true OR has_price_mismatch = true)
  AND (confirmed_product_code IS NOT NULL OR confirmed_product_name IS NOT NULL
       OR confirmed_quantity IS NOT NULL OR confirmed_unit_price IS NOT NULL);
"""

def run_migration():
    import psycopg2

    print("=" * 60)
    print("Migration 007: 添加核验状态字段")
    print("=" * 60)

    try:
        print("\n1. 连接数据库...")
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        cursor = conn.cursor()
        print("   ✓ 连接成功")

        print("\n2. 执行迁移 SQL...")
        cursor.execute(MIGRATION_SQL)
        print("   ✓ SQL 执行成功")

        print("\n3. 验证字段...")
        cursor.execute("""
            SELECT column_name, data_type, column_default
            FROM information_schema.columns
            WHERE table_name = 'cruise_order_items'
            AND column_name IN ('verification_status', 'verification_source')
            ORDER BY column_name;
        """)
        columns = cursor.fetchall()
        for col in columns:
            print(f"   ✓ {col[0]}: {col[1]} (default: {col[2]})")

        print("\n4. 统计核验状态...")
        cursor.execute("""
            SELECT verification_status, COUNT(*)
            FROM cruise_order_items
            GROUP BY verification_status;
        """)
        stats = cursor.fetchall()
        for stat in stats:
            print(f"   - {stat[0] or 'NULL'}: {stat[1]} 条")

        cursor.close()
        conn.close()

        print("\n" + "=" * 60)
        print("迁移完成!")
        print("=" * 60)

    except Exception as e:
        print(f"\n❌ 迁移失败: {e}")
        sys.exit(1)

if __name__ == "__main__":
    run_migration()
