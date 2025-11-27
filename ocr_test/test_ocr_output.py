#!/usr/bin/env python3
"""
测试PaddleOCR对订单PDF的识别结果
查看OCR返回了什么内容
"""

import sys
import os

# 添加backend路径
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

from paddleocr import PaddleOCR
from pdf2image import convert_from_path
import json

def test_ocr_on_pdf(pdf_path):
    """测试OCR识别PDF"""

    print(f"📄 测试PDF: {pdf_path}")
    print("=" * 80)

    # 初始化OCR
    print("\n🔧 初始化PaddleOCR...")
    ocr = PaddleOCR(lang='en')

    # 转换PDF为图片
    print("\n📷 转换PDF为图片...")
    images = convert_from_path(pdf_path, dpi=200)
    print(f"   共 {len(images)} 页")

    # 识别所有页面
    all_texts = []
    all_scores = []
    ocr_results = []

    for i, image in enumerate(images):
        print(f"\n🔍 识别第 {i+1} 页...")

        # 保存临时图片
        temp_image_path = f"/tmp/ocr_test_page_{i+1}.jpg"
        image.save(temp_image_path, 'JPEG')

        # OCR识别
        result = ocr.predict(temp_image_path)

        if result and len(result) > 0:
            page_result = result[0]
            if 'rec_texts' in page_result:
                texts = page_result['rec_texts']
                scores = page_result.get('rec_scores', [])

                all_texts.extend(texts)
                all_scores.extend(scores)

                ocr_results.append({
                    'page': i + 1,
                    'texts': texts,
                    'scores': scores,
                    'count': len(texts)
                })

                print(f"   识别了 {len(texts)} 个文本")

        # 删除临时图片
        if os.path.exists(temp_image_path):
            os.remove(temp_image_path)

    # 统计信息
    print("\n" + "=" * 80)
    print("📊 统计信息:")
    print(f"   总页数: {len(images)}")
    print(f"   总文本数: {len(all_texts)}")
    print(f"   平均置信度: {sum(all_scores) / len(all_scores) * 100:.2f}%" if all_scores else "N/A")

    # 前30个文本
    print("\n" + "=" * 80)
    print("📝 前30个OCR识别的文本:")
    print("-" * 80)
    for i, text in enumerate(all_texts[:30]):
        confidence = all_scores[i] if i < len(all_scores) else 0
        print(f"{i+1:3d}. [{confidence*100:5.1f}%] {text}")

    # 文本长度分析
    print("\n" + "=" * 80)
    print("📏 文本长度分析:")
    total_chars = sum(len(t) for t in all_texts)
    avg_length = total_chars / len(all_texts) if all_texts else 0
    print(f"   总字符数: {total_chars}")
    print(f"   平均长度: {avg_length:.1f} 字符/文本")
    print(f"   最长文本: {max(len(t) for t in all_texts)} 字符")
    print(f"   最短文本: {min(len(t) for t in all_texts)} 字符")

    # 前100个文本的总字符数
    chars_100 = sum(len(t) for t in all_texts[:100])
    print(f"   前100个文本总字符数: {chars_100}")

    # 查找疑似产品行
    print("\n" + "=" * 80)
    print("🔍 疑似产品相关的文本（包含数字或产品代码）:")
    print("-" * 80)
    product_related = []
    for i, text in enumerate(all_texts):
        # 简单规则：包含数字或长度较长的文本
        if any(char.isdigit() for char in text) or len(text) > 20:
            product_related.append((i, text))

    for idx, (i, text) in enumerate(product_related[:20]):
        confidence = all_scores[i] if i < len(all_scores) else 0
        print(f"{idx+1:3d}. [原位置:{i+1:3d}] [{confidence*100:5.1f}%] {text}")

    # 保存完整结果到JSON
    output_file = "/tmp/ocr_test_result.json"
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump({
            'total_texts': len(all_texts),
            'pages': ocr_results,
            'all_texts': all_texts,
            'all_scores': all_scores
        }, f, indent=2, ensure_ascii=False)

    print("\n" + "=" * 80)
    print(f"✅ 完整结果已保存到: {output_file}")
    print("=" * 80)

    return all_texts, all_scores

if __name__ == "__main__":
    pdf_path = "/Users/yichuanzhang/Desktop/curise_system_2/PurchaseOrder_68007850.pdf"

    if not os.path.exists(pdf_path):
        print(f"❌ PDF文件不存在: {pdf_path}")
        sys.exit(1)

    test_ocr_on_pdf(pdf_path)
