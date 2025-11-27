/**
 * 国际化相关的自定义Hook
 * 提供便捷的翻译和格式化功能
 */

'use client';

import { useIntl } from 'react-intl';
import { useI18n } from './context';
import type { SupportedLocale } from './types';

/**
 * 使用翻译消息的Hook
 * 封装react-intl的useIntl，提供类型安全的翻译功能
 */
export function useTranslation() {
  const intl = useIntl();
  const { locale, isLoading } = useI18n();

  return {
    // 格式化消息
    formatMessage: intl.formatMessage,

    // 简化的翻译函数
    t: (
      id: string,
      defaultMessageOrValues?: string | Record<string, any>,
      values?: Record<string, any>
    ) => {
      try {
          if (typeof defaultMessageOrValues === 'string') {
            return intl.formatMessage(
              { id, defaultMessage: defaultMessageOrValues },
              values
            );
          }
          return intl.formatMessage({ id }, defaultMessageOrValues);
      } catch (error) {
        console.warn(`Translation missing for key: ${id}`);
        // 若提供了默认文案则返回默认，否则返回id
        if (typeof defaultMessageOrValues === 'string') {
          return defaultMessageOrValues;
        }
        return id;
      }
    },

    // 当前语言
    locale,

    // 是否为日语
    isJapanese: locale === 'ja',

    // 是否为中文
    isChinese: locale === 'zh',

    // 加载状态
    isLoading,

    // 格式化数字
    formatNumber: intl.formatNumber,

    // 格式化日期
    formatDate: intl.formatDate,

    // 格式化时间
    formatTime: intl.formatTime,
  };
}

/**
 * 用于页面级翻译的Hook
 * 自动加载页面专用的翻译消息
 */
export function usePageTranslation(pageName: string) {
  const { t, ...rest } = useTranslation();

  // 页面专用的翻译函数，自动添加页面前缀
  const tp = (key: string, values?: Record<string, any>) => {
    return t(`${pageName}.${key}`, values);
  };

  return {
    t,      // 通用翻译
    tp,     // 页面翻译
    ...rest
  };
}

/**
 * 语言偏好检测Hook
 * 检测用户的语言偏好
 */
export function useLanguagePreference(): {
  preferredLocale: SupportedLocale;
  isSystemPreferred: boolean;
} {
  // 简化实现：基于浏览器语言检测
  const detectLanguage = (): SupportedLocale => {
    if (typeof window === 'undefined') return 'zh';

    const browserLang = window.navigator.language || 'zh-CN';

    if (browserLang.startsWith('ja')) {
      return 'ja';
    }

    return 'zh'; // 默认中文
  };

  const preferredLocale = detectLanguage();
  const { locale } = useI18n();

  return {
    preferredLocale,
    isSystemPreferred: locale === preferredLocale,
  };
}
