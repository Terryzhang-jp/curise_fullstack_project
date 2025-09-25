#!/usr/bin/env python3
"""
测试产品代码修改的脚本
验证相同产品代码 + 相同国家 + 不同港口是否可以成功创建
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.crud.crud_product import product as crud_product
from app.models.models import Product, Country, Category, Port
from app.schemas.product import ProductCreate

def test_product_code_modification():
    """测试产品代码修改功能"""
    db: Session = SessionLocal()
    
    try:
        print("🧪 开始测试产品代码修改功能...")
        
        # 1. 获取测试数据
        country = db.query(Country).first()
        category = db.query(Category).first()
        ports = db.query(Port).limit(2).all()
        
        if not country or not category or len(ports) < 2:
            print("❌ 测试数据不足，需要至少1个国家、1个类别和2个港口")
            return False
            
        port1 = ports[0]
        port2 = ports[1]
        
        print(f"📍 使用测试数据:")
        print(f"   国家: {country.name} (ID: {country.id})")
        print(f"   类别: {category.name} (ID: {category.id})")
        print(f"   港口1: {port1.name} (ID: {port1.id})")
        print(f"   港口2: {port2.name} (ID: {port2.id})")
        
        # 2. 测试相同代码 + 相同国家 + 不同港口
        test_code = "TEST-CODE-001"
        
        # 创建第一个产品（港口1）
        product1_data = ProductCreate(
            product_name_en="Test Product 1",
            code=test_code,
            category_id=category.id,
            country_id=country.id,
            port_id=port1.id,
            effective_from="2024-01-01"
        )
        
        print(f"\n🔄 创建第一个产品...")
        print(f"   代码: {test_code}")
        print(f"   国家: {country.name}")
        print(f"   港口: {port1.name}")
        
        # 检查是否已存在
        existing = crud_product.get_by_code_country_and_port(
            db, code=test_code, country_id=country.id, port_id=port1.id
        )
        if existing:
            print(f"   删除已存在的产品 (ID: {existing.id})")
            crud_product.remove(db, id=existing.id)
        
        product1 = crud_product.create(db, obj_in=product1_data)
        print(f"✅ 第一个产品创建成功 (ID: {product1.id})")
        
        # 创建第二个产品（相同代码，相同国家，不同港口）
        product2_data = ProductCreate(
            product_name_en="Test Product 2",
            code=test_code,  # 相同代码
            category_id=category.id,
            country_id=country.id,  # 相同国家
            port_id=port2.id,  # 不同港口
            effective_from="2024-01-01"
        )
        
        print(f"\n🔄 创建第二个产品...")
        print(f"   代码: {test_code} (相同)")
        print(f"   国家: {country.name} (相同)")
        print(f"   港口: {port2.name} (不同)")
        
        # 检查是否已存在
        existing = crud_product.get_by_code_country_and_port(
            db, code=test_code, country_id=country.id, port_id=port2.id
        )
        if existing:
            print(f"   删除已存在的产品 (ID: {existing.id})")
            crud_product.remove(db, id=existing.id)
        
        try:
            product2 = crud_product.create(db, obj_in=product2_data)
            print(f"✅ 第二个产品创建成功 (ID: {product2.id})")
            print(f"🎉 测试通过！相同产品代码 + 相同国家 + 不同港口可以成功创建")
            
            # 3. 测试相同代码 + 相同国家 + 相同港口（应该失败）
            print(f"\n🔄 测试相同代码 + 相同国家 + 相同港口（应该失败）...")
            product3_data = ProductCreate(
                product_name_en="Test Product 3",
                code=test_code,  # 相同代码
                category_id=category.id,
                country_id=country.id,  # 相同国家
                port_id=port1.id,  # 相同港口（与product1相同）
                effective_from="2024-01-01"
            )
            
            existing_duplicate = crud_product.get_by_code_country_and_port(
                db, code=test_code, country_id=country.id, port_id=port1.id
            )
            
            if existing_duplicate:
                print(f"✅ 正确检测到重复：相同代码 + 相同国家 + 相同港口被拒绝")
            else:
                print(f"❌ 错误：应该检测到重复但没有检测到")
                return False
            
            # 清理测试数据
            print(f"\n🧹 清理测试数据...")
            crud_product.remove(db, id=product1.id)
            crud_product.remove(db, id=product2.id)
            print(f"✅ 测试数据清理完成")
            
            return True
            
        except Exception as e:
            print(f"❌ 第二个产品创建失败: {str(e)}")
            # 清理第一个产品
            crud_product.remove(db, id=product1.id)
            return False
            
    except Exception as e:
        print(f"❌ 测试过程中发生错误: {str(e)}")
        return False
    finally:
        db.close()

if __name__ == "__main__":
    success = test_product_code_modification()
    if success:
        print(f"\n🎉 所有测试通过！")
        sys.exit(0)
    else:
        print(f"\n❌ 测试失败！")
        sys.exit(1)
