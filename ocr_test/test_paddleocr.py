"""
PaddleOCR 测试脚本
测试识别邮轮采购订单PDF文件
"""

import os
import sys
import json
import time
from datetime import datetime
from pathlib import Path

# 导入PaddleOCR
from paddleocr import PaddleOCR

# 导入pdf2image (已有依赖)
from pdf2image import convert_from_path

# 配置路径
PDF_PATH = "/Users/yichuanzhang/Desktop/curise_system_2/PurchaseOrder_68007850.pdf"
OUTPUT_DIR = "/Users/yichuanzhang/Desktop/curise_system_2/ocr_test"

def pdf_to_images(pdf_path, dpi=200):
    """
    将PDF转换为图片列表

    Args:
        pdf_path: PDF文件路径
        dpi: 分辨率 (默认200)

    Returns:
        PIL Image对象列表
    """
    print(f"\n📄 正在转换PDF为图片 (DPI={dpi})...")
    start_time = time.time()

    try:
        images = convert_from_path(pdf_path, dpi=dpi)
        elapsed = time.time() - start_time
        print(f"✅ PDF转换完成: {len(images)}页, 耗时{elapsed:.2f}秒")

        # 保存图片用于调试
        for i, img in enumerate(images):
            img_path = os.path.join(OUTPUT_DIR, f"page_{i+1}.jpg")
            img.save(img_path, "JPEG")
            print(f"   保存图片: {img_path}")

        return images
    except Exception as e:
        print(f"❌ PDF转图片失败: {str(e)}")
        raise


def test_paddleocr_multilang():
    """
    测试PaddleOCR多语言识别 (日语+英语)
    """
    print("\n" + "="*60)
    print("🔬 PaddleOCR 多语言识别测试")
    print("="*60)

    # 初始化PaddleOCR (支持英语和日语)
    print("\n⚙️  初始化PaddleOCR...")
    print("   语言: 英语(en) + 日语(japan)")
    print("   配置: use_textline_orientation=True")

    start_init = time.time()
    ocr = PaddleOCR(
        lang='en'            # 主语言为英语
    )
    elapsed_init = time.time() - start_init
    print(f"✅ PaddleOCR初始化完成, 耗时{elapsed_init:.2f}秒")

    # 步骤1: 转换PDF为图片
    images = pdf_to_images(PDF_PATH)

    # 步骤2: OCR识别每一页
    print(f"\n📖 开始OCR识别 ({len(images)}页)...")
    all_results = []
    total_ocr_time = 0

    for i, img_path in enumerate([os.path.join(OUTPUT_DIR, f"page_{j+1}.jpg") for j in range(len(images))]):
        print(f"\n--- 第 {i+1} 页 ---")
        start_ocr = time.time()

        # OCR识别
        result = ocr.predict(img_path)
        elapsed_ocr = time.time() - start_ocr
        total_ocr_time += elapsed_ocr

        # 提取文本和置信度
        page_texts = []
        if result:
            # PaddleOCR 3.3返回的是列表，第一个元素包含rec_texts
            if isinstance(result, list) and len(result) > 0:
                first_result = result[0]
                if isinstance(first_result, dict) and 'rec_texts' in first_result:
                    rec_texts = first_result['rec_texts']
                    rec_scores = first_result.get('rec_scores', [])

                    for idx, text in enumerate(rec_texts):
                        confidence = rec_scores[idx] if idx < len(rec_scores) else 0.0

                        page_texts.append({
                            'text': text,
                            'confidence': confidence
                        })

                        # 打印识别结果
                        print(f"   {text} (置信度: {confidence:.2%})")

        all_results.append({
            'page': i + 1,
            'texts': page_texts,
            'ocr_time': elapsed_ocr,
            'text_count': len(page_texts)
        })

        print(f"   识别耗时: {elapsed_ocr:.2f}秒, 识别文本数: {len(page_texts)}")

    # 步骤3: 保存完整结果
    output_file = os.path.join(OUTPUT_DIR, "paddleocr_result.json")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(all_results, f, ensure_ascii=False, indent=2)
    print(f"\n💾 完整结果已保存: {output_file}")

    # 步骤4: 生成分析报告
    print("\n" + "="*60)
    print("📊 识别结果统计")
    print("="*60)

    total_texts = sum(r['text_count'] for r in all_results)
    avg_confidence = sum(
        sum(t['confidence'] for t in r['texts']) / len(r['texts']) if r['texts'] else 0
        for r in all_results
    ) / len(all_results)

    print(f"总页数: {len(all_results)}")
    print(f"总文本数: {total_texts}")
    print(f"总OCR耗时: {total_ocr_time:.2f}秒")
    print(f"平均每页耗时: {total_ocr_time/len(all_results):.2f}秒")
    print(f"平均置信度: {avg_confidence:.2%}")

    # 步骤5: 提取关键信息
    print("\n" + "="*60)
    print("🔍 关键信息提取")
    print("="*60)

    # 合并所有文本
    all_text = "\n".join([t['text'] for r in all_results for t in r['texts']])

    # 查找关键字段
    keywords = {
        'PO Number': ['Purchase Order', 'PO#', 'Order Number'],
        'Vendor': ['Vendor:', 'Vendor Name'],
        'Date': ['Date:', 'Purchase Order Date', 'Delivery Date'],
        'Ship Name': ['CELEBRITY', 'SOLSTICE'],
        'Products': ['Product #', 'Product Name', 'Order Quantity']
    }

    found_info = {}
    for key, patterns in keywords.items():
        for pattern in patterns:
            if pattern.lower() in all_text.lower():
                found_info[key] = f"✅ 找到关键词: {pattern}"
                break
        if key not in found_info:
            found_info[key] = "❌ 未找到"

    for key, status in found_info.items():
        print(f"{key}: {status}")

    # 步骤6: 生成文本报告
    report_file = os.path.join(OUTPUT_DIR, "ocr_report.txt")
    with open(report_file, 'w', encoding='utf-8') as f:
        f.write("PaddleOCR 识别报告\n")
        f.write("="*60 + "\n\n")
        f.write(f"测试时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
        f.write(f"PDF文件: {PDF_PATH}\n")
        f.write(f"总页数: {len(all_results)}\n")
        f.write(f"总文本数: {total_texts}\n")
        f.write(f"总OCR耗时: {total_ocr_time:.2f}秒\n")
        f.write(f"平均置信度: {avg_confidence:.2%}\n\n")

        f.write("识别的完整文本:\n")
        f.write("="*60 + "\n")
        f.write(all_text)

    print(f"\n📄 文本报告已保存: {report_file}")

    return all_results


def test_paddleocr_japanese():
    """
    测试PaddleOCR日语识别
    """
    print("\n" + "="*60)
    print("🔬 PaddleOCR 日语识别测试")
    print("="*60)

    print("\n⚙️  初始化PaddleOCR (日语模式)...")
    start_init = time.time()
    ocr = PaddleOCR(
        lang='japan'         # 日语模式
    )
    elapsed_init = time.time() - start_init
    print(f"✅ PaddleOCR初始化完成, 耗时{elapsed_init:.2f}秒")

    # 使用已转换的图片
    images_path = [os.path.join(OUTPUT_DIR, f) for f in os.listdir(OUTPUT_DIR) if f.startswith('page_') and f.endswith('.jpg')]

    print(f"\n📖 开始日语OCR识别...")
    all_results = []

    for img_path in images_path:
        if not os.path.exists(img_path):
            continue

        start_ocr = time.time()
        result = ocr.predict(img_path)
        elapsed_ocr = time.time() - start_ocr

        page_texts = []
        if result:
            # PaddleOCR 3.3返回的是列表，第一个元素包含rec_texts
            if isinstance(result, list) and len(result) > 0:
                first_result = result[0]
                if isinstance(first_result, dict) and 'rec_texts' in first_result:
                    rec_texts = first_result['rec_texts']
                    rec_scores = first_result.get('rec_scores', [])

                    for idx, text in enumerate(rec_texts):
                        confidence = rec_scores[idx] if idx < len(rec_scores) else 0.0
                        page_texts.append({
                            'text': text,
                            'confidence': confidence
                        })

        all_results.append({
            'image': os.path.basename(img_path),
            'texts': page_texts,
            'ocr_time': elapsed_ocr
        })

    # 保存日语识别结果
    output_file = os.path.join(OUTPUT_DIR, "paddleocr_japanese_result.json")
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(all_results, f, ensure_ascii=False, indent=2)
    print(f"\n💾 日语识别结果已保存: {output_file}")

    return all_results


if __name__ == "__main__":
    print("\n" + "="*60)
    print("🚀 PaddleOCR 邮轮采购订单PDF识别测试")
    print("="*60)
    print(f"PDF文件: {PDF_PATH}")
    print(f"输出目录: {OUTPUT_DIR}")

    # 确保输出目录存在
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    try:
        # 测试1: 多语言识别 (英语为主)
        print("\n\n### 测试1: 多语言识别 (英语为主) ###")
        results_en = test_paddleocr_multilang()

        # 测试2: 日语识别
        print("\n\n### 测试2: 日语识别 ###")
        results_jp = test_paddleocr_japanese()

        print("\n\n" + "="*60)
        print("✅ 所有测试完成!")
        print("="*60)
        print(f"\n查看结果:")
        print(f"  - 图片: {OUTPUT_DIR}/page_*.jpg")
        print(f"  - JSON结果: {OUTPUT_DIR}/paddleocr_result.json")
        print(f"  - 日语结果: {OUTPUT_DIR}/paddleocr_japanese_result.json")
        print(f"  - 文本报告: {OUTPUT_DIR}/ocr_report.txt")

    except Exception as e:
        print(f"\n❌ 测试失败: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
