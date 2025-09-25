#!/usr/bin/env python
"""测试数据库连接并显示所有表信息"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker
from app.core.config import settings
from app.db.session import SessionLocal, engine
from app.db.base import Base

def test_database_connection():
    """测试数据库连接"""
    print("=" * 60)
    print("数据库连接测试")
    print("=" * 60)
    
    # 显示数据库连接信息
    db_url = settings.get_database_url
    # 隐藏密码部分
    if "postgresql://" in db_url:
        parts = db_url.split("@")
        if len(parts) > 1:
            user_pass = parts[0].split("://")[1]
            if ":" in user_pass:
                user = user_pass.split(":")[0]
                safe_url = f"postgresql://{user}:****@{parts[1]}"
            else:
                safe_url = db_url
        else:
            safe_url = db_url
    else:
        safe_url = db_url
    
    print(f"环境: {settings.ENV}")
    print(f"数据库URL: {safe_url}")
    print()
    
    try:
        # 测试连接
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            print("✅ 数据库连接成功!")
            print()
            
            # 获取数据库版本
            result = conn.execute(text("SELECT version()"))
            version = result.scalar()
            print(f"数据库版本: {version}")
            print()
            
    except Exception as e:
        print(f"❌ 数据库连接失败: {e}")
        return False
    
    return True

def list_all_tables():
    """列出所有数据库表及其结构"""
    print("=" * 60)
    print("数据库表信息")
    print("=" * 60)
    
    inspector = inspect(engine)
    
    # 获取所有表名
    table_names = inspector.get_table_names()
    
    if not table_names:
        print("数据库中没有找到任何表")
        return
    
    print(f"共找到 {len(table_names)} 个表:\n")
    
    # 显示每个表的详细信息
    for i, table_name in enumerate(sorted(table_names), 1):
        print(f"{i}. {table_name}")
        
        # 获取列信息
        columns = inspector.get_columns(table_name)
        for col in columns:
            nullable = "NULL" if col['nullable'] else "NOT NULL"
            print(f"   - {col['name']}: {col['type']} {nullable}")
        
        # 统计行数
        try:
            with engine.connect() as conn:
                result = conn.execute(text(f"SELECT COUNT(*) FROM {table_name}"))
                count = result.scalar()
                print(f"   📊 记录数: {count}")
        except Exception as e:
            print(f"   ⚠️ 无法获取记录数: {e}")
        
        print()

def check_foreign_keys():
    """检查外键关系"""
    print("=" * 60)
    print("外键关系")
    print("=" * 60)
    
    inspector = inspect(engine)
    table_names = inspector.get_table_names()
    
    has_fk = False
    for table_name in sorted(table_names):
        foreign_keys = inspector.get_foreign_keys(table_name)
        if foreign_keys:
            has_fk = True
            print(f"\n{table_name}:")
            for fk in foreign_keys:
                print(f"  - {fk['constrained_columns']} -> {fk['referred_table']}.{fk['referred_columns']}")
    
    if not has_fk:
        print("没有找到外键关系")

def main():
    """主函数"""
    print("\n🔍 开始数据库检查...\n")
    
    # 测试连接
    if not test_database_connection():
        print("\n❌ 由于连接失败，无法继续检查")
        return
    
    # 列出所有表
    list_all_tables()
    
    # 检查外键关系
    check_foreign_keys()
    
    print("\n✅ 数据库检查完成!\n")

if __name__ == "__main__":
    main()