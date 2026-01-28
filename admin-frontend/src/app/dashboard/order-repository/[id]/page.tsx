/**
 * Order Repository Detail Page
 * 订单仓库详情页
 *
 * @author Claude Code AI Assistant
 * @date 2025-11-05
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useTranslation } from '@/lib/i18n/hooks';
import { format } from 'date-fns';
import orderRepositoryApi, {
  OrderDetailResponse,
  ItemCorrectionRequest,
  OrderMatchResponse,
} from '@/lib/api/order-repository';
import OrderStatusBadge from '../components/OrderStatusBadge';
import ValidationDiffView from '../components/ValidationDiffView';
import OrderReviewForm from '../components/OrderReviewForm';
import EditableOrderItems from '../components/EditableOrderItems';
// import AutoProcessPanel from '../components/AutoProcessPanel'; // TODO: Enable when API is ready

export default function OrderRepositoryDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { t } = useTranslation();
  const orderId = parseInt(params.id as string);

  // 状态
  const [order, setOrder] = useState<OrderDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [quickConfirming, setQuickConfirming] = useState(false);
  const [cancellingVerification, setCancellingVerification] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [matchResults, setMatchResults] = useState<OrderMatchResponse | null>(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [converting, setConverting] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const isProcessing = (status?: string | null) =>
    status &&
    !['manually_verified', 'validation_complete', 'gemini_error', 'ocr_error'].includes(status);

  // 加载订单详情
  const loadOrderDetail = useCallback(async () => {
    try {
      setLoading(true);
      const data = await orderRepositoryApi.getOrderDetail(orderId);
      setOrder(data);
      setLastUpdated(new Date());
    } catch (error: any) {
      console.error('Failed to load order detail:', error);
      toast.error(t('orderRepository.detail.loadFailed', 'Failed to load order details'));
      router.push('/dashboard/order-repository');
    } finally {
      setLoading(false);
    }
  }, [orderId, router, t]);

  useEffect(() => {
    loadOrderDetail();
  }, [orderId]);

  // 加载产品匹配结果
  const loadMatchResults = useCallback(async () => {
    if (!order?.country_id) return;

    try {
      setMatchLoading(true);
      const results = await orderRepositoryApi.matchOrderProducts(orderId);
      setMatchResults(results);
    } catch (error: any) {
      console.error('Failed to load match results:', error);
    } finally {
      setMatchLoading(false);
    }
  }, [orderId, order?.country_id]);

  // 当订单加载完成后，自动加载匹配结果
  useEffect(() => {
    if (order && order.country_id) {
      loadMatchResults();
    }
  }, [order?.id, order?.country_id]);

  // 自动刷新：如果订单还在处理中，每5秒刷新一次
  useEffect(() => {
    if (!isProcessing(order?.processing_status)) return;
    const interval = setInterval(() => {
      loadOrderDetail();
    }, 5000);
    return () => clearInterval(interval);
  }, [order?.processing_status, loadOrderDetail]);

  const handleManualRefresh = () => {
    loadOrderDetail();
  };

  // 提交审核
  const handleReviewSubmit = async (corrections: ItemCorrectionRequest[]) => {
    try {
      setReviewing(true);
      const response = await orderRepositoryApi.reviewOrder(orderId, { items: corrections });
      toast.success(response.message);
      setShowReviewForm(false);
      loadOrderDetail(); // 重新加载
    } catch (error: any) {
      console.error('Review failed:', error);
      toast.error(
        error.response?.data?.detail || t('orderRepository.detail.reviewFailed', 'Review failed')
      );
    } finally {
      setReviewing(false);
    }
  };

  // 快速确认（用于无差异订单）
  const handleQuickConfirm = async () => {
    if (!window.confirm(t('orderRepository.detail.quickConfirmPrompt', '确认订单数据无误，完成人工核验？'))) {
      return;
    }

    try {
      setQuickConfirming(true);
      const response = await orderRepositoryApi.quickConfirmOrder(orderId);
      toast.success(response.message);
      loadOrderDetail(); // 重新加载
    } catch (error: any) {
      console.error('Quick confirm failed:', error);
      toast.error(
        error.response?.data?.detail || t('orderRepository.detail.quickConfirmFailed', '快速确认失败')
      );
    } finally {
      setQuickConfirming(false);
    }
  };

  // 取消人工核验
  const handleCancelVerification = async () => {
    if (!window.confirm(t('orderRepository.detail.cancelVerificationPrompt', '确定要取消人工核验吗？订单将恢复为待核验状态。'))) {
      return;
    }

    try {
      setCancellingVerification(true);
      const response = await orderRepositoryApi.cancelVerification(orderId);
      toast.success(response.message);
      loadOrderDetail(); // 重新加载
    } catch (error: any) {
      console.error('Cancel verification failed:', error);
      toast.error(
        error.response?.data?.detail || t('orderRepository.detail.cancelVerificationFailed', '取消核验失败')
      );
    } finally {
      setCancellingVerification(false);
    }
  };

  // 处理订单（转换为cruise-order格式）
  const handleConvertToCruiseOrder = async () => {
    if (!window.confirm(t('orderRepository.convert.confirm', '确定要将此订单转入邮轮订单处理流程吗？'))) {
      return;
    }

    try {
      setConverting(true);
      const response = await orderRepositoryApi.convertToCruiseOrder(orderId);
      toast.success(t('orderRepository.convert.success', '订单已转换，正在跳转到订单处理页面...'));

      // 将数据存入sessionStorage供cruise-orders页面使用
      sessionStorage.setItem('cruiseOrderData', JSON.stringify(response));

      // 跳转到cruise-orders页面
      router.push('/dashboard/cruise-orders?from=repository');
    } catch (error: any) {
      console.error('Convert failed:', error);
      toast.error(
        error.response?.data?.detail || t('orderRepository.convert.failed', '转换失败，请重试')
      );
    } finally {
      setConverting(false);
    }
  };

  // 保存编辑
  const handleEditSave = async (corrections: ItemCorrectionRequest[]) => {
    try {
      setEditSaving(true);
      const response = await orderRepositoryApi.reviewOrder(orderId, { items: corrections });
      toast.success(t('orderRepository.edit.saveSuccess', '修改已保存'));
      setIsEditMode(false);
      loadOrderDetail();
    } catch (error: any) {
      console.error('Save edit failed:', error);
      toast.error(
        error.response?.data?.detail || t('orderRepository.edit.saveFailed', '保存失败')
      );
    } finally {
      setEditSaving(false);
    }
  };

  // 格式化日期
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    try {
      return format(new Date(dateString), 'yyyy-MM-dd HH:mm:ss');
    } catch {
      return dateString;
    }
  };

  // 格式化时间
  const formatTime = (seconds: number | null) => {
    if (seconds === null) return '-';
    if (seconds < 60) return `${seconds.toFixed(1)}${t('orderRepository.time.seconds', '秒')}`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}${t('orderRepository.time.minutes', '分')} ${remainingSeconds.toFixed(0)}${t('orderRepository.time.seconds', '秒')}`;
  };

  // 计算截止日期状态
  const getDeadlineInfo = () => {
    const rawData = (order?.gemini_raw_result as any)?.raw_gemini_data;
    const loadingDateStr = rawData?.loading_date;
    if (!loadingDateStr) return null;

    try {
      // 解析日期字符串
      let deadline: Date | null = null;
      const dateStr = loadingDateStr.replace(',', '').trim();
      const formats = [
        { regex: /^(\w{3})\s+(\d{1,2})\s+(\d{4})$/, parse: (m: string[]) => new Date(`${m[1]} ${m[2]}, ${m[3]}`) },
        { regex: /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, parse: (m: string[]) => new Date(parseInt(m[3]), parseInt(m[1]) - 1, parseInt(m[2])) },
      ];

      for (const fmt of formats) {
        const match = dateStr.match(fmt.regex);
        if (match) {
          deadline = fmt.parse(match);
          break;
        }
      }

      if (!deadline || isNaN(deadline.getTime())) return null;

      const now = new Date();
      const diffDays = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      return {
        date: loadingDateStr,
        diffDays,
        status: diffDays < 0 ? 'overdue' : diffDays <= 7 ? 'urgent' : 'normal'
      };
    } catch {
      return null;
    }
  };

  const fallbackCount =
    (order?.validation_summary as any)?.summary?.fallback_count ??
    (order?.ocr_raw_result as any)?.fallback_count ??
    0;
  const hasIssues = !!order?.has_validation_issues;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <svg
            className="animate-spin h-12 w-12 text-blue-600 mx-auto"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <div className="mt-4 text-gray-600">{t('orderRepository.loading', '加载中...')}</div>
        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* 顶部导航 */}
      <div className="mb-6">
        <button
          onClick={() => router.push('/dashboard/order-repository')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          {t('orderRepository.detail.backToList', '返回订单列表')}
        </button>

        {/* 截止日期提醒 */}
        {(() => {
          const deadlineInfo = getDeadlineInfo();
          if (!deadlineInfo) return null;

          if (deadlineInfo.status === 'overdue') {
            return (
              <div className="mb-4 p-3 bg-red-50 border-2 border-red-500 rounded-lg flex items-center gap-3">
                <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div>
                  <span className="font-medium text-red-800">{t('orderRepository.deadline.overdue', '已过截止日期')}</span>
                  <span className="text-red-600 ml-2">
                    {t('orderRepository.deadline.overdueDetail', '装货日期 {date}，已超过 {days} 天', { date: deadlineInfo.date, days: Math.abs(deadlineInfo.diffDays) })}
                  </span>
                </div>
              </div>
            );
          }

          if (deadlineInfo.status === 'urgent') {
            return (
              <div className="mb-4 p-3 bg-orange-50 border-2 border-orange-400 rounded-lg flex items-center gap-3">
                <svg className="w-5 h-5 text-orange-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div>
                  <span className="font-medium text-orange-800">{t('orderRepository.deadline.urgent', '即将到期')}</span>
                  <span className="text-orange-600 ml-2">
                    {t('orderRepository.deadline.urgentDetail', '装货日期 {date}，还剩 {days} 天', { date: deadlineInfo.date, days: deadlineInfo.diffDays })}
                  </span>
                </div>
              </div>
            );
          }

          return null;
        })()}

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{order.order_number}</h1>
            <p className="mt-2 text-sm text-gray-600">
              {t('orderRepository.detail.createdAt', '创建时间')}: {formatDate(order.created_at)}
            </p>
            {lastUpdated && (
              <p className="mt-1 text-xs text-gray-500">
                {t('orderRepository.detail.lastUpdated', '最后刷新')}: {formatDate(lastUpdated.toISOString())}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleManualRefresh}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0A8.003 8.003 0 015.002 15m0 0H4" />
              </svg>
              {t('orderRepository.detail.refresh', '刷新')}
            </button>
            <OrderStatusBadge status={order.processing_status} size="lg" />
            {order.processing_status === 'validation_complete' && !order.reviewed_at && !isEditMode && (
              <>
                {order.has_validation_issues ? (
                  /* 有差异：显示开始审核按钮 */
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {t('orderRepository.detail.startReview', '开始审核')}
                  </button>
                ) : (
                  /* 无差异：显示快速确认按钮 */
                  <button
                    onClick={handleQuickConfirm}
                    disabled={quickConfirming}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {quickConfirming ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        {t('orderRepository.detail.confirming', '确认中...')}
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        {t('orderRepository.detail.quickConfirm', '快速确认')}
                      </>
                    )}
                  </button>
                )}
              </>
            )}
            {/* 已核验订单显示取消核验按钮和处理订单按钮 */}
            {order.processing_status === 'manually_verified' && (
              <>
                <button
                  onClick={handleCancelVerification}
                  disabled={cancellingVerification || converting}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {cancellingVerification ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      {t('orderRepository.detail.cancelling', '取消中...')}
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                        />
                      </svg>
                      {t('orderRepository.detail.cancelVerification', '取消核验')}
                    </>
                  )}
                </button>
                {/* 处理订单按钮 */}
                <button
                  onClick={handleConvertToCruiseOrder}
                  disabled={converting || cancellingVerification}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {converting ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      {t('orderRepository.convert.converting', '转换中...')}
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                      {t('orderRepository.convert.processOrder', '处理订单')}
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 订单详情 - 紧凑横向布局 */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-4">
          {/* 紧凑信息行 */}
          {(() => {
            const rawData = (order.gemini_raw_result as any)?.raw_gemini_data || {};
            return (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">{t('orderRepository.compact.shipName', '船名')}:</span>
                  <span className="font-medium text-gray-900">{rawData.ship_name || '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">{t('orderRepository.compact.destination', '目的港')}:</span>
                  <span className="font-medium text-gray-900">{rawData.destination_port || '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">{t('orderRepository.compact.loadingDate', '積載日')}:</span>
                  <span className="font-medium text-blue-600">{rawData.loading_date || '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">{t('orderRepository.compact.supplier', 'サプライヤー')}:</span>
                  <span className="font-medium text-gray-900">{rawData.vendor_name || '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">{t('orderRepository.compact.currency', '通貨')}:</span>
                  <span className="font-medium text-gray-900">{rawData.vendor_currency || '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">{t('orderRepository.compact.createdAt', '作成日時')}:</span>
                  <span className="font-medium text-gray-900">{formatDate(order.created_at)}</span>
                </div>
                {/* 展开/收起按钮 */}
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="ml-auto flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs"
                >
                  <span>{showDetails ? t('orderRepository.compact.collapse', '詳細を隠す') : t('orderRepository.compact.expand', '詳細を展開')}</span>
                  <svg
                    className={`w-4 h-4 transition-transform ${showDetails ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            );
          })()}

          {/* 展开的详细信息 */}
          {showDetails && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              {(() => {
                const rawData = (order.gemini_raw_result as any)?.raw_gemini_data || {};
                return (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* 采购方信息 */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700">{t('orderRepository.orderInfo.buyer', '采购方')}</h4>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span className="text-gray-500">PO号:</span>
                          <span className="font-medium">{rawData.po_number || order.order_number}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">订单日期:</span>
                          <span>{rawData.order_date || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">交货地点:</span>
                          <span>{rawData.delivery_location || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">交货日期:</span>
                          <span>{rawData.delivery_date || '-'}</span>
                        </div>
                      </div>
                    </div>

                    {/* 供应商信息 */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700">{t('orderRepository.orderInfo.supplier', '供应商')}</h4>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span className="text-gray-500">名称:</span>
                          <span className="font-medium">{rawData.vendor_name || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">电话:</span>
                          <span>{rawData.phone || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">传真:</span>
                          <span>{rawData.fax || '-'}</span>
                        </div>
                      </div>
                    </div>

                    {/* 处理状态 */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-gray-700">{t('orderRepository.detail.processingStatus', '处理状态')}</h4>
                      <div className="text-sm space-y-1">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Gemini耗时:</span>
                          <span className="text-blue-600">{formatTime(order.gemini_processing_time)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">OCR耗时:</span>
                          <span className="text-purple-600">{formatTime(order.ocr_processing_time)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">验证问题:</span>
                          <span className={order.validation_issues_count > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                            {order.validation_issues_count}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">兜底行数:</span>
                          <span className={fallbackCount > 0 ? 'text-amber-600 font-medium' : 'text-gray-600'}>
                            {fallbackCount}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 错误信息 */}
              {(order.gemini_error_message || order.ocr_error_message) && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <div className="text-xs">
                      {order.gemini_error_message && <div className="text-red-700">Gemini: {order.gemini_error_message}</div>}
                      {order.ocr_error_message && <div className="text-red-700">OCR: {order.ocr_error_message}</div>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 见积依赖书の自动生成 - 占位区域 */}
      {order.processing_status === 'manually_verified' && (
        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {t('orderRepository.autoProcess.title', '見積依頼書の自動生成')}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {t('orderRepository.autoProcess.description', 'サプライヤー数: {supplierCount} / 製品数: {productCount}', {
                  supplierCount: 1,
                  productCount: order.items.length
                })}
              </p>
            </div>
            <button
              onClick={handleConvertToCruiseOrder}
              disabled={converting}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {converting ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  {t('orderRepository.autoProcess.generating', '生成中...')}
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {t('orderRepository.autoProcess.generate', '生成してダウンロード')}
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 製品明細 */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              {t('orderRepository.detail.productDetails', '製品明細')}
              <span className="ml-2 text-sm font-normal text-gray-500">
                ({order.items.length} {t('orderRepository.detail.items', '件')})
              </span>
              {order.validation_issues_count > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-full">
                  {order.validation_issues_count} {t('orderRepository.detail.issues', '个问题')}
                </span>
              )}
              {fallbackCount > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-amber-100 text-amber-800 rounded-full">
                  {fallbackCount} {t('orderRepository.detail.fallback', '兜底')}
                </span>
              )}
            </h3>
            {/* 编辑按钮 */}
            {(order.processing_status === 'validation_complete' || order.processing_status === 'manually_verified') && !isEditMode && (
              <button
                onClick={() => setIsEditMode(true)}
                className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                {t('orderRepository.detail.edit', '編集')}
              </button>
            )}
          </div>
        </div>

        <div className="p-4">
          {isEditMode ? (
            /* 编辑模式 */
            <EditableOrderItems
              items={order.items}
              onSave={handleEditSave}
              onCancel={() => setIsEditMode(false)}
              saving={editSaving}
            />
          ) : (
            /* 只读模式 */
            <div className="space-y-4">
              {/* 产品匹配结果 */}
              {matchLoading ? (
                <div className="bg-gray-50 rounded-lg p-4 flex items-center gap-3">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm text-gray-600">{t('orderRepository.matching.loading', '正在匹配产品...')}</span>
                </div>
              ) : matchResults ? (
                <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">{t('orderRepository.matching.title', '产品匹配结果')}</h4>
                    <button
                      onClick={loadMatchResults}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      {t('orderRepository.matching.refresh', '刷新')}
                    </button>
                  </div>

                  {/* 匹配统计 */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div className="bg-gray-50 rounded p-2">
                      <div className="text-gray-500">{t('orderRepository.matching.matchedSuccess', '匹配成功')}</div>
                      <div className="font-bold text-green-600">
                        {matchResults.matched_count}/{matchResults.total_items}
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <div className="text-gray-500">{t('orderRepository.matching.priceHigher', '价格偏高')}</div>
                      <div className="font-bold text-red-600">{matchResults.price_higher_count}</div>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <div className="text-gray-500">{t('orderRepository.matching.priceLower', '价格偏低')}</div>
                      <div className="font-bold text-green-600">{matchResults.price_lower_count}</div>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <div className="text-gray-500">{t('orderRepository.matching.priceEqual', '价格一致')}</div>
                      <div className="font-bold text-gray-600">{matchResults.price_equal_count}</div>
                    </div>
                  </div>

                  {/* 匹配详情表格 */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-2 px-2 font-medium text-gray-600">{t('orderRepository.matching.row', '行')}</th>
                          <th className="text-left py-2 px-2 font-medium text-gray-600">{t('orderRepository.matching.productCode', '产品代码')}</th>
                          <th className="text-left py-2 px-2 font-medium text-gray-600">{t('orderRepository.matching.productName', '产品名称')}</th>
                          <th className="text-left py-2 px-2 font-medium text-gray-600">{t('orderRepository.matching.matched', '匹配')}</th>
                          <th className="text-right py-2 px-2 font-medium text-gray-600">{t('orderRepository.matching.orderPrice', '订单价格')}</th>
                          <th className="text-right py-2 px-2 font-medium text-gray-600">{t('orderRepository.matching.dbPrice', '数据库价格')}</th>
                          <th className="text-right py-2 px-2 font-medium text-gray-600">{t('orderRepository.matching.diff', '差异')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {matchResults.results.map((result) => (
                          <tr key={result.item_id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-2 px-2 text-gray-500">{result.line_number}</td>
                            <td className="py-2 px-2 font-mono text-xs">{result.product_code || '-'}</td>
                            <td className="py-2 px-2 max-w-[200px] truncate" title={result.product_name || ''}>
                              {result.product_name || '-'}
                            </td>
                            <td className="py-2 px-2">
                              {result.is_matched ? (
                                <span className="text-green-600">✓</span>
                              ) : (
                                <span className="text-red-500">✗</span>
                              )}
                            </td>
                            <td className="py-2 px-2 text-right font-mono">
                              {result.order_price?.toFixed(2) || '-'}
                            </td>
                            <td className="py-2 px-2 text-right font-mono">
                              {result.db_price?.toFixed(2) || '-'}
                            </td>
                            <td className="py-2 px-2 text-right">
                              {result.price_status === 'higher' && (
                                <span className="text-red-600 font-medium">
                                  +{result.price_diff?.toFixed(2)} ({result.price_diff_percent?.toFixed(1)}%)
                                </span>
                              )}
                              {result.price_status === 'lower' && (
                                <span className="text-green-600 font-medium">
                                  {result.price_diff?.toFixed(2)} ({result.price_diff_percent?.toFixed(1)}%)
                                </span>
                              )}
                              {result.price_status === 'equal' && (
                                <span className="text-gray-500">-</span>
                              )}
                              {result.price_status === 'unknown' && (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {/* ValidationDiffView - Gemini/OCR/比较 视图 */}
              <ValidationDiffView items={order.items} />
            </div>
          )}
        </div>
      </div>

      {/* 审核表单 */}
      {showReviewForm && (
        <OrderReviewForm
          order={order}
          onClose={() => setShowReviewForm(false)}
          onSubmit={handleReviewSubmit}
          submitting={reviewing}
        />
      )}
    </div>
  );
}
