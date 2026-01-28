/**
 * Order Repository - Main Page
 * 订单仓库主页面 - 订单列表
 *
 * @author Claude Code AI Assistant
 * @date 2025-11-05
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useTranslation } from '@/lib/i18n/hooks';
import orderRepositoryApi, {
  OrderListItem,
  OrderRepositoryStats,
} from '@/lib/api/order-repository';
import OrderUpload from './components/OrderUpload';
import OrderList from './components/OrderList';

type StatusKey =
  | ''
  | 'uploading'
  | 'gemini_parsing'
  | 'gemini_parsed'
  | 'ocr_validating'
  | 'ocr_validated'
  | 'validation_complete'
  | 'manually_verified'
  | 'gemini_error'
  | 'ocr_error';

export default function OrderRepositoryPage() {
  const router = useRouter();
  const { t } = useTranslation();

  // 状态
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [stats, setStats] = useState<OrderRepositoryStats | null>(null);
  const [loading, setLoading] = useState(true);

  // 分页和筛选
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<StatusKey>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [hasIssuesFilter, setHasIssuesFilter] = useState<boolean | undefined>(undefined);

  // 上传对话框
  const [showUploadDialog, setShowUploadDialog] = useState(false);

  // 加载订单列表
  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await orderRepositoryApi.getOrders({
        page,
        page_size: pageSize,
        status: statusFilter || undefined,
        search: searchQuery || undefined,
        has_issues: hasIssuesFilter,
      });

      setOrders(response.items);
      setTotal(response.total);
    } catch (error: any) {
      console.error('Failed to load orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, statusFilter, searchQuery, hasIssuesFilter]);

  // 加载统计信息
  const loadStats = useCallback(async () => {
    try {
      const statsData = await orderRepositoryApi.getRepositoryStats();
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, []);

  // 初始加载
  useEffect(() => {
    loadOrders();
    loadStats();
  }, [loadOrders, loadStats]);

  // 处理上传完成
  const handleUploadComplete = (orderId: number) => {
    setShowUploadDialog(false);
    toast.success(t('order-repository.uploadSuccess', 'Order uploaded successfully'));
    loadOrders();
    loadStats();
    // 跳转到订单详情页
    router.push(`/dashboard/order-repository/${orderId}`);
  };

  // 处理搜索
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setPage(1); // 重置到第一页
  };

  // 处理状态筛选
  const handleStatusFilter = (status: StatusKey) => {
    setStatusFilter(status);
    setPage(1);
  };

  // 处理问题筛选
  const handleIssuesFilter = (hasIssues: boolean | undefined) => {
    setHasIssuesFilter(hasIssues);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setPage(1);
  };

  // 卡片点击行为明确化，避免空key造成误导
  const statFilters: Array<{
    label: string;
    value?: number;
    onClick: () => void;
    active: boolean;
  }> = [
    {
      label: t('order-repository.stats.total', '总订单数'),
      value: stats?.total_orders,
      onClick: () => {
        setStatusFilter('');
        setHasIssuesFilter(undefined);
      },
      active: statusFilter === '' && hasIssuesFilter === undefined,
    },
    {
      label: t('order-repository.stats.completed', '已完成'),
      value: stats?.completed_orders,
      onClick: () => handleStatusFilter('validation_complete'),
      active: statusFilter === 'validation_complete',
    },
    {
      label: t('order-repository.stats.pending', '待处理'),
      value: stats?.pending_orders,
      onClick: () => {
        // 待处理定义为非验证完成/审核，重置为“全部”再用hasIssues筛选为空
        setStatusFilter('ocr_validating');
        setHasIssuesFilter(undefined);
      },
      active: statusFilter === 'ocr_validating',
    },
    {
      label: t('order-repository.stats.withIssues', '有问题'),
      value: stats?.orders_with_issues,
      onClick: () => {
        setHasIssuesFilter(true);
        setStatusFilter('');
      },
      active: hasIssuesFilter === true,
    },
  ];

  // 处理查看详情
  const handleViewDetail = (orderId: number) => {
    router.push(`/dashboard/order-repository/${orderId}`);
  };

  // 处理删除订单
  const handleDelete = async (orderId: number) => {
    // 找到订单信息用于确认对话框
    const order = orders.find(o => o.id === orderId);
    const orderNumber = order?.order_number || `#${orderId}`;

    // 显示确认对话框
    if (!window.confirm(
      t('order-repository.deleteConfirm', `确定要删除订单 ${orderNumber} 吗？此操作不可撤销，将删除所有相关数据和上传的文件。`, { orderNumber })
    )) {
      return;
    }

    try {
      await orderRepositoryApi.deleteOrder(orderId);
      toast.success(t('order-repository.deleteSuccess', '订单删除成功'));

      // 重新加载订单列表和统计信息
      loadOrders();
      loadStats();
    } catch (error: any) {
      console.error('Failed to delete order:', error);
      toast.error(
        t('order-repository.deleteFailed', '删除订单失败: ') +
        (error.response?.data?.detail || error.message || 'Unknown error')
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* 页面标题 */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          {t('order-repository.title', '订单仓库')}
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          {t(
            'order-repository.subtitle',
            '双重解析验证系统 - Gemini + PaddleOCR'
          )}
        </p>
      </div>

      {/* 统计卡片 */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statFilters.map((card) => (
            <button
              key={card.label}
              onClick={card.onClick}
              className={`text-left bg-white rounded-lg border p-4 transition ${
                card.active ? 'border-gray-900' : 'border-gray-200'
              }`}
            >
              <div className="text-sm text-gray-600">{card.label}</div>
              <div className="text-2xl font-semibold text-gray-900">
                {card.value !== undefined ? card.value : '-'}
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {t('order-repository.actions.filterByStatus', '点击筛选此状态')}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* 操作栏 */}
      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          {/* 左侧：上传按钮 */}
          <button
            onClick={() => setShowUploadDialog(true)}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors flex items-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
              />
            </svg>
            {t('order-repository.uploadNew', '上传新订单')}
          </button>

          {/* 右侧：搜索和筛选 */}
          <div className="flex flex-col sm:flex-row gap-3 flex-1 sm:max-w-2xl">
            {/* 搜索框 */}
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder={t('order-repository.searchPlaceholder', '搜索订单号...')}
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent pr-8"
              />
              {searchQuery && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label={t('common.clear', '清除')}
                >
                  ×
                </button>
              )}
            </div>

            {/* 状态筛选 */}
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilter(e.target.value as StatusKey)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent bg-white"
            >
              <option value="">
                {t('order-repository.allStatuses', '所有状态')}
              </option>
              <option value="uploading">{t('order-repository.status.uploading', '上传中')}</option>
              <option value="gemini_parsing">{t('order-repository.status.geminiParsing', 'AI解析中')}</option>
              <option value="gemini_parsed">{t('order-repository.status.geminiParsed', '解析完成')}</option>
              <option value="ocr_validating">{t('order-repository.status.ocrValidating', 'OCR验证中')}</option>
              <option value="ocr_validated">{t('order-repository.status.ocrValidated', 'OCR完成')}</option>
              <option value="validation_complete">{t('order-repository.status.validationComplete', '验证完成')}</option>
              <option value="manually_verified">{t('order-repository.status.manuallyVerified', '人工核验完成')}</option>
            </select>

            {/* 问题筛选 */}
            <select
              value={hasIssuesFilter === undefined ? '' : hasIssuesFilter.toString()}
              onChange={(e) =>
                handleIssuesFilter(
                  e.target.value === '' ? undefined : e.target.value === 'true'
                )
              }
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent bg-white"
            >
              <option value="">
                {t('order-repository.allOrders', '所有订单')}
              </option>
              <option value="true">
                {t('order-repository.withIssues', '有验证问题')}
              </option>
              <option value="false">
                {t('order-repository.noIssues', '无问题')}
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* 订单列表 */}
      <OrderList
        orders={orders}
        loading={loading}
        onViewDetail={handleViewDetail}
        onRefresh={loadOrders}
        onDelete={handleDelete}
      />

      {/* 分页 */}
      {total > pageSize && (
        <div className="mt-6 flex items-center justify-between bg-white rounded-lg shadow px-4 py-3">
          <div className="text-sm text-gray-600">
            {t('order-repository.pagination.showing', '显示')} {(page - 1) * pageSize + 1} -{' '}
            {Math.min(page * pageSize, total)} / {total}{' '}
            {t('order-repository.pagination.items', '条')}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('order-repository.pagination.prev', '上一页')}
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page * pageSize >= total}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t('order-repository.pagination.next', '下一页')}
            </button>
          </div>
        </div>
      )}

      {/* 上传对话框 */}
      {showUploadDialog && (
        <OrderUpload
          onClose={() => setShowUploadDialog(false)}
          onUploadComplete={handleUploadComplete}
        />
      )}
    </div>
  );
}
