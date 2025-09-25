#!/usr/bin/env python3
"""
测试简化导入API
测试流程：
1. 创建测试分类数据
2. 通过API导入
3. 验证导入结果
4. 删除测试数据
"""

import requests
import json
import time
from datetime import datetime

BASE_URL = "http://localhost:8000"
API_V3_URL = f"{BASE_URL}/api/v3/simple-import"

def test_simplified_import():
    """测试简化导入API"""
    
    print("=" * 60)
    print("测试简化导入API")
    print("=" * 60)
    print(f"时间: {datetime.now()}")
    print(f"API地址: {API_V3_URL}")
    print()
    
    # 1. 准备测试数据
    print("1. 准备测试分类数据...")
    test_categories = [
        {
            "product_name_en": "Test Category Product 1",
            "product_name_jp": "テスト分类商品1", 
            "code": "TEST_CAT_001",
            "country_id": 8,   # CHINA
            "category_id": 13, # DAIRY
            "supplier_id": 1,  # ㈲田浦中央食品
            "port_id": 19,     # 横浜 大さん橋
            "unit": "piece",
            "price": 100.50,
            "unit_size": "1kg",
            "pack_size": "10 pieces",
            "country_of_origin": "Test Country",
            "brand": "Test Brand",
            "currency": "USD",
            "status": True
        },
        {
            "product_name_en": "Test Category Product 2",
            "product_name_jp": "テスト分类商品2",
            "code": "TEST_CAT_002", 
            "country_id": 9,   # JAPAN
            "category_id": 14, # PRODUCE
            "supplier_id": 3,  # 株式会社三祐
            "port_id": 20,     # 神戸
            "unit": "kg",
            "price": 25.75,
            "unit_size": "500g",
            "pack_size": "20 pieces",
            "country_of_origin": "Test Country",
            "brand": "Test Brand 2",
            "currency": "USD",
            "status": True
        }
    ]
    
    print(f"   准备了 {len(test_categories)} 个测试产品")
    for i, product in enumerate(test_categories, 1):
        print(f"   {i}. {product['product_name_en']} (代码: {product['code']})")
    print()
    
    # 2. 发送导入请求
    print("2. 发送导入请求...")
    import_data = {
        "products": test_categories,
        "import_mode": "insert_only",
        "batch_size": 2
    }
    
    try:
        response = requests.post(f"{API_V3_URL}/products", json=import_data)
        print(f"   响应状态码: {response.status_code}")
        
        if response.status_code != 200:
            print(f"   错误响应: {response.text}")
            return False
            
        import_result = response.json()
        print(f"   导入ID: {import_result['import_id']}")
        print(f"   总数量: {import_result['total']}")
        print(f"   状态URL: {import_result['status_url']}")
        print()
        
        import_id = import_result['import_id']
        
    except Exception as e:
        print(f"   导入请求失败: {str(e)}")
        return False
    
    # 3. 监控导入进度
    print("3. 监控导入进度...")
    max_attempts = 30  # 最多等待30秒
    attempt = 0
    
    while attempt < max_attempts:
        try:
            status_response = requests.get(f"{API_V3_URL}/status/{import_id}")
            
            if status_response.status_code != 200:
                print(f"   状态查询失败: {status_response.status_code}")
                break
                
            status_data = status_response.json()
            status = status_data.get('status', 'unknown')
            progress = status_data.get('progress', 0)
            message = status_data.get('message', '')
            
            print(f"   [{attempt+1:2d}/30] 状态: {status}, 进度: {progress}%, 消息: {message}")
            
            if status in ['completed', 'completed_with_errors', 'failed']:
                print()
                print("   导入完成详情:")
                print(f"   - 最终状态: {status}")
                print(f"   - 总数量: {status_data.get('total', 0)}")
                print(f"   - 已处理: {status_data.get('processed', 0)}")
                print(f"   - 成功: {status_data.get('successful', 0)}")
                print(f"   - 失败: {status_data.get('failed', 0)}")
                
                errors = status_data.get('errors', [])
                if errors:
                    print(f"   - 错误列表 ({len(errors)} 个):")
                    for i, error in enumerate(errors[:5], 1):  # 只显示前5个错误
                        print(f"     {i}. {error}")
                    if len(errors) > 5:
                        print(f"     ... 还有 {len(errors)-5} 个错误")
                
                success = status == 'completed'
                break
                
        except Exception as e:
            print(f"   状态查询异常: {str(e)}")
            break
            
        attempt += 1
        time.sleep(1)
    else:
        print("   导入超时")
        success = False
    
    print()
    
    # 4. 验证导入结果 (查询数据库)
    print("4. 验证导入结果...")
    try:
        # 通过API查询产品是否存在
        for product in test_categories:
            search_response = requests.get(
                f"{BASE_URL}/api/v1/products", 
                params={"search": product['code']}
            )
            
            if search_response.status_code == 200:
                search_data = search_response.json()
                # 处理不同的响应格式
                products_list = search_data if isinstance(search_data, list) else search_data.get('data', search_data.get('results', []))
                found = any(p.get('code') == product['code'] for p in products_list)
                print(f"   产品 {product['code']}: {'✅ 找到' if found else '❌ 未找到'}")
            else:
                print(f"   产品 {product['code']}: 查询失败 ({search_response.status_code})")
                
    except Exception as e:
        print(f"   验证查询失败: {str(e)}")
    
    print()
    
    # 5. 清理测试数据
    print("5. 清理测试数据...")
    
    # 这里需要通过数据库直接删除，因为API可能没有删除功能
    try:
        import sys
        import os
        sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))
        
        from app.db.session import SessionLocal
        from app.models.models import Product
        
        db = SessionLocal()
        try:
            # 删除测试产品
            deleted_count = 0
            for product in test_categories:
                result = db.query(Product).filter(
                    Product.code == product['code']
                ).delete()
                deleted_count += result
            
            db.commit()
            print(f"   成功删除 {deleted_count} 个测试产品")
            
        except Exception as e:
            db.rollback()
            print(f"   删除失败: {str(e)}")
        finally:
            db.close()
            
    except Exception as e:
        print(f"   清理数据异常: {str(e)}")
    
    print()
    print("=" * 60)
    print("测试完成")
    print("=" * 60)
    
    return True

if __name__ == "__main__":
    test_simplified_import()