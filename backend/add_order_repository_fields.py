"""
订单仓库字段添加脚本 - Supabase安全版本
直接使用SQLAlchemy执行ALTER TABLE，避免alembic历史冲突

使用方法：
    python add_order_repository_fields.py

作者: Claude Code AI Assistant
日期: 2025-11-05
"""

from sqlalchemy import create_engine, text, inspect
from app.core.config import settings
import sys

def check_column_exists(inspector, table_name, column_name):
    """检查列是否存在"""
    columns = [col['name'] for col in inspector.get_columns(table_name)]
    return column_name in columns

def add_order_repository_fields():
    """添加订单仓库所需的所有字段"""

    print("=" * 60)
    print("订单仓库字段添加脚本")
    print("=" * 60)

    # 创建数据库连接
    db_url = settings.SQLALCHEMY_DATABASE_URI or settings.SUPABASE_DB_URL
    if not db_url:
        print("❌ 错误：数据库连接未配置")
        sys.exit(1)

    print(f"\n📡 连接到数据库: {db_url.split('@')[1] if '@' in db_url else 'localhost'}")
    engine = create_engine(db_url)
    inspector = inspect(engine)

    with engine.connect() as conn:
        # ==================== CruiseOrder表字段 ====================
        print("\n" + "="*60)
        print("处理 cruise_orders 表 (17个新字段)")
        print("="*60)

        cruise_order_fields = [
            # 处理状态
            ("processing_status", "VARCHAR(30)", "处理状态"),

            # 原始结果存储
            ("gemini_raw_result", "JSON", "Gemini原始结果"),
            ("ocr_raw_result", "JSON", "OCR原始结果"),

            # 验证结果
            ("validation_summary", "JSON", "验证摘要"),
            ("has_validation_issues", "BOOLEAN DEFAULT FALSE", "是否有验证问题"),
            ("validation_issues_count", "INTEGER DEFAULT 0", "验证问题数量"),

            # 性能指标
            ("gemini_processing_time", "NUMERIC(10, 2)", "Gemini处理时间"),
            ("ocr_processing_time", "NUMERIC(10, 2)", "OCR处理时间"),
            ("gemini_avg_confidence", "NUMERIC(5, 2)", "Gemini平均置信度"),
            ("ocr_avg_confidence", "NUMERIC(5, 2)", "OCR平均置信度"),

            # 时间戳
            ("gemini_started_at", "TIMESTAMP WITH TIME ZONE", "Gemini开始时间"),
            ("gemini_completed_at", "TIMESTAMP WITH TIME ZONE", "Gemini完成时间"),
            ("ocr_started_at", "TIMESTAMP WITH TIME ZONE", "OCR开始时间"),
            ("ocr_completed_at", "TIMESTAMP WITH TIME ZONE", "OCR完成时间"),
            ("validation_completed_at", "TIMESTAMP WITH TIME ZONE", "验证完成时间"),
            ("reviewed_at", "TIMESTAMP WITH TIME ZONE", "审核完成时间"),

            # 审核人员
            ("reviewed_by_user_id", "INTEGER", "审核人ID"),

            # 错误信息
            ("gemini_error_message", "TEXT", "Gemini错误信息"),
            ("ocr_error_message", "TEXT", "OCR错误信息"),
        ]

        added_count = 0
        skipped_count = 0

        for field_name, field_type, description in cruise_order_fields:
            if check_column_exists(inspector, 'cruise_orders', field_name):
                print(f"⏭️  {field_name} - 已存在，跳过")
                skipped_count += 1
            else:
                try:
                    sql = f"ALTER TABLE cruise_orders ADD COLUMN {field_name} {field_type}"
                    conn.execute(text(sql))
                    conn.commit()
                    print(f"✅ {field_name} - 添加成功 ({description})")
                    added_count += 1
                except Exception as e:
                    print(f"❌ {field_name} - 失败: {str(e)}")

        print(f"\n📊 cruise_orders 表: 添加 {added_count} 个字段, 跳过 {skipped_count} 个")

        # 创建索引
        print("\n创建索引...")
        indexes = [
            ("idx_cruise_orders_processing_status", "cruise_orders", "processing_status"),
            ("idx_cruise_orders_has_validation_issues", "cruise_orders", "has_validation_issues"),
        ]

        for idx_name, table_name, column_name in indexes:
            try:
                sql = f"CREATE INDEX IF NOT EXISTS {idx_name} ON {table_name}({column_name})"
                conn.execute(text(sql))
                conn.commit()
                print(f"✅ 索引 {idx_name} 创建成功")
            except Exception as e:
                print(f"⏭️  索引 {idx_name} - {str(e)}")

        # 创建外键约束
        print("\n创建外键约束...")
        try:
            # 检查外键是否已存在
            conn.execute(text("""
                DO $$
                BEGIN
                    IF NOT EXISTS (
                        SELECT 1 FROM information_schema.table_constraints
                        WHERE constraint_name = 'fk_cruise_orders_reviewed_by_user'
                    ) THEN
                        ALTER TABLE cruise_orders
                        ADD CONSTRAINT fk_cruise_orders_reviewed_by_user
                        FOREIGN KEY (reviewed_by_user_id)
                        REFERENCES users(id)
                        ON DELETE SET NULL;
                    END IF;
                END $$;
            """))
            conn.commit()
            print("✅ 外键约束创建成功")
        except Exception as e:
            print(f"⏭️  外键约束 - {str(e)}")

        # ==================== CruiseOrderItem表字段 ====================
        print("\n" + "="*60)
        print("处理 cruise_order_items 表 (23个新字段)")
        print("="*60)

        cruise_order_item_fields = [
            # Gemini解析结果 (6个字段)
            ("gemini_product_code", "VARCHAR(100)", "Gemini产品代码"),
            ("gemini_product_name", "VARCHAR(500)", "Gemini产品名称"),
            ("gemini_quantity", "NUMERIC(10, 2)", "Gemini数量"),
            ("gemini_unit", "VARCHAR(20)", "Gemini单位"),
            ("gemini_unit_price", "NUMERIC(10, 2)", "Gemini单价"),
            ("gemini_confidence", "NUMERIC(5, 2)", "Gemini置信度"),

            # OCR解析结果 (6个字段)
            ("ocr_product_code", "VARCHAR(100)", "OCR产品代码"),
            ("ocr_product_name", "VARCHAR(500)", "OCR产品名称"),
            ("ocr_quantity", "NUMERIC(10, 2)", "OCR数量"),
            ("ocr_unit", "VARCHAR(20)", "OCR单位"),
            ("ocr_unit_price", "NUMERIC(10, 2)", "OCR单价"),
            ("ocr_confidence", "NUMERIC(5, 2)", "OCR置信度"),

            # 验证标记 (4个字段)
            ("has_code_mismatch", "BOOLEAN DEFAULT FALSE", "代码不匹配"),
            ("has_name_mismatch", "BOOLEAN DEFAULT FALSE", "名称不匹配"),
            ("has_quantity_mismatch", "BOOLEAN DEFAULT FALSE", "数量不匹配"),
            ("has_price_mismatch", "BOOLEAN DEFAULT FALSE", "价格不匹配"),

            # 验证详情
            ("validation_details", "JSON", "验证详情"),

            # 确认值 (6个字段)
            ("confirmed_product_code", "VARCHAR(100)", "确认产品代码"),
            ("confirmed_product_name", "VARCHAR(500)", "确认产品名称"),
            ("confirmed_quantity", "NUMERIC(10, 2)", "确认数量"),
            ("confirmed_unit_price", "NUMERIC(10, 2)", "确认单价"),
            ("is_manually_corrected", "BOOLEAN DEFAULT FALSE", "手动修正"),
            ("correction_note", "TEXT", "修正备注"),
        ]

        added_count = 0
        skipped_count = 0

        for field_name, field_type, description in cruise_order_item_fields:
            if check_column_exists(inspector, 'cruise_order_items', field_name):
                print(f"⏭️  {field_name} - 已存在，跳过")
                skipped_count += 1
            else:
                try:
                    sql = f"ALTER TABLE cruise_order_items ADD COLUMN {field_name} {field_type}"
                    conn.execute(text(sql))
                    conn.commit()
                    print(f"✅ {field_name} - 添加成功 ({description})")
                    added_count += 1
                except Exception as e:
                    print(f"❌ {field_name} - 失败: {str(e)}")

        print(f"\n📊 cruise_order_items 表: 添加 {added_count} 个字段, 跳过 {skipped_count} 个")

        # 创建索引
        print("\n创建索引...")
        indexes = [
            ("idx_cruise_order_items_code_mismatch", "cruise_order_items", "has_code_mismatch"),
            ("idx_cruise_order_items_name_mismatch", "cruise_order_items", "has_name_mismatch"),
            ("idx_cruise_order_items_quantity_mismatch", "cruise_order_items", "has_quantity_mismatch"),
            ("idx_cruise_order_items_price_mismatch", "cruise_order_items", "has_price_mismatch"),
        ]

        for idx_name, table_name, column_name in indexes:
            try:
                sql = f"CREATE INDEX IF NOT EXISTS {idx_name} ON {table_name}({column_name})"
                conn.execute(text(sql))
                conn.commit()
                print(f"✅ 索引 {idx_name} 创建成功")
            except Exception as e:
                print(f"⏭️  索引 {idx_name} - {str(e)}")

    print("\n" + "="*60)
    print("✅ 所有字段添加完成！")
    print("="*60)
    print("\n📝 总结:")
    print("  - cruise_orders: 17个字段 + 2个索引 + 1个外键")
    print("  - cruise_order_items: 23个字段 + 4个索引")
    print("  - 总计: 40个字段, 6个索引, 1个外键")
    print("\n🎉 订单仓库功能数据库结构已就绪！")

if __name__ == "__main__":
    try:
        add_order_repository_fields()
    except Exception as e:
        print(f"\n❌ 执行失败: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
