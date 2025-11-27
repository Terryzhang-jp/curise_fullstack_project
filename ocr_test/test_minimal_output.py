#!/usr/bin/env python3
"""
测试最小化输出的Prompt
"""

import sys
import os
import json

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '..', 'backend', '.env'))

api_key = os.getenv('GOOGLE_API_KEY')

# 读取OCR结果
with open('/tmp/ocr_test_result.json', 'r') as f:
    data = json.load(f)

all_texts = data['all_texts']

# 找产品起始位置
product_start = 0
for i, text in enumerate(all_texts):
    if text.startswith('99PRD'):
        product_start = i
        break

print(f"产品数据从位置 {product_start} 开始: {all_texts[product_start]}")

# 配置Gemini
genai.configure(api_key=api_key)

# 测试1: 最严格的输出限制
print("\n" + "=" * 80)
print("🧪 测试1: 最严格输出限制 + 增加max_output_tokens")
print("=" * 80)

model1 = genai.GenerativeModel(
    'gemini-2.5-flash',
    generation_config={
        "temperature": 0.1,
        "max_output_tokens": 16384,  # 增加到16k
    }
)

prompt1 = f"""
Extract products from OCR text. Return ONLY compact JSON, NO explanations.

OCR (table cells, starting from product 1):
{chr(10).join(all_texts[product_start:product_start+70])}

Format:
{{"products":[{{"code":"99PRD...","name":"...","qty":0,"price":0}}]}}

Rules:
- Lines starting with 99PRD are product codes
- Return ONLY JSON
- NO comments or explanations
"""

print(f"Prompt字符数: {len(prompt1)}")
print(f"max_output_tokens: 16384")

try:
    response1 = model1.generate_content(prompt1)
    finish = response1.candidates[0].finish_reason
    print(f"✅ Finish Reason: {finish}")

    if finish == 1:
        print("✅ 成功！")
        print(f"响应长度: {len(response1.text)}")
        print(f"响应预览:\n{response1.text[:500]}")

        # 尝试解析
        import re
        json_match = re.search(r'\{.*\}', response1.text, re.DOTALL)
        if json_match:
            result = json.loads(json_match.group())
            print(f"\n✅ 解析成功，找到 {len(result.get('products', []))} 个产品")
    elif finish == 2:
        print("⚠️  仍然超限")
except Exception as e:
    print(f"❌ 错误: {e}")

# 测试2: 分批处理
print("\n" + "=" * 80)
print("🧪 测试2: 分批处理（只处理前3个产品）")
print("=" * 80)

# 只提取前3个产品的文本（每个产品约7行）
model2 = genai.GenerativeModel(
    'gemini-2.5-flash',
    generation_config={
        "temperature": 0.1,
        "max_output_tokens": 2048,  # 减少输出限制
    }
)

prompt2 = f"""
Parse 3 products from OCR:

{chr(10).join(all_texts[product_start:product_start+21])}

Return:
{{"products":[{{"code":"","name":"","qty":0,"price":0}}]}}

NO explanations.
"""

print(f"Prompt字符数: {len(prompt2)}")

try:
    response2 = model2.generate_content(prompt2)
    finish2 = response2.candidates[0].finish_reason
    print(f"✅ Finish Reason: {finish2}")

    if finish2 == 1:
        print("✅ 成功！")
        print(f"响应:\n{response2.text}")

        import re
        json_match = re.search(r'\{.*\}', response2.text, re.DOTALL)
        if json_match:
            result = json.loads(json_match.group())
            products = result.get('products', [])
            print(f"\n✅ 找到 {len(products)} 个产品:")
            for p in products:
                print(f"  - {p.get('code')}: {p.get('name')} | {p.get('qty')} @ ${p.get('price')}")
    elif finish2 == 2:
        print("⚠️  仍然超限")
        try:
            print(f"部分响应: {response2.text[:300]}")
        except:
            pass
except Exception as e:
    print(f"❌ 错误: {e}")

# 测试3: 使用Gemini 1.5 Pro（更大的输出限制）
print("\n" + "=" * 80)
print("🧪 测试3: 使用Gemini 2.0 Flash（实验性）")
print("=" * 80)

try:
    model3 = genai.GenerativeModel(
        'gemini-2.0-flash-exp',  # 实验性模型，可能有更大限制
        generation_config={
            "temperature": 0.1,
            "max_output_tokens": 8192,
        }
    )

    response3 = model3.generate_content(prompt1)
    finish3 = response3.candidates[0].finish_reason
    print(f"✅ Finish Reason: {finish3}")

    if finish3 == 1:
        print("✅ 2.0 Flash可以处理！")
        print(f"响应长度: {len(response3.text)}")
    elif finish3 == 2:
        print("⚠️  2.0 Flash也超限")
except Exception as e:
    print(f"⚠️  2.0 Flash不可用: {e}")

print("\n" + "=" * 80)
print("✅ 测试完成")
print("=" * 80)
