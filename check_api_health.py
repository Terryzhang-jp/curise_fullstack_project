#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import json
import sys

def check_api_health(base_url="http://localhost:8000"):
    """检查API健康状态"""
    
    print(f"🔍 检查API健康状态: {base_url}")
    print("=" * 50)
    
    # 测试端点列表
    endpoints = [
        {"path": "/", "method": "GET", "name": "根路径"},
        {"path": "/docs", "method": "GET", "name": "API文档"},
        {"path": "/api/v1/system/table-templates", "method": "GET", "name": "表模板", "auth": True},
        {"path": "/api/v1/countries/", "method": "GET", "name": "国家列表", "auth": True},
        {"path": "/api/v1/auth/login", "method": "POST", "name": "登录接口", "data": {"username": "admin@example.com", "password": "adminpassword"}},
    ]
    
    results = []
    token = None
    
    for endpoint in endpoints:
        try:
            url = f"{base_url}{endpoint['path']}"
            headers = {}
            
            # 如果需要认证且有token
            if endpoint.get('auth') and token:
                headers['Authorization'] = f'Bearer {token}'
            
            # 发送请求
            if endpoint['method'] == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif endpoint['method'] == 'POST':
                if endpoint.get('data'):
                    # 登录接口使用form data
                    response = requests.post(url, data=endpoint['data'], timeout=10)
                else:
                    response = requests.post(url, headers=headers, timeout=10)
            
            # 记录结果
            status = "✅" if response.status_code in [200, 201] else "❌"
            results.append({
                "name": endpoint['name'],
                "status": status,
                "code": response.status_code,
                "url": url
            })
            
            # 如果是登录接口且成功，提取token
            if endpoint['name'] == "登录接口" and response.status_code == 200:
                try:
                    data = response.json()
                    token = data.get('access_token')
                    print(f"🔑 获取到认证token")
                except:
                    pass
            
            print(f"{status} {endpoint['name']}: {response.status_code}")
            
        except Exception as e:
            results.append({
                "name": endpoint['name'],
                "status": "❌",
                "code": "ERROR",
                "url": url,
                "error": str(e)
            })
            print(f"❌ {endpoint['name']}: ERROR - {e}")
    
    print("\n📊 检查结果汇总:")
    print("-" * 30)
    success_count = sum(1 for r in results if r['status'] == '✅')
    total_count = len(results)
    
    for result in results:
        print(f"{result['status']} {result['name']}: {result['code']}")
    
    print(f"\n✅ 成功: {success_count}/{total_count}")
    
    if success_count == total_count:
        print("🎉 所有API端点检查通过！")
        return True
    else:
        print("⚠️ 部分API端点存在问题")
        return False

if __name__ == "__main__":
    base_url = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000"
    check_api_health(base_url)
