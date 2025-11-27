/**
 * 国际化类型定义
 * 支持的语言代码和相关接口
 */

// 支持的语言代码
export type SupportedLocale = 'zh' | 'ja';

// 语言配置接口
export interface LanguageConfig {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  flag: string;
}

// 翻译消息接口
export interface TranslationMessages {
  [key: string]: string | TranslationMessages;
}

// 国际化上下文接口
export interface I18nContextType {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  messages: TranslationMessages;
  isLoading: boolean;
}

// 支持的语言列表
export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    code: 'zh',
    name: 'Chinese',
    nativeName: '中文',
    flag: '🇨🇳',
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    flag: '🇯🇵',
  },
];

// 默认语言
export const DEFAULT_LOCALE: SupportedLocale = 'zh';

// 本地存储键名
export const LOCALE_STORAGE_KEY = 'cruise-system-locale';