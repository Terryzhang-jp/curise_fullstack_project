/**
 * 匹配原因翻译器
 * 将后端返回的中文匹配原因翻译为对应的语言
 */

type Locale = 'zh' | 'ja';

// 定义匹配原因的映射表
const matchReasonMap: Record<Locale, Record<string, string>> = {
  zh: {
    '产品代码+国家+港口完全匹配': '产品代码+国家+港口完全匹配',
    '名称相似度': '名称相似度',
    '地理位置匹配': '地理位置匹配',
    '送货时间在有效期内': '送货时间在有效期内',
    '送货时间超出有效期范围': '送货时间超出有效期范围',
    '无明显匹配特征': '无明显匹配特征',
    '时间验证失败': '时间验证失败',
    '匹配过程出错': '匹配过程出错'
  },
  ja: {
    '产品代码+国家+港口完全匹配': '商品コード+国+港が完全一致',
    '名称相似度': '名称類似度',
    '地理位置匹配': '地理的位置の一致',
    '送货时间在有效期内': '配送日が有効期限内',
    '送货时间超出有效期范围': '配送日が有効期限外',
    '无明显匹配特征': '明確な一致特徴なし',
    '时间验证失败': '時間検証失敗',
    '匹配过程出错': 'マッチング処理エラー'
  }
};

/**
 * 翻译匹配原因
 * @param reason 原始匹配原因（中文）
 * @param locale 目标语言
 * @returns 翻译后的匹配原因
 */
export function translateMatchReason(reason: string, locale: Locale): string {
  if (!reason) return reason;

  // 处理带数值的原因，如 "名称相似度 (0.95)"
  const patterns = [
    { regex: /名称相似度\s*\(([\d.]+)\)/, key: '名称相似度' },
    { regex: /地理位置匹配\s*\(([\d.]+)\)/, key: '地理位置匹配' }
  ];

  for (const pattern of patterns) {
    const match = reason.match(pattern.regex);
    if (match) {
      const translatedKey = matchReasonMap[locale][pattern.key] || pattern.key;
      return `${translatedKey} (${match[1]})`;
    }
  }

  // 处理组合原因（用分号分隔）
  if (reason.includes(';')) {
    return reason.split(';')
      .map(part => translateSingleReason(part.trim(), locale))
      .filter(part => part) // 过滤空字符串
      .join('; ');
  }

  // 处理单个原因
  return translateSingleReason(reason, locale);
}

/**
 * 翻译单个匹配原因
 * @param reason 单个原因
 * @param locale 目标语言
 * @returns 翻译后的原因
 */
function translateSingleReason(reason: string, locale: Locale): string {
  if (!reason) return '';

  // 处理带括号的时间验证失败
  if (reason.includes('(时间验证失败)')) {
    const baseReason = reason.replace(' (时间验证失败)', '').trim();
    const translatedBase = matchReasonMap[locale][baseReason] || baseReason;
    const translatedSuffix = matchReasonMap[locale]['时间验证失败'] || '时间验证失败';
    return `${translatedBase} (${translatedSuffix})`;
  }

  // 处理 "匹配过程出错: xxx" 格式
  if (reason.startsWith('匹配过程出错:')) {
    const errorMessage = reason.substring('匹配过程出错:'.length).trim();
    const translatedPrefix = matchReasonMap[locale]['匹配过程出错'] || '匹配过程出错';
    return `${translatedPrefix}: ${errorMessage}`;
  }

  // 直接查找翻译
  return matchReasonMap[locale][reason] || reason;
}

/**
 * 检查是否需要翻译（是否包含中文）
 * @param text 要检查的文本
 * @returns 是否包含中文
 */
export function containsChinese(text: string): boolean {
  return /[\u4e00-\u9fa5]/.test(text);
}

/**
 * 智能翻译匹配原因
 * 只在包含中文时才翻译，避免不必要的处理
 * @param reason 原始匹配原因
 * @param locale 目标语言
 * @returns 翻译后的匹配原因
 */
export function smartTranslateMatchReason(reason: string, locale: Locale): string {
  // 如果不包含中文，直接返回
  if (!containsChinese(reason)) {
    return reason;
  }

  // 如果目标语言是中文，也直接返回
  if (locale === 'zh') {
    return reason;
  }

  // 否则进行翻译
  return translateMatchReason(reason, locale);
}