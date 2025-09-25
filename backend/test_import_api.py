#!/usr/bin/env python3
"""
测试数据导入API的脚本
"""

import sys
import os
sys.path.append(os.path.dirname(__file__))

from app.services.data_import_service import DataImportService
from app.db.session import SessionLocal
from app.models.models import Category

def test_import_service():
    """测试导入服务"""
    print("=" * 60)
    print("测试数据导入服务")
    print("=" * 60)
    
    # 创建数据库会话
    db = SessionLocal()
    
    try:
        # 测试数据
        test_data = [
            {"name": "测试分类1", "description": "这是一个测试分类"},
            {"name": "测试分类2", "description": "这是另一个测试分类"},
        ]
        
        print(f"准备导入 {len(test_data)} 条测试数据到 categories 表")
        
        # 创建导入服务
        import_service = DataImportService(db, "categories")
        
        # 定义进度回调
        def progress_callback(progress):
            print(f"进度: {progress.progress_percent}% - 第{progress.row_index}行 - 状态: {progress.status}")
            if progress.error:
                print(f"  错误: {progress.error}")
        
        # 执行导入
        result = import_service.import_data_with_callback(test_data, progress_callback)
        
        print("\n导入结果:")
        print(f"  总行数: {result.total_rows}")
        print(f"  成功行数: {result.success_rows}")
        print(f"  失败行数: {result.error_rows}")
        print(f"  导入成功: {result.is_success}")
        
        if result.errors:
            print("\n错误详情:")
            for error in result.errors:
                print(f"  第{error['row_index']}行: {error['error']}")
        
        # 测试验证
        print("\n开始验证导入结果...")
        validation_result = import_service.validate_import(test_data)
        
        print("\n验证结果:")
        print(f"  验证通过: {validation_result.is_valid}")
        print(f"  期望记录数: {validation_result.total_expected}")
        print(f"  实际记录数: {validation_result.actual_count}")
        print(f"  缺失记录数: {len(validation_result.missing_records)}")
        
        if validation_result.missing_records:
            print("\n缺失记录:")
            for missing in validation_result.missing_records:
                print(f"  {missing}")
        
        print("\n✅ 测试完成")
        
    except Exception as e:
        print(f"❌ 测试失败: {str(e)}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_import_service()