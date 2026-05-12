"""
测试 Gemini 是否正确保留产品代码格式 (包括前导零)
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.ocr_text_parser import OCRTextParser
from app.core.config import settings

def main():
    print("=" * 60)
    print("测试 Gemini 产品代码格式保留")
    print("=" * 60)

    if not settings.GOOGLE_API_KEY:
        print("❌ 错误: GOOGLE_API_KEY 未配置")
        return

    # 模拟 OCR 文本 (包含完整格式的产品代码)
    sample_ocr_texts = [
        "Purchase Order #: 68358749",
        "Purchase Order Date: 01/15/2026",
        "Vendor: THREE WIN CO LTD",
        "Vendor Currency: USD",
        "Comments:",
        "CELEBRITY EDGE: EG-0317",
        "LOADING DATE: JAN 20 2026",
        "FINAL DESTINATION: BANGKOK",
        "PORT CODE: BKK",
        "Product #",
        "Product Name",
        "Order Quantity",
        "Unit",
        "Unit Price",
        "99PRD010588",  # 注意：完整格式，有前导零
        "APPLE GRANNY SMITH US EXTRA FANCY 125CT/40LB",
        "100.00",
        "KG",
        "4.50",
        "99PRD010590",  # 注意：完整格式，有前导零
        "APPLE RED DELICIOUS US EXTRA FANCY 125CT/40LB",
        "150.00",
        "KG",
        "4.80",
        "99PRD010604",  # 注意：完整格式，有前导零
        "AVOCADO HASS 3/4 RIPE 60CT #2",
        "80.00",
        "KG",
        "12.50",
    ]

    # 模拟置信度
    sample_confidences = [0.98] * len(sample_ocr_texts)

    print("\n📄 输入的 OCR 文本中的产品代码:")
    for text in sample_ocr_texts:
        if text.startswith("99PRD"):
            print(f"  {text} (长度: {len(text)})")

    print("\n🔄 调用 Gemini 解析...")

    try:
        parser = OCRTextParser()
        result = parser.parse_to_order(sample_ocr_texts, sample_confidences)

        print("\n✅ Gemini 返回的产品代码:")
        all_correct = True
        for product in result.products:
            code = product.product_code
            name = product.product_name[:40] if product.product_name else "N/A"
            length = len(code) if code else 0

            # 检查是否保留了前导零
            if code and code.startswith("99PRD"):
                expected_length = 11  # 99PRD + 6位数字
                is_correct = length == expected_length
                status = "✅" if is_correct else "❌"
                if not is_correct:
                    all_correct = False
            else:
                status = "⚠️"

            print(f"  {status} {code} (长度: {length}) - {name}...")

        print("\n" + "=" * 60)
        if all_correct:
            print("🎉 测试通过！所有产品代码都保留了完整格式 (11位)")
        else:
            print("❌ 测试失败！部分产品代码丢失了前导零")
            print("   期望格式: 99PRD010588 (11位)")
            print("   错误格式: 99PRD10588 (10位)")

    except Exception as e:
        print(f"\n❌ 错误: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
