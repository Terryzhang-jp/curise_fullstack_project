/**
 * OrderList Component
 * 订单列表组件 - 简约卡片布局
 */

'use client';

import { useTranslation } from '@/lib/i18n/hooks';
import { format } from 'date-fns';
import { zhCN, ja } from 'date-fns/locale';
import OrderStatusBadge from './OrderStatusBadge';
import type { OrderListItem } from '@/lib/api/order-repository';

interface OrderListProps {
  orders: OrderListItem[];
  loading: boolean;
  onViewDetail: (orderId: number) => void;
  onRefresh: () => void;
  onDelete: (orderId: number) => void;
}

export default function OrderList({ orders, loading, onViewDetail, onRefresh, onDelete }: OrderListProps) {
  const { t, locale } = useTranslation();

  const getDateLocale = () => {
    if (locale === 'zh') return zhCN;
    if (locale === 'ja') return ja;
    return undefined;
  };

  const formatDate = (dateString: string | null, formatStr: string = 'MM-dd HH:mm') => {
    if (!dateString) return '-';
    try {
      return format(new Date(dateString), formatStr, { locale: getDateLocale() });
    } catch {
      return dateString;
    }
  };

  // 计算截止日期状态
  const getDeadlineStatus = (loadingDate: string | null) => {
    if (!loadingDate) return 'none';
    try {
      const deadline = new Date(loadingDate);
      const now = new Date();
      const diffDays = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays < 0) return 'overdue'; // 已过期
      if (diffDays <= 7) return 'urgent';  // 7天内
      return 'normal';
    } catch {
      return 'none';
    }
  };

  // 加载状态
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="animate-spin h-8 w-8 border-2 border-gray-300 border-t-gray-600 rounded-full" />
      </div>
    );
  }

  // 空状态
  if (orders.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-lg">{t('order-repository.noOrders', '暂无订单')}</p>
        <p className="text-sm mt-1">{t('order-repository.uploadFirst', '点击上方按钮上传第一个订单')}</p>
      </div>
    );
  }

  // 卡片列表
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {orders.map((order) => {
        const deadlineStatus = getDeadlineStatus(order.loading_date);
        const borderClass =
          deadlineStatus === 'overdue' ? 'border-2 border-red-500' :
          deadlineStatus === 'urgent' ? 'border-2 border-orange-400' :
          'border border-gray-200 hover:border-gray-300';

        return (
          <div
            key={order.id}
            onClick={() => onViewDetail(order.id)}
            className={`bg-white rounded-lg ${borderClass} hover:shadow-sm transition-all cursor-pointer`}
          >
          {/* 头部 */}
          <div className="p-4 pb-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="font-medium text-gray-900 truncate">
                  {order.order_number}
                </div>
                {order.ship_name && (
                  <div className="text-sm text-gray-500 truncate mt-0.5">
                    {order.ship_name}
                    {order.ship_code && <span className="text-gray-400"> · {order.ship_code}</span>}
                  </div>
                )}
              </div>
              <OrderStatusBadge status={order.processing_status} size="sm" />
            </div>
          </div>

          {/* 信息 */}
          <div className="px-4 pb-3 space-y-1.5 text-sm text-gray-600">
            {order.destination && (
              <div className="truncate">
                {order.destination}
                {order.port_code && <span className="text-gray-400"> ({order.port_code})</span>}
              </div>
            )}
            <div className="flex items-center justify-between">
              <span>
                {t('order-repository.table.loadingDate', '装货')}: {order.loading_date ? formatDate(order.loading_date, 'MM-dd') : '-'}
              </span>
              <span>{order.total_items || 0} {t('order-repository.table.items', '件')}</span>
            </div>
          </div>

          {/* 底部 */}
          <div className="px-4 py-2.5 border-t border-gray-100 flex items-center justify-between text-xs">
            <div>
              {order.has_validation_issues ? (
                <span className="text-amber-600">
                  {order.validation_issues_count} {t('order-repository.table.issues', '个问题')}
                </span>
              ) : order.processing_status === 'manually_verified' ? (
                <span className="text-green-600">{t('order-repository.status.manuallyVerified', '已核验')}</span>
              ) : (
                <span className="text-gray-400">{formatDate(order.created_at)}</span>
              )}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(order.id);
              }}
              className="text-gray-400 hover:text-red-500 p-1 -m-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
        );
      })}
    </div>
  );
}
