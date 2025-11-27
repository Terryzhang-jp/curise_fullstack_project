"""
PaddleOCR 速度测试 - 简化版
只测试第1页，快速验证速度
"""

import time
from paddleocr import PaddleOCR

# 测试第1页图片
img_path = "/Users/yichuanzhang/Desktop/curise_system_2/ocr_test/page_1.jpg"

print("="*60)
print("⏱️  PaddleOCR 速度测试")
print("="*60)

# 测试1: 初始化时间
print("\n[测试1] 模型初始化...")
start_init = time.time()
ocr = PaddleOCR(lang='en')
init_time = time.time() - start_init
print(f"✅ 初始化耗时: {init_time:.2f}秒")

# 测试2: 第一次识别 (包含模型加载)
print("\n[测试2] 第一次识别 (冷启动)...")
start_first = time.time()
result1 = ocr.predict(img_path)
first_time = time.time() - start_first
text_count1 = len(result1[0]['rec_texts']) if result1 and len(result1) > 0 else 0
print(f"✅ 第一次识别耗时: {first_time:.2f}秒")
print(f"   识别文本数: {text_count1}")

# 测试3: 第二次识别 (模型已加载)
print("\n[测试3] 第二次识别 (热启动)...")
start_second = time.time()
result2 = ocr.predict(img_path)
second_time = time.time() - start_second
text_count2 = len(result2[0]['rec_texts']) if result2 and len(result2) > 0 else 0
print(f"✅ 第二次识别耗时: {second_time:.2f}秒")
print(f"   识别文本数: {text_count2}")

# 测试4: 第三次识别 (验证稳定性)
print("\n[测试4] 第三次识别 (验证稳定性)...")
start_third = time.time()
result3 = ocr.predict(img_path)
third_time = time.time() - start_third
text_count3 = len(result3[0]['rec_texts']) if result3 and len(result3) > 0 else 0
print(f"✅ 第三次识别耗时: {third_time:.2f}秒")
print(f"   识别文本数: {text_count3}")

# 汇总统计
print("\n" + "="*60)
print("📊 速度测试统计")
print("="*60)
print(f"初始化时间: {init_time:.2f}秒")
print(f"第一次识别: {first_time:.2f}秒 (冷启动)")
print(f"第二次识别: {second_time:.2f}秒 (热启动)")
print(f"第三次识别: {third_time:.2f}秒")
print(f"平均识别时间: {(first_time + second_time + third_time) / 3:.2f}秒")
print(f"稳定识别时间: {(second_time + third_time) / 2:.2f}秒 (排除冷启动)")

# 准确度验证
avg_confidence = sum(result3[0]['rec_scores']) / len(result3[0]['rec_scores']) if result3 and len(result3) > 0 else 0
print(f"\n准确度验证:")
print(f"  识别文本数: {text_count3}")
print(f"  平均置信度: {avg_confidence:.2%}")

# 显示关键字段
print(f"\n关键字段识别:")
texts = result3[0]['rec_texts']
scores = result3[0]['rec_scores']
keywords = ['68007850', 'THREE WIN', '11/02/2024', '99PRD', 'KG']
for keyword in keywords:
    found = [f"{texts[i]} ({scores[i]:.2%})" for i, t in enumerate(texts) if keyword in t]
    if found:
        print(f"  {keyword}: ✅ {found[0]}")
    else:
        print(f"  {keyword}: ❌ 未找到")

print("\n" + "="*60)
print("✅ 速度测试完成!")
print("="*60)
