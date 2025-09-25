#!/usr/bin/env python
"""V3导入功能诊断脚本"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import requests
import json
from app.core.config import settings
from app.db.session import SessionLocal, engine
from app.services.validation.data_import_service import DataImportService
from sqlalchemy.orm import Session

def test_v3_import_diagnosis():
    """诊断V3导入功能"""
    print("=" * 60)
    print("V3导入功能诊断")
    print("=" * 60)
    
    # 1. 检查数据库连接
    print("\n1. 检查数据库连接...")
    try:
        with engine.connect() as conn:
            print("✅ 数据库连接正常")
    except Exception as e:
        print(f"❌ 数据库连接失败: {e}")
        return False
    
    # 2. 检查API v3端点
    print("\n2. 检查API v3端点...")
    base_url = settings.get_database_url  # 这里应该是API URL，先用数据库URL测试连接
    
    # 检查API v3导入端点是否存在
    try:
        # 这需要后端运行，如果没运行会失败
        api_url = "http://localhost:8000/api/v3/import/modes"
        response = requests.get(api_url, timeout=5)
        if response.status_code == 200:
            print("✅ API v3导入端点可访问")
            print(f"   支持的导入模式: {len(response.json().get('import_modes', []))}")
        else:
            print(f"❌ API端点响应异常: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"⚠️  无法访问API端点 (后端可能未运行): {e}")
    
    # 3. 检查DataImportService
    print("\n3. 检查DataImportService...")
    try:
        db = SessionLocal()
        service = DataImportService(db)
        
        # 检查服务是否正确初始化
        print("✅ DataImportService初始化成功")
        
        # 检查支持的表
        supported_tables = service.get_supported_tables()
        print(f"   支持的表数量: {len(supported_tables)}")
        print(f"   支持的表: {', '.join(supported_tables[:5])}{'...' if len(supported_tables) > 5 else ''}")
        
        db.close()
    except Exception as e:
        print(f"❌ DataImportService初始化失败: {e}")
        return False
    
    # 4. 检查UploadValidationService依赖
    print("\n4. 检查UploadValidationService...")
    try:
        from app.services.validation.upload_validation_service import UploadValidationService
        db = SessionLocal()
        validation_service = UploadValidationService(db)
        print("✅ UploadValidationService初始化成功")
        db.close()
    except Exception as e:
        print(f"❌ UploadValidationService初始化失败: {e}")
        return False
    
    # 5. 检查验证管道依赖
    print("\n5. 检查验证管道依赖...")
    try:
        from app.validators import UploadPipeline, ConfigManager, PipelineConfig, ValidationLevel
        print("✅ 验证管道依赖导入成功")
    except Exception as e:
        print(f"❌ 验证管道依赖导入失败: {e}")
        print("   这可能是导入失败的主要原因！")
        return False
    
    # 6. 模拟导入流程测试
    print("\n6. 模拟导入流程测试...")
    try:
        db = SessionLocal()
        service = DataImportService(db)
        
        # 创建测试数据
        test_data = [
            {
                "product_name_en": "Test Product V3",
                "country_name": "China", 
                "category_name": "Food",
                "supplier_name": "Test Supplier",
                "effective_from": "2025-01-01"
            }
        ]
        
        # 测试验证数据导入（不实际导入）
        from app.services.validation.data_import_service import ImportMode
        result = service.import_validated_data(
            test_data, 
            "products", 
            ImportMode.INSERT_ONLY,
            dry_run=True  # 仅测试，不实际导入
        )
        
        if result.success:
            print("✅ 模拟导入测试通过")
        else:
            print(f"❌ 模拟导入测试失败: {result.errors}")
            return False
        
        db.close()
    except Exception as e:
        print(f"❌ 模拟导入测试异常: {e}")
        return False
    
    print("\n" + "=" * 60)
    print("诊断完成！")
    return True

def diagnose_common_issues():
    """诊断常见问题"""
    print("\n🔍 常见问题诊断:")
    
    issues_found = []
    
    # 检查1: 事务管理
    print("\n📋 检查事务管理...")
    try:
        with SessionLocal() as db:
            # 检查是否自动提交
            print(f"   autocommit设置: {db.autocommit}")
            print(f"   autoflush设置: {db.autoflush}")
            if db.autocommit:
                issues_found.append("❌ 数据库设置了autocommit=True，可能影响事务管理")
            else:
                print("   ✅ 事务管理配置正常")
    except Exception as e:
        issues_found.append(f"❌ 无法检查事务管理: {e}")
    
    # 检查2: 导入模式映射
    print("\n📋 检查导入模式...")
    try:
        from app.services.validation.data_import_service import ImportMode
        modes = {mode.value for mode in ImportMode}
        expected_modes = {"insert_only", "update_only", "upsert", "replace", "skip_duplicates"}
        if modes == expected_modes:
            print("   ✅ 导入模式定义正确")
        else:
            issues_found.append(f"❌ 导入模式不匹配: 期望 {expected_modes}, 实际 {modes}")
    except Exception as e:
        issues_found.append(f"❌ 无法检查导入模式: {e}")
    
    # 检查3: 数据验证管道
    print("\n📋 检查数据验证管道...")
    try:
        from app.validators import UploadPipeline
        print("   ✅ 验证管道可用")
    except Exception as e:
        issues_found.append(f"❌ 验证管道不可用: {e}")
    
    if issues_found:
        print(f"\n🚨 发现 {len(issues_found)} 个问题:")
        for issue in issues_found:
            print(f"   {issue}")
    else:
        print("\n✅ 未发现明显问题")
    
    return len(issues_found) == 0

def main():
    """主函数"""
    print("🔍 开始V3导入功能诊断...\n")
    
    # 基础诊断
    basic_ok = test_v3_import_diagnosis()
    
    # 深度诊断
    deep_ok = diagnose_common_issues()
    
    print("\n" + "=" * 60)
    print("诊断总结:")
    print(f"基础功能: {'✅ 正常' if basic_ok else '❌ 异常'}")
    print(f"深度检查: {'✅ 正常' if deep_ok else '❌ 发现问题'}")
    
    if not basic_ok or not deep_ok:
        print("\n💡 建议修复步骤:")
        print("1. 检查后端服务是否正常运行")
        print("2. 确认数据库连接配置正确")
        print("3. 验证所有必要的Python包已安装")
        print("4. 检查API v3路由是否正确注册")
        print("5. 查看后端日志获取详细错误信息")

if __name__ == "__main__":
    main()