#!/usr/bin/env python
"""
端到端测试脚本

测试完整的数据上传和验证工作流程：
1. 文件上传
2. 数据验证  
3. 数据导入
4. 结果验证
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import requests
import json
import tempfile
import pandas as pd
from io import BytesIO
import time
from typing import Dict, Any, Optional

# 测试配置
BASE_URL = "http://localhost:8000"
API_V3_URL = f"{BASE_URL}/api/v3"

class EndToEndTester:
    """端到端测试器"""
    
    def __init__(self):
        self.session = requests.Session()
        self.test_results = []
        
    def log_result(self, test_name: str, success: bool, message: str = "", data: Any = None):
        """记录测试结果"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "data": data,
            "timestamp": time.time()
        }
        self.test_results.append(result)
        
        status = "✅" if success else "❌"
        print(f"{status} {test_name}: {message}")
        
    def create_test_excel(self) -> BytesIO:
        """创建测试用的 Excel 文件"""
        data = {
            "产品名称": ["测试产品1", "测试产品2", "测试产品3"],
            "价格": [100.50, 200.00, 150.75],
            "分类": ["食品", "日用品", "电子产品"],
            "供应商": ["供应商A", "供应商B", "供应商A"],
            "产地": ["中国", "日本", "美国"]
        }
        
        df = pd.DataFrame(data)
        
        # 保存到内存中的 BytesIO
        buffer = BytesIO()
        with pd.ExcelWriter(buffer, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='产品数据')
        
        buffer.seek(0)
        return buffer
        
    def test_api_availability(self) -> bool:
        """测试 API 可用性"""
        try:
            response = self.session.get(f"{API_V3_URL}/health")
            
            if response.status_code == 200:
                data = response.json()
                self.log_result("API可用性检查", True, f"API v3 状态: {data.get('status')}")
                return True
            else:
                self.log_result("API可用性检查", False, f"HTTP {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("API可用性检查", False, f"连接错误: {str(e)}")
            return False
    
    def test_validation_service(self) -> bool:
        """测试验证服务"""
        try:
            # 测试支持的表
            response = self.session.get(f"{API_V3_URL}/validation/supported-tables")
            
            if response.status_code == 200:
                data = response.json()
                tables = data.get("supported_tables", [])
                self.log_result("验证服务-支持表", True, f"支持 {len(tables)} 个表")
                
                # 检查是否支持 products 表
                if "products" in tables:
                    self.log_result("验证服务-产品表支持", True, "products 表已支持")
                    return True
                else:
                    self.log_result("验证服务-产品表支持", False, "products 表不支持")
                    return False
            else:
                self.log_result("验证服务", False, f"HTTP {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("验证服务", False, f"错误: {str(e)}")
            return False
    
    def test_file_upload_validation(self) -> Optional[str]:
        """测试文件上传和验证"""
        try:
            # 创建测试文件
            test_file = self.create_test_excel()
            
            # 准备上传
            files = {
                'file': ('test_products.xlsx', test_file, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
            }
            
            data = {
                'table_name': 'products',
                'validation_level': 'normal',
                'auto_validate': True,
                'save_file': False
            }
            
            # 上传文件
            response = self.session.post(
                f"{API_V3_URL}/upload/single",
                files=files,
                data=data
            )
            
            if response.status_code == 200:
                result = response.json()
                upload_id = result.get("upload_id")
                
                self.log_result("文件上传", True, f"上传ID: {upload_id}")
                
                # 检查验证结果
                validation_result = result.get("validation_result")
                if validation_result:
                    if validation_result.get("success"):
                        self.log_result("文件验证", True, "验证通过")
                    else:
                        self.log_result("文件验证", False, "验证失败")
                else:
                    self.log_result("文件验证", True, "验证进行中")
                
                return upload_id
            else:
                self.log_result("文件上传", False, f"HTTP {response.status_code}")
                return None
                
        except Exception as e:
            self.log_result("文件上传", False, f"错误: {str(e)}")
            return None
    
    def test_upload_status(self, upload_id: str) -> bool:
        """测试上传状态查询"""
        try:
            response = self.session.get(f"{API_V3_URL}/upload/status/{upload_id}")
            
            if response.status_code == 200:
                data = response.json()
                status = data.get("status")
                progress = data.get("progress", 0)
                
                self.log_result("状态查询", True, f"状态: {status}, 进度: {progress}%")
                return status == "completed"
            else:
                self.log_result("状态查询", False, f"HTTP {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("状态查询", False, f"错误: {str(e)}")
            return False
    
    def test_data_import(self) -> bool:
        """测试数据导入功能"""
        try:
            # 准备测试数据
            test_data = [
                {
                    "product_name": "端到端测试产品",
                    "price": 99.99,
                    "category": "测试分类",
                    "supplier": "测试供应商"
                }
            ]
            
            import_request = {
                "data": test_data,
                "table_name": "products",
                "import_mode": "insert_only",
                "batch_size": 100
            }
            
            # 执行导入
            response = self.session.post(
                f"{API_V3_URL}/import/data",
                json=import_request
            )
            
            if response.status_code == 200:
                result = response.json()
                import_id = result.get("import_id")
                
                self.log_result("数据导入", True, f"导入ID: {import_id}")
                return True
            else:
                self.log_result("数据导入", False, f"HTTP {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("数据导入", False, f"错误: {str(e)}")
            return False
    
    def test_service_stats(self) -> bool:
        """测试服务统计"""
        try:
            # 测试验证服务统计
            response = self.session.get(f"{API_V3_URL}/validation/stats")
            
            if response.status_code == 200:
                data = response.json()
                stats = data.get("stats", {})
                
                self.log_result("验证统计", True, f"操作数: {stats.get('operations', 0)}")
            else:
                self.log_result("验证统计", False, f"HTTP {response.status_code}")
                
            # 测试导入服务统计
            response = self.session.get(f"{API_V3_URL}/import/stats")
            
            if response.status_code == 200:
                data = response.json()
                stats = data.get("stats", {})
                
                self.log_result("导入统计", True, f"导入数: {stats.get('total_imports', 0)}")
                return True
            else:
                self.log_result("导入统计", False, f"HTTP {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("服务统计", False, f"错误: {str(e)}")
            return False
    
    def run_complete_workflow(self) -> bool:
        """运行完整工作流程"""
        print("🚀 开始端到端测试工作流程")
        print("=" * 60)
        
        # 1. 检查API可用性
        if not self.test_api_availability():
            return False
        
        # 2. 测试验证服务
        if not self.test_validation_service():
            return False
        
        # 3. 文件上传和验证
        upload_id = self.test_file_upload_validation()
        if not upload_id:
            return False
        
        # 4. 等待处理完成并检查状态
        max_wait = 30  # 最多等待30秒
        wait_count = 0
        
        while wait_count < max_wait:
            if self.test_upload_status(upload_id):
                break
            time.sleep(1)
            wait_count += 1
        
        # 5. 测试数据导入
        if not self.test_data_import():
            return False
        
        # 6. 测试服务统计
        if not self.test_service_stats():
            return False
        
        return True
    
    def generate_report(self) -> Dict[str, Any]:
        """生成测试报告"""
        total_tests = len(self.test_results)
        passed_tests = sum(1 for r in self.test_results if r["success"])
        failed_tests = total_tests - passed_tests
        
        report = {
            "summary": {
                "total_tests": total_tests,
                "passed": passed_tests,
                "failed": failed_tests,
                "success_rate": (passed_tests / total_tests * 100) if total_tests > 0 else 0
            },
            "results": self.test_results,
            "failed_tests": [r for r in self.test_results if not r["success"]]
        }
        
        return report

def main():
    """主函数"""
    print("🧪 数据上传系统端到端测试")
    print("📍 确保后端服务器在 localhost:8000 运行")
    print()
    
    tester = EndToEndTester()
    
    try:
        # 运行完整工作流程
        success = tester.run_complete_workflow()
        
        print("\n" + "=" * 60)
        
        # 生成报告
        report = tester.generate_report()
        
        print(f"📊 测试报告:")
        print(f"   总测试数: {report['summary']['total_tests']}")
        print(f"   通过: {report['summary']['passed']}")
        print(f"   失败: {report['summary']['failed']}")
        print(f"   成功率: {report['summary']['success_rate']:.1f}%")
        
        if success and report['summary']['failed'] == 0:
            print("\n🎉 端到端测试完全通过！")
            print("✨ 系统准备就绪，可以投入使用")
            return True
        else:
            print("\n⚠️ 端到端测试存在问题")
            
            if report['failed_tests']:
                print("\n失败的测试:")
                for test in report['failed_tests']:
                    print(f"  - {test['test']}: {test['message']}")
            
            return False
            
    except Exception as e:
        print(f"\n❌ 测试执行异常: {str(e)}")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)