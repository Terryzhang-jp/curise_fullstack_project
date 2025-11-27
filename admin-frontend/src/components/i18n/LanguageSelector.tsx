/**
 * 语言选择器组件
 * 用于在Header中切换系统语言
 */

'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from '@/lib/i18n/context';
import { SUPPORTED_LANGUAGES, type SupportedLocale } from '@/lib/i18n/types';

interface LanguageSelectorProps {
  variant?: 'default' | 'minimal';
  showLabel?: boolean;
}

export function LanguageSelector({
  variant = 'default',
  showLabel = true
}: LanguageSelectorProps) {
  const { locale, setLocale } = useI18n();

  const currentLanguage = SUPPORTED_LANGUAGES.find(lang => lang.code === locale);

  const handleLanguageChange = (newLocale: string) => {
    console.log('Language changed to:', newLocale); // 调试日志
    setLocale(newLocale as SupportedLocale);
  };

  if (variant === 'minimal') {
    return (
      <div className="flex items-center space-x-2">
        <Globe className="h-4 w-4 text-gray-500" />
        <Select value={locale} onValueChange={handleLanguageChange}>
          <SelectTrigger className="w-20 h-8 text-xs border-gray-300 bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="z-[100]">
            <SelectItem value="zh">中文</SelectItem>
            <SelectItem value="ja">日本語</SelectItem>
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2">
      <Globe className="h-4 w-4 text-gray-500" />
      <Select value={locale} onValueChange={handleLanguageChange}>
        <SelectTrigger className="w-28 h-9 border-gray-300 bg-white">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="z-[100]">
          <SelectItem value="zh">中文 (简体)</SelectItem>
          <SelectItem value="ja">日本語</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}