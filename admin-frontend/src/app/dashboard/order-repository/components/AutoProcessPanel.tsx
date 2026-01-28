/**
 * AutoProcessPanel Component
 * 自动处理状态面板 - 显示询价单生成进度和结果
 *
 * 设计原则：
 * - 组件自治：自己管理状态，不依赖父组件刷新
 * - 避免循环：使用 ref 追踪状态，防止无限刷新
 * - 懒加载：仅在需要时才请求 API
 */

'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { usePageTranslation } from '@/lib/i18n/hooks';
import orderRepositoryApi, {
  AutoProcessStatusResponse,
  SupplierFileInfo,
} from '@/lib/api/order-repository';

interface AutoProcessPanelProps {
  orderId: number;
  processingStatus: string | null;
  initialStatus?: AutoProcessStatusResponse | null; // 预加载的状态数据
  onStatusChange?: (status: AutoProcessStatusResponse | null) => void; // 状态变化回调
}

export default function AutoProcessPanel({
  orderId,
  processingStatus,
  initialStatus = null,
  onStatusChange,
}: AutoProcessPanelProps) {
  const { tp } = usePageTranslation('order-repository');

  // 状态 - 使用预加载的数据初始化
  const [autoProcessStatus, setAutoProcessStatus] = useState<AutoProcessStatusResponse | null>(initialStatus);
  const [error, setError] = useState<string | null>(null);

  // Refs 用于追踪状态，避免不必要的重复请求
  const isLoadingRef = useRef(false);
  const hasLoadedRef = useRef(false);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastStatusRef = useRef<string | null>(null);

  // 清理轮询
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  // 加载自动处理状态
  const loadAutoProcessStatus = useCallback(async () => {
    // 防止并发请求
    if (isLoadingRef.current) return;

    isLoadingRef.current = true;
    setError(null);

    try {
      const status = await orderRepositoryApi.getAutoProcessStatus(orderId);
      setAutoProcessStatus(status);
      lastStatusRef.current = status.status;

      // 根据状态决定是否继续轮询
      if (status.status === 'completed' || status.status === 'failed') {
        stopPolling();
      }
    } catch (err: any) {
      console.error('Failed to load auto process status:', err);
      // 404 表示还没有自动处理记录，这是正常的
      if (err.response?.status === 404) {
        setAutoProcessStatus(null);
      } else {
        setError(err.response?.data?.detail || err.message || 'Failed to load status');
      }
      stopPolling();
    } finally {
      isLoadingRef.current = false;
    }
  }, [orderId, stopPolling]);

  // 启动轮询
  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) return; // 已经在轮询

    pollingIntervalRef.current = setInterval(() => {
      loadAutoProcessStatus();
    }, 3000);
  }, [loadAutoProcessStatus]);

  // 当 initialStatus 变化时更新状态（父组件预加载）
  useEffect(() => {
    if (initialStatus) {
      setAutoProcessStatus(initialStatus);
      hasLoadedRef.current = true; // 标记已有数据
    }
  }, [initialStatus]);

  // 初始加载 - 仅在 manually_verified 状态且没有预加载数据时触发
  useEffect(() => {
    if (processingStatus !== 'manually_verified') {
      // 不是已核验状态，重置
      hasLoadedRef.current = false;
      stopPolling();
      setAutoProcessStatus(null);
      return;
    }

    // 如果已有预加载数据，跳过请求
    if (hasLoadedRef.current || initialStatus) return;

    hasLoadedRef.current = true;
    loadAutoProcessStatus();
  }, [processingStatus, loadAutoProcessStatus, stopPolling, initialStatus]);

  // 根据状态决定是否启动轮询
  useEffect(() => {
    if (autoProcessStatus?.status === 'processing') {
      startPolling();
    }

    return () => {
      stopPolling();
    };
  }, [autoProcessStatus?.status, startPolling, stopPolling]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  // 如果不是已核验状态，不显示面板
  if (processingStatus !== 'manually_verified') {
    return null;
  }

  // 如果还没有自动处理状态或状态为 pending，不显示面板
  if (!autoProcessStatus || autoProcessStatus.status === 'pending') {
    return null;
  }

  // 状态配置
  const statusConfig: Record<
    string,
    { icon: React.ReactNode; bgColor: string; borderColor: string; textColor: string }
  > = {
    processing: {
      icon: (
        <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      ),
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-700',
    },
    completed: {
      icon: (
        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-700',
    },
    failed: {
      icon: (
        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-700',
    },
  };

  const config = statusConfig[autoProcessStatus.status] || statusConfig.processing;

  // 获取国际化的状态消息（不使用后端返回的中文 message）
  const getStatusMessage = (status: string): string => {
    const key = `autoProcess.statusMessage.${status}` as const;
    return tp(key) || autoProcessStatus.message;
  };

  // 手动刷新
  const handleRefresh = () => {
    hasLoadedRef.current = false;
    loadAutoProcessStatus();
  };

  return (
    <div className={`rounded-lg border ${config.borderColor} ${config.bgColor} mb-4 overflow-hidden`}>
      {/* 标题栏 */}
      <div className="px-6 py-3 border-b border-opacity-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {config.icon}
          <div>
            <h3 className={`text-sm font-medium ${config.textColor}`}>
              {tp('autoProcess.title')}
            </h3>
            <p className={`text-xs ${config.textColor} opacity-75`}>
              {getStatusMessage(autoProcessStatus.status)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {autoProcessStatus.status === 'processing' && (
            <span className="text-xs text-blue-600 animate-pulse">
              {tp('autoProcess.polling')}
            </span>
          )}
          {autoProcessStatus.status !== 'processing' && (
            <button
              onClick={handleRefresh}
              className={`text-xs ${config.textColor} hover:underline`}
            >
              {tp('detail.refresh')}
            </button>
          )}
        </div>
      </div>

      {/* 处理中状态 */}
      {autoProcessStatus.status === 'processing' && (
        <div className="px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="h-2 bg-blue-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full animate-pulse"
                  style={{ width: '60%' }}
                />
              </div>
            </div>
            <span className="text-xs text-blue-600">{tp('autoProcess.processing')}</span>
          </div>
          <div className="mt-3 text-xs text-blue-600 space-y-1">
            <p>• {tp('autoProcess.step1')}</p>
            <p>• {tp('autoProcess.step2')}</p>
            <p>• {tp('autoProcess.step3')}</p>
          </div>
        </div>
      )}

      {/* 完成状态 - 显示结果 */}
      {autoProcessStatus.status === 'completed' && autoProcessStatus.result && (
        <div className="px-6 py-4">
          {/* 统计摘要 */}
          <div className="flex items-center gap-6 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-700">
                {autoProcessStatus.result.total_suppliers}
              </div>
              <div className="text-xs text-green-600">{tp('autoProcess.suppliers')}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-700">
                {autoProcessStatus.result.total_products}
              </div>
              <div className="text-xs text-green-600">{tp('autoProcess.products')}</div>
            </div>
          </div>

          {/* 供应商文件列表 */}
          <div className="space-y-2">
            <h4 className="text-xs font-medium text-gray-600 uppercase tracking-wide">
              {tp('autoProcess.generatedFiles')}
            </h4>
            <div className="bg-white rounded-lg border border-gray-200 divide-y divide-gray-100">
              {autoProcessStatus.result.suppliers.map((supplier: SupplierFileInfo) => (
                <div
                  key={supplier.supplier_id}
                  className="px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {supplier.supplier_name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {supplier.products_count} {tp('autoProcess.items')}
                      </div>
                    </div>
                  </div>
                  <a
                    href={supplier.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1.5"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    {tp('autoProcess.download')}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* 完成时间 */}
          {autoProcessStatus.completed_at && (
            <div className="mt-3 text-xs text-gray-500 text-right">
              {tp('autoProcess.completedAt')}: {new Date(autoProcessStatus.completed_at).toLocaleString()}
            </div>
          )}
        </div>
      )}

      {/* 失败状态 */}
      {autoProcessStatus.status === 'failed' && (
        <div className="px-6 py-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-medium text-red-700">{tp('autoProcess.failed')}</p>
              <p className="text-xs text-red-600 mt-1">{autoProcessStatus.error}</p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            className="mt-3 px-3 py-1.5 text-xs font-medium text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
          >
            {tp('autoProcess.retry')}
          </button>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="px-6 py-3 bg-red-50 border-t border-red-100">
          <p className="text-xs text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
}
