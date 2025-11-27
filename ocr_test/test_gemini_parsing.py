#!/usr/bin/env python3
"""
测试实际发送给Gemini的Prompt
验证是否真的是token超限问题
"""

import sys
import os
import json

# 添加backend路径
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

import google.generativeai as genai

def test_gemini_with_real_prompt():
    """使用真实的OCR数据测试Gemini"""

    print("=" * 80)
    print("🧪 测试 Gemini 解析 OCR 文本")
    print("=" * 80)

    # 从环境变量或.env加载API key
    from dotenv import load_dotenv
    load_dotenv(os.path.join(os.path.dirname(__file__), '..', 'backend', '.env'))

    api_key = os.getenv('GOOGLE_API_KEY')
    if not api_key:
        print("❌ 未找到GOOGLE_API_KEY环境变量")
        return

    print(f"✅ 找到API Key: {api_key[:20]}...")

    # 读取OCR结果
    with open('/tmp/ocr_test_result.json', 'r') as f:
        data = json.load(f)

    all_texts = data['all_texts']
    all_scores = data['all_scores']

    print(f"\n📊 OCR数据统计:")
    print(f"   总文本数: {len(all_texts)}")
    print(f"   前100个文本字符数: {sum(len(t) for t in all_texts[:100])}")

    # 构造实际的prompt（和代码中一样）
    prompt = f"""
You are a data extraction expert. I have extracted text from a purchase order PDF using OCR.
Please parse these OCR texts into structured product line items.

OCR Texts (in order):
{chr(10).join(f"{i+1}. {text}" for i, text in enumerate(all_texts[:100]))}

Please extract product information and return a JSON array with this structure:
{{
  "products": [
    {{
      "line_number": 1,
      "product_code": "product code if found",
      "product_name": "product description",
      "quantity": numeric_quantity,
      "unit": "unit of measure",
      "unit_price": numeric_price
    }}
  ]
}}

Rules:
1. Extract all product line items you can identify
2. Use null for missing fields
3. Ensure quantity and unit_price are numbers
4. Preserve line order
5. Return valid JSON only
"""

    print(f"\n📝 Prompt统计:")
    print(f"   总字符数: {len(prompt)}")
    print(f"   预估token数: ~{len(prompt) // 4} tokens")

    print(f"\n🔍 Prompt预览（前500字符）:")
    print("-" * 80)
    print(prompt[:500])
    print("...")
    print("-" * 80)

    # 初始化Gemini
    print(f"\n🔧 初始化Gemini 2.5 Flash...")
    genai.configure(api_key=api_key)

    model = genai.GenerativeModel(
        'gemini-2.5-flash',
        generation_config={
            "temperature": 0.1,
            "top_p": 0.95,
            "top_k": 40,
            "max_output_tokens": 8192,  # 当前配置
        }
    )

    # 调用Gemini
    print(f"\n📡 调用Gemini API...")
    print(f"   配置: max_output_tokens=8192")

    try:
        response = model.generate_content(prompt)

        print(f"\n✅ API调用成功!")
        print(f"   Finish Reason: {response.candidates[0].finish_reason}")

        # 检查finish_reason
        finish_reason = response.candidates[0].finish_reason

        if finish_reason == 1:  # STOP
            print(f"   状态: ✅ 正常完成")
            print(f"\n📄 响应内容预览（前500字符）:")
            print("-" * 80)
            print(response.text[:500])
            print("...")

            # 尝试解析JSON
            import re
            json_match = re.search(r'\{.*\}', response.text, re.DOTALL)
            if json_match:
                result = json.loads(json_match.group())
                products = result.get('products', [])
                print(f"\n✅ 成功解析 {len(products)} 个产品")
            else:
                print(f"\n❌ 响应中没有JSON")

        elif finish_reason == 2:  # MAX_TOKENS
            print(f"   状态: ⚠️  输出达到token限制")
            print(f"\n❌ 这就是问题！Gemini试图生成过长的输出")

            # 查看部分响应
            try:
                partial_text = response.text
                print(f"\n📄 部分响应预览:")
                print("-" * 80)
                print(partial_text[:500])
                print("...")
                print(f"\n   响应字符数: {len(partial_text)}")
            except:
                print(f"   无法访问部分响应")

        elif finish_reason == 3:  # SAFETY
            print(f"   状态: 🚫 被安全过滤器阻止")
            print(f"   安全评分: {response.candidates[0].safety_ratings}")

        else:
            print(f"   状态: ❓ 其他原因 (code={finish_reason})")

    except Exception as e:
        print(f"\n❌ API调用失败:")
        print(f"   错误: {str(e)}")
        print(f"   类型: {type(e).__name__}")

    # 测试改进后的prompt
    print("\n" + "=" * 80)
    print("🧪 测试改进版Prompt（跳过表头，只要产品数据）")
    print("=" * 80)

    # 找到产品数据的起始位置
    product_start = 0
    for i, text in enumerate(all_texts):
        if text.startswith('99PRD'):
            product_start = i
            break

    print(f"\n📊 改进策略:")
    print(f"   跳过前 {product_start} 个文本（表头和元数据）")
    print(f"   只处理产品数据（从位置 {product_start} 开始）")

    improved_prompt = f"""
Parse these OCR texts from a purchase order table into products.

The texts are from table cells, in this order:
- Product code (99PRDxxxxxx)
- Product name
- Quantity
- Unit price
- Other fields

OCR texts (starting from first product):
{chr(10).join(f"{i+1}. {text}" for i, text in enumerate(all_texts[product_start:product_start+50]))}

Return ONLY this JSON (no explanations):
{{"products": [{{"product_code": "...", "product_name": "...", "quantity": 0, "unit_price": 0}}]}}

Extract all products you can identify.
"""

    print(f"\n📝 改进Prompt统计:")
    print(f"   总字符数: {len(improved_prompt)}")
    print(f"   预估token数: ~{len(improved_prompt) // 4} tokens")
    print(f"   减少了: {len(prompt) - len(improved_prompt)} 字符")

    print(f"\n📡 调用Gemini API（改进版）...")

    try:
        response2 = model.generate_content(improved_prompt)

        print(f"\n✅ API调用成功!")
        print(f"   Finish Reason: {response2.candidates[0].finish_reason}")

        finish_reason2 = response2.candidates[0].finish_reason

        if finish_reason2 == 1:  # STOP
            print(f"   状态: ✅ 正常完成")
            print(f"\n📄 响应内容:")
            print("-" * 80)
            print(response2.text)

            # 解析结果
            import re
            json_match = re.search(r'\{.*\}', response2.text, re.DOTALL)
            if json_match:
                result = json.loads(json_match.group())
                products = result.get('products', [])
                print(f"\n✅ 成功解析 {len(products)} 个产品")
                for i, p in enumerate(products[:3]):
                    print(f"\n产品 {i+1}:")
                    print(f"  代码: {p.get('product_code')}")
                    print(f"  名称: {p.get('product_name')}")
                    print(f"  数量: {p.get('quantity')}")
                    print(f"  单价: {p.get('unit_price')}")
            else:
                print(f"\n❌ 响应中没有JSON")

        elif finish_reason2 == 2:
            print(f"   状态: ⚠️  改进后仍然超限")

        else:
            print(f"   状态: 其他 (code={finish_reason2})")

    except Exception as e:
        print(f"\n❌ API调用失败:")
        print(f"   错误: {str(e)}")

    print("\n" + "=" * 80)
    print("✅ 测试完成")
    print("=" * 80)

if __name__ == "__main__":
    test_gemini_with_real_prompt()
