#!/usr/bin/env python
"""
性能和压力测试脚本

测试系统在不同负载条件下的性能表现：
1. 并发文件上传测试
2. 大文件处理测试
3. 批量数据导入测试
4. API 响应时间测试
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import asyncio
import aiohttp
import time
import pandas as pd
from io import BytesIO
import concurrent.futures
import threading
from typing import Dict, List, Any
import statistics
import json

# 测试配置
BASE_URL = "http://localhost:8000"
API_V3_URL = f"{BASE_URL}/api/v3"

class PerformanceTester:
    """性能测试器"""
    
    def __init__(self):
        self.results = []
        self.lock = threading.Lock()
        
    def log_performance(self, test_name: str, duration: float, success: bool, details: Dict = None):
        """记录性能数据"""
        with self.lock:
            result = {
                "test": test_name,
                "duration": duration,
                "success": success,
                "timestamp": time.time(),
                "details": details or {}
            }
            self.results.append(result)
            
            status = "✅" if success else "❌"
            print(f"{status} {test_name}: {duration:.3f}s")
    
    def create_test_file(self, rows: int = 1000) -> BytesIO:
        """创建指定行数的测试文件"""
        data = {
            "产品名称": [f"产品{i}" for i in range(rows)],
            "价格": [100.0 + i for i in range(rows)],
            "分类": [f"分类{i % 10}" for i in range(rows)],
            "供应商": [f"供应商{i % 5}" for i in range(rows)],
            "产地": [f"产地{i % 3}" for i in range(rows)]
        }
        
        df = pd.DataFrame(data)
        
        buffer = BytesIO()
        with pd.ExcelWriter(buffer, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='产品数据')
        
        buffer.seek(0)
        return buffer
    
    def test_single_upload(self, file_size: int, test_id: int) -> bool:
        """测试单个文件上传"""
        import requests
        
        start_time = time.time()
        
        try:
            # 创建测试文件
            test_file = self.create_test_file(file_size)
            
            files = {
                'file': (f'test_products_{test_id}.xlsx', test_file, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
            }
            
            data = {
                'table_name': 'products',
                'validation_level': 'normal',
                'auto_validate': True
            }
            
            # 上传文件
            response = requests.post(
                f"{API_V3_URL}/upload/single",
                files=files,
                data=data,
                timeout=30
            )
            
            duration = time.time() - start_time
            success = response.status_code == 200
            
            details = {
                "file_size_rows": file_size,
                "test_id": test_id,
                "status_code": response.status_code
            }
            
            self.log_performance(f"单文件上传_{file_size}行_{test_id}", duration, success, details)
            
            return success
            
        except Exception as e:
            duration = time.time() - start_time
            self.log_performance(f"单文件上传_{file_size}行_{test_id}", duration, False, {"error": str(e)})
            return False
    
    def test_concurrent_uploads(self, num_concurrent: int = 5, file_size: int = 100) -> Dict[str, Any]:
        """测试并发上传"""
        print(f"🚀 开始并发上传测试: {num_concurrent} 个并发, {file_size} 行/文件")
        
        start_time = time.time()
        
        # 使用线程池执行并发测试
        with concurrent.futures.ThreadPoolExecutor(max_workers=num_concurrent) as executor:
            futures = [
                executor.submit(self.test_single_upload, file_size, i) 
                for i in range(num_concurrent)
            ]
            
            results = [future.result() for future in concurrent.futures.as_completed(futures)]
        
        total_time = time.time() - start_time
        success_count = sum(results)
        
        print(f"📊 并发测试结果: {success_count}/{num_concurrent} 成功, 总时间: {total_time:.3f}s")
        
        return {
            "total_time": total_time,
            "success_count": success_count,
            "total_requests": num_concurrent,
            "success_rate": success_count / num_concurrent,
            "avg_time_per_request": total_time / num_concurrent
        }
    
    def test_large_file_processing(self) -> Dict[str, Any]:
        """测试大文件处理"""
        print("🚀 开始大文件处理测试")
        
        file_sizes = [1000, 5000, 10000]  # 不同大小的文件
        results = {}
        
        for size in file_sizes:
            print(f"   测试 {size} 行文件...")
            
            start_time = time.time()
            success = self.test_single_upload(size, 0)
            duration = time.time() - start_time
            
            results[f"{size}_rows"] = {
                "duration": duration,
                "success": success,
                "rows_per_second": size / duration if duration > 0 else 0
            }
            
            print(f"   {size} 行: {duration:.3f}s, {results[f'{size}_rows']['rows_per_second']:.1f} 行/秒")
        
        return results
    
    def test_api_response_times(self) -> Dict[str, Any]:
        """测试 API 响应时间"""
        print("🚀 开始 API 响应时间测试")
        
        import requests
        
        endpoints = [
            ("/health", "GET"),
            ("/validation/health", "GET"),
            ("/validation/supported-tables", "GET"),
            ("/validation/stats", "GET"),
            ("/upload/history", "GET"),
            ("/import/modes", "GET"),
            ("/import/stats", "GET")
        ]
        
        results = {}
        
        for endpoint, method in endpoints:
            print(f"   测试 {method} {endpoint}")
            
            times = []
            success_count = 0
            
            # 每个端点测试 10 次
            for _ in range(10):
                start_time = time.time()
                
                try:
                    if method == "GET":
                        response = requests.get(f"{API_V3_URL}{endpoint}", timeout=5)
                    
                    duration = time.time() - start_time
                    times.append(duration)
                    
                    if response.status_code == 200:
                        success_count += 1
                        
                except Exception as e:
                    duration = time.time() - start_time
                    times.append(duration)
            
            if times:
                results[endpoint] = {
                    "avg_time": statistics.mean(times),
                    "min_time": min(times),
                    "max_time": max(times),
                    "median_time": statistics.median(times),
                    "success_rate": success_count / 10,
                    "all_times": times
                }
                
                print(f"     平均: {results[endpoint]['avg_time']:.3f}s, "
                      f"成功率: {results[endpoint]['success_rate']:.0%}")
        
        return results
    
    def test_batch_data_import(self) -> Dict[str, Any]:
        """测试批量数据导入"""
        print("🚀 开始批量数据导入测试")
        
        import requests
        
        batch_sizes = [10, 50, 100, 500]
        results = {}
        
        for batch_size in batch_sizes:
            print(f"   测试 {batch_size} 条记录批量导入...")
            
            # 准备测试数据
            test_data = [
                {
                    "product_name": f"批量测试产品{i}",
                    "price": 99.99 + i,
                    "category": f"测试分类{i % 5}",
                    "supplier": f"测试供应商{i % 3}"
                } for i in range(batch_size)
            ]
            
            import_request = {
                "data": test_data,
                "table_name": "products",
                "import_mode": "insert_only",
                "batch_size": min(batch_size, 100)
            }
            
            start_time = time.time()
            
            try:
                response = requests.post(
                    f"{API_V3_URL}/import/data",
                    json=import_request,
                    timeout=30
                )
                
                duration = time.time() - start_time
                success = response.status_code == 200
                
                results[f"{batch_size}_records"] = {
                    "duration": duration,
                    "success": success,
                    "records_per_second": batch_size / duration if duration > 0 else 0
                }
                
                print(f"     {batch_size} 条: {duration:.3f}s, "
                      f"{results[f'{batch_size}_records']['records_per_second']:.1f} 条/秒")
                
            except Exception as e:
                duration = time.time() - start_time
                results[f"{batch_size}_records"] = {
                    "duration": duration,
                    "success": False,
                    "error": str(e)
                }
        
        return results
    
    def run_performance_tests(self) -> Dict[str, Any]:
        """运行所有性能测试"""
        print("🧪 数据上传系统性能测试")
        print("=" * 60)
        
        all_results = {}
        
        # 1. API 响应时间测试
        all_results["api_response_times"] = self.test_api_response_times()
        
        # 2. 大文件处理测试
        all_results["large_file_processing"] = self.test_large_file_processing()
        
        # 3. 并发上传测试
        all_results["concurrent_uploads_3"] = self.test_concurrent_uploads(3, 50)
        all_results["concurrent_uploads_5"] = self.test_concurrent_uploads(5, 50)
        
        # 4. 批量数据导入测试
        all_results["batch_import"] = self.test_batch_data_import()
        
        return all_results
    
    def generate_performance_report(self, test_results: Dict[str, Any]) -> Dict[str, Any]:
        """生成性能报告"""
        
        report = {
            "test_summary": {
                "total_performance_tests": len(self.results),
                "successful_tests": sum(1 for r in self.results if r["success"]),
                "failed_tests": sum(1 for r in self.results if not r["success"])
            },
            "performance_metrics": {
                "api_response": {},
                "file_processing": {},
                "concurrency": {},
                "batch_import": {}
            },
            "recommendations": []
        }
        
        # API 响应时间分析
        if "api_response_times" in test_results:
            api_times = test_results["api_response_times"]
            avg_times = [data["avg_time"] for data in api_times.values()]
            
            report["performance_metrics"]["api_response"] = {
                "average_response_time": statistics.mean(avg_times) if avg_times else 0,
                "slowest_endpoint": max(api_times.items(), key=lambda x: x[1]["avg_time"])[0] if avg_times else None,
                "fastest_endpoint": min(api_times.items(), key=lambda x: x[1]["avg_time"])[0] if avg_times else None
            }
            
            # 建议
            if statistics.mean(avg_times) > 1.0:
                report["recommendations"].append("API响应时间偏慢，建议优化数据库查询和缓存机制")
        
        # 文件处理性能分析
        if "large_file_processing" in test_results:
            file_processing = test_results["large_file_processing"]
            throughputs = [data["rows_per_second"] for data in file_processing.values() if data["success"]]
            
            if throughputs:
                report["performance_metrics"]["file_processing"] = {
                    "average_throughput": statistics.mean(throughputs),
                    "max_throughput": max(throughputs),
                    "min_throughput": min(throughputs)
                }
                
                if statistics.mean(throughputs) < 100:
                    report["recommendations"].append("文件处理速度偏慢，建议优化验证逻辑和批处理机制")
        
        # 并发性能分析
        concurrent_tests = [k for k in test_results.keys() if k.startswith("concurrent_uploads")]
        if concurrent_tests:
            success_rates = [test_results[test]["success_rate"] for test in concurrent_tests]
            
            report["performance_metrics"]["concurrency"] = {
                "average_success_rate": statistics.mean(success_rates),
                "min_success_rate": min(success_rates)
            }
            
            if min(success_rates) < 0.8:
                report["recommendations"].append("并发处理成功率偏低，建议增加连接池大小和优化资源管理")
        
        return report

def main():
    """主函数"""
    print("🧪 数据上传系统性能测试")
    print("📍 确保后端服务器在 localhost:8000 运行")
    print("⚠️ 性能测试可能需要较长时间，请耐心等待")
    print()
    
    tester = PerformanceTester()
    
    try:
        # 运行性能测试
        test_results = tester.run_performance_tests()
        
        print("\n" + "=" * 60)
        
        # 生成性能报告
        report = tester.generate_performance_report(test_results)
        
        print("📊 性能测试报告:")
        print(f"   总测试数: {report['test_summary']['total_performance_tests']}")
        print(f"   成功: {report['test_summary']['successful_tests']}")
        print(f"   失败: {report['test_summary']['failed_tests']}")
        
        # 显示关键性能指标
        metrics = report["performance_metrics"]
        
        if metrics.get("api_response", {}).get("average_response_time"):
            print(f"   平均API响应时间: {metrics['api_response']['average_response_time']:.3f}s")
        
        if metrics.get("file_processing", {}).get("average_throughput"):
            print(f"   文件处理平均速度: {metrics['file_processing']['average_throughput']:.1f} 行/秒")
        
        if metrics.get("concurrency", {}).get("average_success_rate"):
            print(f"   并发处理成功率: {metrics['concurrency']['average_success_rate']:.0%}")
        
        # 显示建议
        if report["recommendations"]:
            print("\n📝 优化建议:")
            for i, rec in enumerate(report["recommendations"], 1):
                print(f"   {i}. {rec}")
        
        # 保存详细报告
        with open("performance_report.json", "w", encoding="utf-8") as f:
            json.dump({
                "test_results": test_results,
                "report": report,
                "raw_data": tester.results
            }, f, ensure_ascii=False, indent=2)
        
        print(f"\n📄 详细报告已保存到 performance_report.json")
        
        # 判断整体性能是否可接受
        overall_success = (
            report['test_summary']['failed_tests'] == 0 and
            (not metrics.get("api_response", {}).get("average_response_time") or 
             metrics["api_response"]["average_response_time"] < 2.0) and
            (not metrics.get("concurrency", {}).get("min_success_rate") or
             metrics["concurrency"]["min_success_rate"] > 0.7)
        )
        
        if overall_success:
            print("\n🎉 性能测试通过！系统性能表现良好")
        else:
            print("\n⚠️ 性能测试发现问题，建议优化后再部署")
        
        return overall_success
        
    except Exception as e:
        print(f"\n❌ 性能测试执行异常: {str(e)}")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)