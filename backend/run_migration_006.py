#!/usr/bin/env python3
"""
Migration 006: 添加处理进度跟踪字段
直接连接 Supabase 执行 SQL 迁移
"""

import os
import sys
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# 获取数据库连接URL
DATABASE_URL = os.getenv("SUPABASE_DB_URL")

if not DATABASE_URL:
    print("错误: 未找到 SUPABASE_DB_URL 环境变量")
    print("请确保 .env 文件中配置了 SUPABASE_DB_URL")
    sys.exit(1)

# 迁移SQL
MIGRATION_SQL = """
-- Migration 006: 添加处理进度跟踪字段
-- 用于前端实时显示订单处理进度

-- 处理阶段: uploading, gemini_parsing, ocr_validating, cross_validating, complete, error
ALTER TABLE cruise_orders ADD COLUMN IF NOT EXISTS processing_stage VARCHAR(50);

-- 处理进度百分比 (0-100)
ALTER TABLE cruise_orders ADD COLUMN IF NOT EXISTS processing_progress INTEGER DEFAULT 0;

-- 处理状态消息 (用于显示当前正在做什么)
ALTER TABLE cruise_orders ADD COLUMN IF NOT EXISTS processing_message VARCHAR(200);

-- PDF页数 (用于显示处理进度)
ALTER TABLE cruise_orders ADD COLUMN IF NOT EXISTS pdf_page_count INTEGER;
"""

def run_migration():
    """执行迁移"""
    import psycopg2

    print("=" * 50)
    print("Migration 006: 添加处理进度跟踪字段")
    print("=" * 50)

    try:
        # 连接数据库
        print("\n1. 连接 Supabase 数据库...")
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        cursor = conn.cursor()
        print("   ✓ 连接成功")

        # 执行迁移
        print("\n2. 执行迁移 SQL...")
        cursor.execute(MIGRATION_SQL)
        print("   ✓ SQL 执行成功")

        # 验证字段是否添加成功
        print("\n3. 验证字段...")
        cursor.execute("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'cruise_orders'
            AND column_name IN ('processing_stage', 'processing_progress', 'processing_message', 'pdf_page_count')
            ORDER BY column_name;
        """)
        columns = cursor.fetchall()

        if len(columns) == 4:
            print("   ✓ 所有字段已添加成功:")
            for col in columns:
                print(f"     - {col[0]}: {col[1]} (nullable: {col[2]})")
        else:
            print(f"   ⚠ 只找到 {len(columns)}/4 个字段")
            for col in columns:
                print(f"     - {col[0]}: {col[1]}")

        # 关闭连接
        cursor.close()
        conn.close()

        print("\n" + "=" * 50)
        print("迁移完成!")
        print("=" * 50)

    except Exception as e:
        print(f"\n❌ 迁移失败: {e}")
        sys.exit(1)

if __name__ == "__main__":
    run_migration()
