"""
分析订单仓库产品与数据库产品的匹配情况

检查:
1. Product 表结构和样例数据
2. CruiseOrderItem 提取的数据
3. 匹配可能性分析
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

def main():
    # 连接数据库
    print(f"🔗 Connecting to database...")
    print(f"   ENV: {settings.ENV}")

    engine = create_engine(settings.get_database_url)
    Session = sessionmaker(bind=engine)
    session = Session()

    try:
        # ============ 1. 查看 Product 表数据 ============
        print("\n" + "="*80)
        print("📦 PRODUCT 表分析")
        print("="*80)

        # 统计
        result = session.execute(text("SELECT COUNT(*) FROM products"))
        total_products = result.scalar()
        print(f"\n总产品数: {total_products}")

        # 查看样例数据
        print("\n📋 产品样例数据 (前10条):")
        result = session.execute(text("""
            SELECT
                p.id, p.code, p.product_name_en,
                p.country_id, c.name as country_name,
                p.port_id, pt.name as port_name,
                p.price, p.unit,
                p.effective_from, p.effective_to
            FROM products p
            LEFT JOIN countries c ON p.country_id = c.id
            LEFT JOIN ports pt ON p.port_id = pt.id
            ORDER BY p.id DESC
            LIMIT 10
        """))

        rows = result.fetchall()
        for row in rows:
            print(f"  ID={row[0]}, Code={row[1]}, Name={row[2][:40] if row[2] else 'N/A'}...")
            print(f"    Country: {row[4]} (id={row[3]}), Port: {row[6]} (id={row[5]})")
            print(f"    Price: {row[7]}, Unit: {row[8]}")
            print(f"    Effective: {row[9]} ~ {row[10]}")
            print()

        # 查看有 code 的产品数量
        result = session.execute(text("SELECT COUNT(*) FROM products WHERE code IS NOT NULL AND code != ''"))
        with_code = result.scalar()
        print(f"有产品代码的产品数: {with_code} / {total_products}")

        # 查看国家分布
        print("\n🌍 产品国家分布:")
        result = session.execute(text("""
            SELECT c.name, COUNT(*) as cnt
            FROM products p
            JOIN countries c ON p.country_id = c.id
            GROUP BY c.name
            ORDER BY cnt DESC
        """))
        for row in result.fetchall():
            print(f"  {row[0]}: {row[1]} 个产品")

        # 查看港口分布
        print("\n🚢 产品港口分布:")
        result = session.execute(text("""
            SELECT pt.name, COUNT(*) as cnt
            FROM products p
            LEFT JOIN ports pt ON p.port_id = pt.id
            GROUP BY pt.name
            ORDER BY cnt DESC
            LIMIT 10
        """))
        for row in result.fetchall():
            print(f"  {row[0] or 'NULL'}: {row[1]} 个产品")

        # ============ 2. 查看 CruiseOrderItem 表数据 ============
        print("\n" + "="*80)
        print("📝 CRUISE_ORDER_ITEMS 表分析 (订单仓库提取的数据)")
        print("="*80)

        result = session.execute(text("SELECT COUNT(*) FROM cruise_order_items"))
        total_items = result.scalar()
        print(f"\n总订单项数: {total_items}")

        # 查看样例数据
        print("\n📋 订单项样例数据 (前10条):")
        result = session.execute(text("""
            SELECT
                coi.id, coi.cruise_order_id,
                coi.gemini_product_code, coi.gemini_product_name,
                coi.gemini_quantity, coi.gemini_unit_price,
                co.country_id, co.port_id, co.loading_date
            FROM cruise_order_items coi
            JOIN cruise_orders co ON coi.cruise_order_id = co.id
            ORDER BY coi.id DESC
            LIMIT 10
        """))

        rows = result.fetchall()
        for row in rows:
            print(f"  ID={row[0]}, OrderID={row[1]}")
            print(f"    Gemini Code: {row[2]}")
            print(f"    Gemini Name: {row[3][:50] if row[3] else 'N/A'}...")
            print(f"    Qty: {row[4]}, Price: {row[5]}")
            print(f"    Country ID: {row[6]}, Port ID: {row[7]}, Loading Date: {row[8]}")
            print()

        # 查看有 gemini_product_code 的订单项数量
        result = session.execute(text("""
            SELECT COUNT(*) FROM cruise_order_items
            WHERE gemini_product_code IS NOT NULL AND gemini_product_code != ''
        """))
        with_code = result.scalar()
        print(f"有 Gemini 产品代码的订单项数: {with_code} / {total_items}")

        # ============ 3. 匹配分析 ============
        print("\n" + "="*80)
        print("🔍 匹配分析")
        print("="*80)

        # 尝试匹配: code + country_id
        print("\n📊 匹配方式1: gemini_product_code + country_id")
        result = session.execute(text("""
            SELECT
                COUNT(*) as total,
                COUNT(CASE WHEN p.id IS NOT NULL THEN 1 END) as matched
            FROM cruise_order_items coi
            JOIN cruise_orders co ON coi.cruise_order_id = co.id
            LEFT JOIN products p ON p.code = coi.gemini_product_code AND p.country_id = co.country_id
            WHERE coi.gemini_product_code IS NOT NULL AND coi.gemini_product_code != ''
        """))
        row = result.fetchone()
        print(f"  有代码的订单项: {row[0]}")
        print(f"  匹配成功: {row[1]} ({row[1]/row[0]*100:.1f}% if row[0] > 0 else 0)")

        # 尝试匹配: code + country_id + port_id
        print("\n📊 匹配方式2: gemini_product_code + country_id + port_id")
        result = session.execute(text("""
            SELECT
                COUNT(*) as total,
                COUNT(CASE WHEN p.id IS NOT NULL THEN 1 END) as matched
            FROM cruise_order_items coi
            JOIN cruise_orders co ON coi.cruise_order_id = co.id
            LEFT JOIN products p ON p.code = coi.gemini_product_code
                AND p.country_id = co.country_id
                AND (p.port_id = co.port_id OR p.port_id IS NULL)
            WHERE coi.gemini_product_code IS NOT NULL AND coi.gemini_product_code != ''
        """))
        row = result.fetchone()
        print(f"  有代码的订单项: {row[0]}")
        print(f"  匹配成功: {row[1]} ({row[1]/row[0]*100:.1f}% if row[0] > 0 else 0)")

        # 尝试匹配: code + country_id + port_id + effective_date
        print("\n📊 匹配方式3: code + country_id + port_id + effective_date")
        result = session.execute(text("""
            SELECT
                COUNT(*) as total,
                COUNT(CASE WHEN p.id IS NOT NULL THEN 1 END) as matched
            FROM cruise_order_items coi
            JOIN cruise_orders co ON coi.cruise_order_id = co.id
            LEFT JOIN products p ON p.code = coi.gemini_product_code
                AND p.country_id = co.country_id
                AND (p.port_id = co.port_id OR p.port_id IS NULL)
                AND (p.effective_from IS NULL OR p.effective_from <= co.loading_date)
                AND (p.effective_to IS NULL OR p.effective_to >= co.loading_date)
            WHERE coi.gemini_product_code IS NOT NULL AND coi.gemini_product_code != ''
        """))
        row = result.fetchone()
        print(f"  有代码的订单项: {row[0]}")
        print(f"  匹配成功: {row[1]} ({row[1]/row[0]*100:.1f}% if row[0] > 0 else 0)")

        # 查看未匹配的原因分析
        print("\n❌ 未匹配原因分析:")
        result = session.execute(text("""
            SELECT
                coi.gemini_product_code,
                coi.gemini_product_name,
                co.country_id,
                co.port_id,
                co.loading_date,
                (SELECT COUNT(*) FROM products WHERE code = coi.gemini_product_code) as code_exists,
                (SELECT COUNT(*) FROM products WHERE code = coi.gemini_product_code AND country_id = co.country_id) as code_country_match
            FROM cruise_order_items coi
            JOIN cruise_orders co ON coi.cruise_order_id = co.id
            WHERE coi.gemini_product_code IS NOT NULL
                AND coi.gemini_product_code != ''
                AND NOT EXISTS (
                    SELECT 1 FROM products p
                    WHERE p.code = coi.gemini_product_code AND p.country_id = co.country_id
                )
            LIMIT 10
        """))

        rows = result.fetchall()
        if rows:
            for row in rows:
                print(f"\n  Code: {row[0]}")
                print(f"    Name: {row[1][:50] if row[1] else 'N/A'}...")
                print(f"    Order Country: {row[2]}, Port: {row[3]}, Loading: {row[4]}")
                print(f"    代码存在于DB: {row[5] > 0}, 代码+国家匹配: {row[6] > 0}")
        else:
            print("  没有未匹配的订单项，或者没有数据")

        # 查看订单的country_id和port_id是否有值
        print("\n📊 订单的 country_id 和 port_id 统计:")
        result = session.execute(text("""
            SELECT
                COUNT(*) as total,
                COUNT(country_id) as has_country,
                COUNT(port_id) as has_port
            FROM cruise_orders
        """))
        row = result.fetchone()
        print(f"  总订单数: {row[0]}")
        print(f"  有 country_id: {row[1]}")
        print(f"  有 port_id: {row[2]}")

    finally:
        session.close()
        print("\n✅ 分析完成")

if __name__ == "__main__":
    main()
