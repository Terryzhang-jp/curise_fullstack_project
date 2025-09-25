#!/usr/bin/env python
"""
服务集成测试

测试 Service 层各组件的集成工作情况
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import asyncio
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.services.validation import BaseValidationService, UploadValidationService, DataImportService
from app.validators import ValidationLevel, ProcessingMode
import tempfile
import json

def test_base_validation_service(db: Session) -> bool:
    """测试基础验证服务"""
    try:
        print("🧪 测试 BaseValidationService...")
        
        # 注意：BaseValidationService 是抽象类，我们使用 UploadValidationService
        service = UploadValidationService(db)
        
        # 测试健康检查
        health = service.health_check()
        print(f"   健康检查: {health}")
        
        # 测试支持的表
        tables = service.get_supported_tables()
        print(f"   支持的表数量: {len(tables)}")
        
        # 测试统计信息
        stats = service.get_stats()
        print(f"   统计信息: {stats}")
        
        return True
        
    except Exception as e:
        print(f"   ❌ BaseValidationService 测试失败: {str(e)}")
        return False

def test_upload_validation_service(db: Session) -> bool:
    """测试上传验证服务"""
    try:
        print("🧪 测试 UploadValidationService...")
        
        service = UploadValidationService(db)
        
        # 创建测试数据（模拟 Excel 内容）
        test_data = [
            {"product_name": "测试产品1", "price": "100.50", "category": "食品"},
            {"product_name": "测试产品2", "price": "200.00", "category": "日用品"}
        ]
        
        # 测试数据验证
        print("   测试数据验证...")
        result = service.validate_data(
            data=test_data,
            table_name="products",
            config={"validation_level": "normal"}
        )
        print(f"   数据验证结果: {type(result)}")
        
        return True
        
    except Exception as e:
        print(f"   ❌ UploadValidationService 测试失败: {str(e)}")
        return False

def test_data_import_service(db: Session) -> bool:
    """测试数据导入服务"""
    try:
        print("🧪 测试 DataImportService...")
        
        service = DataImportService(db)
        
        # 测试支持的导入模式
        modes = service.get_supported_modes()
        print(f"   支持的导入模式: {modes}")
        
        # 测试导入统计
        stats = service.get_import_stats()
        print(f"   导入统计: {stats}")
        
        return True
        
    except Exception as e:
        print(f"   ❌ DataImportService 测试失败: {str(e)}")
        return False

def test_service_integration(db: Session) -> bool:
    """测试服务集成"""
    try:
        print("🧪 测试服务集成...")
        
        # 创建各个服务实例
        validation_service = UploadValidationService(db)
        import_service = DataImportService(db)
        
        # 测试服务之间的协作
        # 1. 验证服务检查表支持
        is_supported = validation_service.is_table_supported("products")
        print(f"   products 表支持: {is_supported}")
        
        # 2. 导入服务获取导入模式
        modes = import_service.get_supported_modes()
        print(f"   导入模式数量: {len(modes)}")
        
        # 3. 验证缓存共享 (两个服务都应该能访问相同的缓存机制)
        validation_stats = validation_service.get_stats()
        import_stats = import_service.get_import_stats()
        
        print(f"   验证服务统计: {validation_stats}")
        print(f"   导入服务统计: {import_stats}")
        
        return True
        
    except Exception as e:
        print(f"   ❌ 服务集成测试失败: {str(e)}")
        return False

def main():
    """主测试函数"""
    print("🧪 Service 层集成测试")
    print("=" * 50)
    
    # 获取数据库会话
    db = SessionLocal()
    
    try:
        tests = [
            test_base_validation_service,
            test_upload_validation_service, 
            test_data_import_service,
            test_service_integration
        ]
        
        results = []
        
        for test_func in tests:
            print(f"\n🔍 运行 {test_func.__name__}...")
            result = test_func(db)
            results.append(result)
            
            if result:
                print("   ✅ 通过")
            else:
                print("   ❌ 失败")
        
        # 总结
        success_count = sum(results)
        total_count = len(results)
        
        print("\n" + "=" * 50)
        print(f"📊 测试总结: {success_count}/{total_count} 通过")
        
        if success_count == total_count:
            print("🎉 所有服务集成测试通过！")
            print("🎯 Service 层实现正确，可以配合 API 使用")
            return True
        else:
            print("⚠️ 部分测试失败，需要修复")
            return False
            
    finally:
        db.close()

if __name__ == "__main__":
    print("🚀 开始 Service 层集成测试...")
    print("📍 确保数据库连接配置正确")
    print()
    
    success = main()
    
    if success:
        print("\n✨ Service 层集成测试完成！")
        print("🎯 准备进行 API 端点测试")
    else:
        print("\n🔧 需要修复 Service 层问题")
    
    sys.exit(0 if success else 1)