#!/usr/bin/env python
"""
API v3 测试脚本

测试新实现的 API v3 端点是否正常工作
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import asyncio
import requests
import json
from typing import Dict, Any

# 测试配置
BASE_URL = "http://localhost:8000"
API_V3_URL = f"{BASE_URL}/api/v3"

def test_endpoint(endpoint: str, method: str = "GET", data: Dict[Any, Any] = None) -> Dict[str, Any]:
    """测试单个端点"""
    url = f"{API_V3_URL}{endpoint}"
    
    try:
        if method == "GET":
            response = requests.get(url)
        elif method == "POST":
            if data:
                response = requests.post(url, json=data)
            else:
                response = requests.post(url)
        else:
            return {"error": f"Unsupported method: {method}"}
        
        return {
            "endpoint": endpoint,
            "status_code": response.status_code,
            "success": 200 <= response.status_code < 300,
            "content": response.json() if response.headers.get('content-type', '').startswith('application/json') else response.text
        }
    except Exception as e:
        return {
            "endpoint": endpoint,
            "error": str(e),
            "success": False
        }

def main():
    """主测试函数"""
    print("🧪 API v3 端点测试")
    print("=" * 50)
    
    # 测试端点列表
    test_cases = [
        # API v3 根端点
        ("", "GET"),
        ("/health", "GET"),
        
        # 验证端点
        ("/validation/health", "GET"),
        ("/validation/supported-tables", "GET"),
        ("/validation/stats", "GET"),
        
        # 上传端点
        ("/upload/history", "GET"),
        
        # 导入端点
        ("/import/modes", "GET"),
        ("/import/history", "GET"),
        ("/import/stats", "GET"),
    ]
    
    results = []
    
    for endpoint, method in test_cases:
        print(f"🔍 测试: {method} {API_V3_URL}{endpoint}")
        result = test_endpoint(endpoint, method)
        results.append(result)
        
        if result.get("success"):
            print("✅ 成功")
            if "content" in result:
                # 只显示重要信息
                content = result["content"]
                if isinstance(content, dict):
                    if "message" in content:
                        print(f"   📝 {content['message']}")
                    elif "version" in content:
                        print(f"   📦 版本: {content['version']}")
                    elif "status" in content:
                        print(f"   💚 状态: {content['status']}")
        else:
            print("❌ 失败")
            if "error" in result:
                print(f"   ⚠️ 错误: {result['error']}")
            elif "content" in result:
                print(f"   📄 响应: {result['content']}")
        
        print()
    
    # 总结
    success_count = sum(1 for r in results if r.get("success"))
    total_count = len(results)
    
    print("=" * 50)
    print(f"📊 测试总结: {success_count}/{total_count} 通过")
    
    if success_count == total_count:
        print("🎉 所有测试通过！API v3 配置成功")
        return True
    else:
        print("⚠️ 部分测试失败，请检查配置")
        
        # 显示失败的测试
        print("\n失败的测试:")
        for result in results:
            if not result.get("success"):
                print(f"  - {result['endpoint']}: {result.get('error', 'Unknown error')}")
        
        return False

if __name__ == "__main__":
    print("🚀 开始 API v3 测试...")
    print("📍 确保后端服务器已在 localhost:8000 运行")
    print()
    
    success = main()
    
    if success:
        print("\n✨ API v3 实现完成并测试通过！")
        print("🎯 可以进入 Step 7: 全面测试阶段")
    else:
        print("\n🔧 需要修复一些问题才能继续")
    
    sys.exit(0 if success else 1)