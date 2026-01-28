/**
 * OrderStatusBadge Component
 * 订单状态徽章组件 - 新版流程
 *
 * 状态流程: uploading → ocr_processing → gemini_parsing → parsed → manually_verified
 *
 * @author Claude Code AI Assistant
 * @date 2025-01-28
 */

'use client';

import { useTranslation } from '@/lib/i18n/hooks';

interface OrderStatusBadgeProps {
  status: string | null;
  size?: 'sm' | 'md' | 'lg';
}

export default function OrderStatusBadge({ status, size = 'md' }: OrderStatusBadgeProps) {
  const { t } = useTranslation();

  // 新版状态配置: uploading → ocr_processing → gemini_parsing → parsed → manually_verified
  const statusConfig: Record<
    string,
    {
      label: string;
      color: string;
      bgColor: string;
      borderColor: string;
      icon: string;
    }
  > = {
    uploading: {
      label: t('order-repository.status.uploading', '上传中'),
      color: 'text-gray-700',
      bgColor: 'bg-gray-100',
      borderColor: 'border-gray-300',
      icon: '📤',
    },
    ocr_processing: {
      label: t('order-repository.status.ocrProcessing', 'OCR识别中'),
      color: 'text-purple-700',
      bgColor: 'bg-purple-100',
      borderColor: 'border-purple-300',
      icon: '🔍',
    },
    gemini_parsing: {
      label: t('order-repository.status.geminiParsing', 'AI解析中'),
      color: 'text-blue-700',
      bgColor: 'bg-blue-100',
      borderColor: 'border-blue-300',
      icon: '🤖',
    },
    parsed: {
      label: t('order-repository.status.parsed', '解析完成'),
      color: 'text-teal-700',
      bgColor: 'bg-teal-100',
      borderColor: 'border-teal-300',
      icon: '✓',
    },
    manually_verified: {
      label: t('order-repository.status.manuallyVerified', '已核验'),
      color: 'text-emerald-700',
      bgColor: 'bg-emerald-100',
      borderColor: 'border-emerald-300',
      icon: '✓✓',
    },
    gemini_error: {
      label: t('order-repository.status.geminiError', '解析错误'),
      color: 'text-red-700',
      bgColor: 'bg-red-100',
      borderColor: 'border-red-300',
      icon: '❌',
    },
    ocr_error: {
      label: t('order-repository.status.ocrError', 'OCR错误'),
      color: 'text-red-700',
      bgColor: 'bg-red-100',
      borderColor: 'border-red-300',
      icon: '❌',
    },
    // 兼容旧状态（向后兼容）
    validation_complete: {
      label: t('order-repository.status.parsed', '解析完成'),
      color: 'text-teal-700',
      bgColor: 'bg-teal-100',
      borderColor: 'border-teal-300',
      icon: '✓',
    },
  };

  const config = status ? statusConfig[status] : null;

  if (!config) {
    return (
      <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
        {t('order-repository.status.unknown', '未知状态')}
      </span>
    );
  }

  // 尺寸配置
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${config.color} ${config.bgColor} ${config.borderColor} ${sizeClasses[size]}`}
    >
      <span>{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
}
