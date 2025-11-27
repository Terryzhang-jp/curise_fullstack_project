/**
 * 翻译消息加载器
 * 动态加载翻译文件
 */

import type { SupportedLocale, TranslationMessages } from './types';

// 翻译文件缓存
const messagesCache = new Map<string, TranslationMessages>();

/**
 * 加载通用翻译消息
 */
export async function loadCommonMessages(locale: SupportedLocale): Promise<TranslationMessages> {
  const cacheKey = `common-${locale}`;

  if (messagesCache.has(cacheKey)) {
    return messagesCache.get(cacheKey)!;
  }

  try {
    const messages = await import(`../../locales/common/${locale}.json`);
    const data = messages.default || messages;
    messagesCache.set(cacheKey, data);
    return data;
  } catch (error) {
    console.error(`Failed to load common messages for ${locale}:`, error);
    return {};
  }
}

/**
 * 加载页面专用翻译消息
 */
export async function loadPageMessages(
  locale: SupportedLocale,
  pageName: string
): Promise<TranslationMessages> {
  const cacheKey = `page-${pageName}-${locale}`;

  if (messagesCache.has(cacheKey)) {
    return messagesCache.get(cacheKey)!;
  }

  try {
    const messages = await import(`../../locales/pages/${pageName}/${locale}.json`);
    const data = messages.default || messages;
    messagesCache.set(cacheKey, data);
    return data;
  } catch (error) {
    console.error(`Failed to load page messages for ${pageName} in ${locale}:`, error);
    return {};
  }
}

/**
 * 加载完整的翻译消息（通用 + 页面）
 */
export async function loadMessages(
  locale: SupportedLocale,
  pageName?: string
): Promise<TranslationMessages> {
  const commonMessages = await loadCommonMessages(locale);

  if (!pageName) {
    return commonMessages;
  }

  const pageMessages = await loadPageMessages(locale, pageName);

  // 合并通用消息和页面消息
  return {
    ...commonMessages,
    [pageName]: pageMessages,
  };
}

/**
 * 清除翻译消息缓存
 */
export function clearMessagesCache(): void {
  messagesCache.clear();
}