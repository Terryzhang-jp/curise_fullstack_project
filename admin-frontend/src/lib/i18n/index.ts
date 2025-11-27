/**
 * 国际化模块入口文件
 * 统一导出所有i18n相关的功能
 */

// 类型定义
export type {
  SupportedLocale,
  LanguageConfig,
  TranslationMessages,
  I18nContextType,
} from './types';

export {
  SUPPORTED_LANGUAGES,
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
} from './types';

// 上下文和Provider
export { I18nProvider, useI18n } from './context';

// Hook
export {
  useTranslation,
  usePageTranslation,
  useLanguagePreference,
} from './hooks';

// 消息加载器
export {
  loadCommonMessages,
  loadPageMessages,
  loadMessages,
  clearMessagesCache,
} from './messages';

// 组件
export { LanguageSelector } from '../components/i18n/LanguageSelector';