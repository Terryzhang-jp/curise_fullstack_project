/**
 * 国际化上下文提供者
 * 管理全局语言状态和翻译消息
 */

'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { IntlProvider } from 'react-intl';
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  type SupportedLocale,
  type I18nContextType,
  type TranslationMessages
} from './types';
import { loadCommonMessages } from './messages';

// 创建上下文
const I18nContext = createContext<I18nContextType | undefined>(undefined);

// 上下文提供者属性
interface I18nProviderProps {
  children: React.ReactNode;
  initialLocale?: SupportedLocale;
}

/**
 * 国际化上下文提供者组件
 */
export function I18nProvider({ children, initialLocale }: I18nProviderProps) {
  const [locale, setLocaleState] = useState<SupportedLocale>(initialLocale || DEFAULT_LOCALE);
  const [messages, setMessages] = useState<TranslationMessages>({});
  const [isLoading, setIsLoading] = useState(true);

  // 设置语言并保存到本地存储
  const setLocale = (newLocale: SupportedLocale) => {
    setLocaleState(newLocale);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
    }
  };

  // 初始化：从本地存储读取语言设置
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY) as SupportedLocale;
      if (savedLocale && (savedLocale === 'zh' || savedLocale === 'ja')) {
        setLocaleState(savedLocale);
      }
    }
  }, []);

  // 语言切换时加载翻译消息
  useEffect(() => {
    let isMounted = true;

    const loadTranslations = async () => {
      setIsLoading(true);
      try {
        // 加载通用消息
        const commonMessages = await loadCommonMessages(locale);

        // 扁平化嵌套对象的函数
        const flattenMessages = (obj: any, prefix = ''): any => {
          const flattened: any = {};
          for (const [key, value] of Object.entries(obj)) {
            const newKey = prefix ? `${prefix}.${key}` : key;
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
              Object.assign(flattened, flattenMessages(value, newKey));
            } else {
              flattened[newKey] = value;
            }
          }
          return flattened;
        };

        // 扁平化通用消息并作为基础
        const allMessages = flattenMessages(commonMessages);

        // 动态加载已知的页面翻译文件
        const pageNames = [
          'login',
          'change-password',
          'dashboard',
          'sidebar',
          'products',
          'suppliers',
          'categories',
          'countries',
          'header',
          'ports',
          'ships',
          'cruise-orders',
          'companies',
          'users',
          'orders',
          'data-upload',
          'order-details',
          'order-upload',
          'settings',
          'supplier-products',
          'supplier-categories',
          'system-check',
          'data-upload-validation',
          'data-upload-import',
          'order-repository',
        ]; // 已创建的页面

        for (const pageName of pageNames) {
          try {
            const pageMessages = await import(`../../locales/pages/${pageName}/${locale}.json`);
            const pageData = pageMessages.default || pageMessages;
            // 扁平化页面消息并添加页面前缀
            const flattenedPageMessages = flattenMessages(pageData, pageName);
            Object.assign(allMessages, flattenedPageMessages);
          } catch (pageError) {
            console.warn(`Failed to load page messages for ${pageName}:`, pageError);
          }
        }

        if (isMounted) {
          console.log('Loaded messages for locale:', locale, allMessages); // 调试日志
          console.log('Flattened login.title key:', allMessages['login.title']); // 检查扁平化的键
          console.log('All login keys:', Object.keys(allMessages).filter(k => k.startsWith('login.'))); // 所有login相关的键
          console.log('Email lock keys:', Object.keys(allMessages).filter(k => k.startsWith('email_lock.'))); // 检查email_lock键
          console.log('Sample email_lock.locked_title:', allMessages['email_lock.locked_title']); // 验证具体的键
          setMessages(allMessages);
        }
      } catch (error) {
        console.error('Failed to load translations:', error);
        if (isMounted) {
          setMessages({});
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadTranslations();

    return () => {
      isMounted = false;
    };
  }, [locale]);

  const contextValue: I18nContextType = {
    locale,
    setLocale,
    messages,
    isLoading,
  };

  return (
    <I18nContext.Provider value={contextValue}>
      <IntlProvider
        locale={locale}
        messages={messages}
        onError={() => {
          // 忽略缺失翻译的错误，避免控制台输出过多警告
        }}
      >
        {children}
      </IntlProvider>
    </I18nContext.Provider>
  );
}

/**
 * 使用国际化上下文的Hook
 */
export function useI18n(): I18nContextType {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}
