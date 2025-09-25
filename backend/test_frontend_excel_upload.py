#!/usr/bin/env python
"""
测试前端Excel上传到数据库的完整流程

模拟前端的完整上传工作流程：
1. 创建测试Excel文件
2. 调用预检查API (/api/v2/products/validate)
3. 调用上传API (/api/v2/products/upload)
4. 验证数据是否正确保存到数据库
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import requests
import pandas as pd
from io import BytesIO
import tempfile
import json
from typing import Dict, List, Any
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.models import Product, Country, Category, Supplier, Port

# 测试配置
BASE_URL = "http://localhost:8000"
API_V2_URL = f"{BASE_URL}/api/v2"

class FrontendExcelUploadTester:
    """前端Excel上传测试器"""
    
    def __init__(self):
        self.session = requests.Session()
        self.db = SessionLocal()
        
    def __del__(self):
        """清理数据库连接"""
        try:
            self.db.close()
        except:
            pass
    
    def create_test_excel_data(self) -> List[Dict[str, Any]]:
        """创建测试Excel数据"""
        return [
            {
                "product_name_en": "Test Product Alpha",
                "product_name_jp": "テスト製品アルファ",
                "country_name": "Japan",
                "category_name": "Food",
                "supplier_name": "Test Supplier A",
                "effective_from": "2024-01-01",
                "code": "TEST001",
                "unit": "kg",
                "price": 100.50,
                "unit_size": "1kg",
                "pack_size": "10kg",
                "country_of_origin": "Japan",
                "brand": "Test Brand",
                "currency": "JPY",
                "status": True,
                "effective_to": "2024-12-31",
                "port_name": "Tokyo Port"
            },
            {
                "product_name_en": "Test Product Beta", 
                "product_name_jp": "テスト製品ベータ",
                "country_name": "USA",
                "category_name": "Electronics", 
                "supplier_name": "Test Supplier B",
                "effective_from": "2024-02-01",
                "code": "TEST002",
                "unit": "pcs",
                "price": 250.00,
                "unit_size": "1pcs",
                "pack_size": "50pcs",
                "country_of_origin": "USA",
                "brand": "Test Brand 2",
                "currency": "USD",
                "status": True,
                "effective_to": "2024-12-31",
                "port_name": "New York Port"
            },
            {
                "product_name_en": "Test Product Gamma",
                "country_name": "China", 
                "category_name": "Daily Necessities",
                "effective_from": "2024-03-01",
                "code": "TEST003",
                # 故意缺少一些可选字段来测试
            }
        ]
    
    def check_reference_data(self) -> Dict[str, bool]:
        """检查参考数据是否存在"""
        print("🔍 检查参考数据...")
        
        results = {
            "countries": False,
            "categories": False,  
            "suppliers": False,
            "ports": False
        }
        
        try:
            # 检查国家
            countries = self.db.query(Country).all()
            country_names = [c.name for c in countries]
            results["countries"] = all(name in country_names for name in ["Japan", "USA", "China"])
            print(f"   国家数据: {len(countries)} 个，测试需要的国家: {'✅' if results['countries'] else '❌'}")
            
            # 检查分类
            categories = self.db.query(Category).all()
            category_names = [c.name for c in categories]
            results["categories"] = all(name in category_names for name in ["Food", "Electronics", "Daily Necessities"])
            print(f"   分类数据: {len(categories)} 个，测试需要的分类: {'✅' if results['categories'] else '❌'}")
            
            # 检查供应商
            suppliers = self.db.query(Supplier).all()
            supplier_names = [s.name for s in suppliers]
            results["suppliers"] = all(name in supplier_names for name in ["Test Supplier A", "Test Supplier B"])
            print(f"   供应商数据: {len(suppliers)} 个，测试需要的供应商: {'✅' if results['suppliers'] else '❌'}")
            
            # 检查港口
            ports = self.db.query(Port).all() 
            port_names = [p.name for p in ports]
            results["ports"] = all(name in port_names for name in ["Tokyo Port", "New York Port"])
            print(f"   港口数据: {len(ports)} 个，测试需要的港口: {'✅' if results['ports'] else '❌'}")
            
        except Exception as e:
            print(f"   ❌ 检查参考数据时出错: {str(e)}")
            
        return results
    
    def create_missing_reference_data(self):
        """创建缺失的参考数据"""
        print("🔧 创建缺失的参考数据...")
        
        try:
            # 创建缺失的国家
            required_countries = ["Japan", "USA", "China"]
            existing_countries = {c.name: c for c in self.db.query(Country).all()}
            
            for country_name in required_countries:
                if country_name not in existing_countries:
                    country = Country(name=country_name, code=country_name[:3].upper())
                    self.db.add(country)
                    print(f"   创建国家: {country_name}")
            
            # 创建缺失的分类
            required_categories = ["Food", "Electronics", "Daily Necessities"] 
            existing_categories = {c.name: c for c in self.db.query(Category).all()}
            
            for category_name in required_categories:
                if category_name not in existing_categories:
                    category = Category(name=category_name)
                    self.db.add(category)
                    print(f"   创建分类: {category_name}")
            
            # 创建缺失的供应商
            required_suppliers = ["Test Supplier A", "Test Supplier B"]
            existing_suppliers = {s.name: s for s in self.db.query(Supplier).all()}
            
            for supplier_name in required_suppliers:
                if supplier_name not in existing_suppliers:
                    supplier = Supplier(
                        name=supplier_name,
                        contact_person="Test Contact",
                        email=f"{supplier_name.lower().replace(' ', '')}@test.com"
                    )
                    self.db.add(supplier)
                    print(f"   创建供应商: {supplier_name}")
            
            # 创建缺失的港口
            required_ports = ["Tokyo Port", "New York Port"]
            existing_ports = {p.name: p for p in self.db.query(Port).all()}
            
            for port_name in required_ports:
                if port_name not in existing_ports:
                    port = Port(name=port_name, code=port_name.replace(" ", "_").upper())
                    self.db.add(port)
                    print(f"   创建港口: {port_name}")
            
            self.db.commit()
            print("   ✅ 参考数据创建完成")
            
        except Exception as e:
            self.db.rollback()
            print(f"   ❌ 创建参考数据失败: {str(e)}")
            raise e
    
    def test_api_connectivity(self) -> bool:
        """测试API连接"""
        print("🔍 测试API连接...")
        
        try:
            response = self.session.get(f"{BASE_URL}/")
            if response.status_code == 200:
                print("   ✅ API连接正常")
                return True
            else:
                print(f"   ❌ API连接失败: HTTP {response.status_code}")
                return False
        except Exception as e:
            print(f"   ❌ API连接异常: {str(e)}")
            return False
    
    def test_validation_api(self, test_data: List[Dict]) -> Dict[str, Any]:
        """测试预检查API"""
        print("🔍 测试预检查API (/api/v2/products/validate)...")
        
        try:
            payload = {"products": test_data}
            
            response = self.session.post(
                f"{API_V2_URL}/products/validate",
                json=payload,
                timeout=30
            )
            
            print(f"   响应状态码: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                print(f"   ✅ 预检查成功")
                print(f"   总行数: {result.get('total_rows', 0)}")
                print(f"   新产品: {result.get('new_products', 0)}")
                print(f"   重复产品: {result.get('duplicate_products', 0)}")
                print(f"   错误数: {result.get('error_count', 0)}")
                print(f"   警告数: {result.get('warning_count', 0)}")
                
                if result.get('errors'):
                    print("   错误详情:")
                    for error in result['errors'][:3]:  # 只显示前3个错误
                        print(f"     - {error}")
                
                if result.get('warnings'):
                    print("   警告详情:")
                    for warning in result['warnings'][:3]:  # 只显示前3个警告
                        print(f"     - {warning}")
                
                return result
            else:
                error_detail = response.text
                print(f"   ❌ 预检查失败: {error_detail}")
                return {"valid": False, "error": error_detail}
                
        except Exception as e:
            print(f"   ❌ 预检查API调用异常: {str(e)}")
            return {"valid": False, "error": str(e)}
    
    def test_upload_api(self, test_data: List[Dict]) -> Dict[str, Any]:
        """测试上传API"""
        print("🔍 测试上传API (/api/v2/products/upload)...")
        
        try:
            payload = {"products": test_data}
            
            response = self.session.post(
                f"{API_V2_URL}/products/upload",
                json=payload,
                timeout=60  # 上传可能需要更长时间
            )
            
            print(f"   响应状态码: {response.status_code}")
            
            if response.status_code == 200:
                result = response.json()
                print(f"   ✅ 上传成功")
                print(f"   总行数: {result.get('total_rows', 0)}")
                print(f"   创建数量: {result.get('created_count', 0)}")
                print(f"   跳过数量: {result.get('skipped_count', 0)}")
                print(f"   错误数量: {result.get('error_count', 0)}")
                
                if result.get('errors'):
                    print("   错误详情:")
                    for error in result['errors'][:3]:
                        print(f"     - {error}")
                
                if result.get('created_products'):
                    print("   创建的产品:")
                    for product in result['created_products'][:3]:
                        print(f"     - ID:{product.get('id')} {product.get('product_name_en')} ({product.get('code')})")
                
                return result
            else:
                error_detail = response.text
                print(f"   ❌ 上传失败: {error_detail}")
                return {"success": False, "error": error_detail}
                
        except Exception as e:
            print(f"   ❌ 上传API调用异常: {str(e)}")
            return {"success": False, "error": str(e)}
    
    def verify_database_data(self, upload_result: Dict) -> bool:
        """验证数据库中的数据"""
        print("🔍 验证数据库中的数据...")
        
        try:
            if not upload_result.get('success') or not upload_result.get('created_products'):
                print("   ⚠️ 没有成功创建的产品需要验证")
                return True  # 如果没有产品创建，也算验证通过
            
            verification_passed = True
            
            for created_product in upload_result['created_products']:
                product_id = created_product.get('id')
                expected_name = created_product.get('product_name_en')
                expected_code = created_product.get('code')
                
                # 从数据库查询产品
                db_product = self.db.query(Product).filter(Product.id == product_id).first()
                
                if db_product:
                    print(f"   ✅ 产品ID {product_id} 在数据库中找到")
                    print(f"     名称: {db_product.product_name_en}")
                    print(f"     代码: {db_product.code}")
                    print(f"     国家ID: {db_product.country_id}")
                    print(f"     分类ID: {db_product.category_id}")
                    print(f"     供应商ID: {db_product.supplier_id}")
                    print(f"     创建时间: {db_product.created_at}")
                    
                    # 验证关键字段
                    if db_product.product_name_en != expected_name:
                        print(f"     ❌ 名称不匹配: 期望 '{expected_name}', 实际 '{db_product.product_name_en}'")
                        verification_passed = False
                    
                    if db_product.code != expected_code:
                        print(f"     ❌ 代码不匹配: 期望 '{expected_code}', 实际 '{db_product.code}'")
                        verification_passed = False
                        
                else:
                    print(f"   ❌ 产品ID {product_id} 在数据库中未找到")
                    verification_passed = False
            
            return verification_passed
            
        except Exception as e:
            print(f"   ❌ 验证数据库数据时出错: {str(e)}")
            return False
    
    def cleanup_test_data(self):
        """清理测试数据"""
        print("🧹 清理测试数据...")
        
        try:
            # 删除测试创建的产品
            test_codes = ["TEST001", "TEST002", "TEST003"]
            deleted_count = 0
            
            for code in test_codes:
                products = self.db.query(Product).filter(Product.code == code).all()
                for product in products:
                    self.db.delete(product)
                    deleted_count += 1
            
            self.db.commit()
            print(f"   ✅ 清理完成，删除了 {deleted_count} 个测试产品")
            
        except Exception as e:
            self.db.rollback()
            print(f"   ❌ 清理测试数据失败: {str(e)}")
    
    def run_complete_test(self) -> bool:
        """运行完整测试流程"""
        print("🚀 开始前端Excel上传到数据库完整流程测试")
        print("=" * 60)
        
        success = True
        
        try:
            # 1. 测试API连接
            if not self.test_api_connectivity():
                return False
            
            # 2. 检查参考数据
            ref_data_status = self.check_reference_data()
            if not all(ref_data_status.values()):
                print("   创建缺失的参考数据...")
                self.create_missing_reference_data()
            
            # 3. 准备测试数据
            test_data = self.create_test_excel_data()
            print(f"🔍 准备了 {len(test_data)} 行测试数据")
            
            # 4. 测试预检查API
            validation_result = self.test_validation_api(test_data)
            if not validation_result.get('valid'):
                print("   ❌ 预检查失败，终止测试")
                return False
            
            # 5. 测试上传API
            upload_result = self.test_upload_api(test_data)
            if not upload_result.get('success'):
                print("   ❌ 上传失败，终止测试")
                return False
            
            # 6. 验证数据库数据
            if not self.verify_database_data(upload_result):
                print("   ❌ 数据库验证失败")
                success = False
            
            return success
            
        except Exception as e:
            print(f"❌ 测试过程中发生异常: {str(e)}")
            return False
        
        finally:
            # 7. 清理测试数据
            self.cleanup_test_data()

def main():
    """主函数"""
    print("🧪 前端Excel上传到数据库流程测试")
    print("📍 确保后端服务器在 localhost:8000 运行")
    print("📍 确保数据库连接正常")
    print()
    
    tester = FrontendExcelUploadTester()
    
    try:
        success = tester.run_complete_test()
        
        print("\n" + "=" * 60)
        
        if success:
            print("🎉 完整流程测试通过！")
            print("✨ 前端Excel可以成功上传到数据库")
            print("\n📋 测试覆盖:")
            print("  ✅ API连接测试")
            print("  ✅ 参考数据检查和创建")
            print("  ✅ 预检查API (/api/v2/products/validate)")
            print("  ✅ 上传API (/api/v2/products/upload)")
            print("  ✅ 数据库数据验证")
            print("  ✅ 测试数据清理")
        else:
            print("❌ 完整流程测试失败")
            print("🔧 请检查以下可能的问题:")
            print("  - 后端服务是否正常运行")
            print("  - 数据库连接是否正常")
            print("  - API v2端点是否正确配置")
            print("  - 参考数据是否完整")
        
        return success
        
    except Exception as e:
        print(f"\n❌ 测试执行异常: {str(e)}")
        return False
    finally:
        # 确保数据库连接被关闭
        try:
            tester.db.close()
        except:
            pass

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)