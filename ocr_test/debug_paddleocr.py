"""
PaddleOCR 调试脚本 - 查看返回数据结构
"""

from paddleocr import PaddleOCR
import json

# 初始化
print("初始化PaddleOCR...")
ocr = PaddleOCR(lang='en')

# 测试第一页
img_path = "/Users/yichuanzhang/Desktop/curise_system_2/ocr_test/page_1.jpg"
print(f"\n识别图片: {img_path}")

result = ocr.predict(img_path)

print("\n=== 返回数据类型 ===")
print(f"type(result): {type(result)}")

print("\n=== 返回数据结构 ===")
if isinstance(result, dict):
    print(f"字典keys: {result.keys()}")
    for key, value in result.items():
        print(f"\n{key}:")
        print(f"  type: {type(value)}")
        if isinstance(value, (list, tuple)):
            print(f"  length: {len(value)}")
            if len(value) > 0:
                print(f"  first item type: {type(value[0])}")
                print(f"  first item: {value[0]}")
        else:
            print(f"  value: {value}")

print("\n=== 完整数据 (JSON格式) ===")
try:
    print(json.dumps(result, ensure_ascii=False, indent=2, default=str))
except Exception as e:
    print(f"JSON序列化失败: {e}")
    print(f"原始数据: {result}")
