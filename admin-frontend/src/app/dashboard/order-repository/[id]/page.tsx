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

export default function OrderRepositoryDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { t } = useTranslation();
  const orderId = parseInt(params.id as string);

  // 状态
  const [order, setOrder] = useState<OrderDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'items'>('overview');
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
    if (!window.confirm('确定要将此订单转入邮轮订单处理流程吗？')) {
      return;
    }

    try {
      setConverting(true);
      const response = await orderRepositoryApi.convertToCruiseOrder(orderId);
      toast.success('订单已转换，正在跳转到订单处理页面...');

      // 将数据存入sessionStorage供cruise-orders页面使用
      sessionStorage.setItem('cruiseOrderData', JSON.stringify(response));

      // 跳转到cruise-orders页面
      router.push('/dashboard/cruise-orders?from=repository');
    } catch (error: any) {
      console.error('Convert failed:', error);
      toast.error(
        error.response?.data?.detail || '转换失败，请重试'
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
                  <span className="font-medium text-red-800">已过截止日期</span>
                  <span className="text-red-600 ml-2">
                    装货日期 {deadlineInfo.date}，已超过 {Math.abs(deadlineInfo.diffDays)} 天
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
                  <span className="font-medium text-orange-800">即将到期</span>
                  <span className="text-orange-600 ml-2">
                    装货日期 {deadlineInfo.date}，还剩 {deadlineInfo.diffDays} 天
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
            {/* 编辑订单按钮 */}
            {(order.processing_status === 'validation_complete' || order.processing_status === 'manually_verified') && !isEditMode && (
              <button
                onClick={() => {
                  setIsEditMode(true);
                  setActiveTab('items');
                }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                {t('orderRepository.detail.editOrder', '编辑订单')}
              </button>
            )}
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
                      转换中...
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
                      处理订单
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 性能指标卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600">
            {t('orderRepository.detail.geminiTime', 'Gemini处理时间')}
          </div>
          <div className="text-2xl font-bold text-blue-600">
            {formatTime(order.gemini_processing_time)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {t('orderRepository.detail.confidence', '置信度')}: {order.gemini_avg_confidence?.toFixed(1)}%
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600">
            {t('orderRepository.detail.ocrTime', 'OCR处理时间')}
          </div>
          <div className="text-2xl font-bold text-purple-600">
            {formatTime(order.ocr_processing_time)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {t('orderRepository.detail.confidence', '置信度')}: {order.ocr_avg_confidence?.toFixed(1)}%
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600">
            {t('orderRepository.detail.totalItems', '产品明细数')}
          </div>
          <div className="text-2xl font-bold text-gray-900">{order.items.length}</div>
          <div className="text-xs text-gray-500 mt-1">
            {t('orderRepository.detail.totalLines', '总行数')}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="text-sm text-gray-600">
            {t('orderRepository.detail.validationIssues', '验证问题')}
          </div>
          <div
            className={`text-2xl font-bold ${
              order.validation_issues_count > 0 ? 'text-red-600' : 'text-green-600'
            }`}
          >
            {order.validation_issues_count}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {order.has_validation_issues
              ? t('orderRepository.detail.needReview', '需要审核')
              : t('orderRepository.detail.allGood', '全部一致')}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 md:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600">
                {t('orderRepository.detail.fallbackUsed', '兜底行数')}
              </div>
              <div className="text-2xl font-bold text-amber-600">{fallbackCount}</div>
            </div>
            {hasIssues && (
              <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                {t('orderRepository.detail.foundIssues', '发现问题')}
              </span>
            )}
          </div>
          <div className="text-xs text-gray-500 mt-2">
            {t(
              'orderRepository.detail.fallbackHint',
              '当OCR对齐不可靠时，会使用Gemini值兜底。请关注兜底行的准确性。'
            )}
          </div>
        </div>
      </div>

      {/* Tab导航 */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {t('orderRepository.detail.tabs.overview', '概览')}
            </button>
            <button
              onClick={() => setActiveTab('items')}
              className={`px-6 py-4 text-sm font-medium border-b-2 ${
                activeTab === 'items'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {t('orderRepository.detail.tabs.items', '产品明细')}
              {order.validation_issues_count > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-full">
                  {order.validation_issues_count}
                </span>
              )}
              {fallbackCount > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-amber-100 text-amber-800 rounded-full">
                  {fallbackCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* Tab内容 */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 订单信息 */}
              {order.gemini_raw_result && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    订单信息
                  </h3>
                  {(() => {
                    const rawData = (order.gemini_raw_result as any)?.raw_gemini_data || {};
                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* 左侧 - 买方信息 */}
                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-gray-700 border-b pb-2">采购方</h4>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <span className="text-gray-500">PO号:</span>
                            <span className="font-medium">{rawData.po_number || order.order_number}</span>

                            <span className="text-gray-500">订单日期:</span>
                            <span>{rawData.order_date || '-'}</span>

                            <span className="text-gray-500">Reference:</span>
                            <span>{rawData.reference_number || '-'}</span>

                            <span className="text-gray-500">Account:</span>
                            <span>{rawData.account_number || '-'}</span>

                            <span className="text-gray-500">交货地点:</span>
                            <span>{rawData.delivery_location || '-'}</span>

                            <span className="text-gray-500">交货日期:</span>
                            <span>{rawData.delivery_date || '-'}</span>

                            <span className="text-gray-500">预计交货:</span>
                            <span>{rawData.expected_delivery_date || '-'}</span>
                          </div>
                        </div>

                        {/* 右侧 - 供应商信息 */}
                        <div className="space-y-3">
                          <h4 className="text-sm font-medium text-gray-700 border-b pb-2">供应商</h4>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <span className="text-gray-500">名称:</span>
                            <span className="font-medium">{rawData.vendor_name || '-'}</span>

                            <span className="text-gray-500">地址:</span>
                            <span className="col-span-1">{rawData.vendor_address || '-'}</span>

                            <span className="text-gray-500">电话:</span>
                            <span>{rawData.phone || '-'}</span>

                            <span className="text-gray-500">传真:</span>
                            <span>{rawData.fax || '-'}</span>

                            <span className="text-gray-500">货币:</span>
                            <span>{rawData.vendor_currency || '-'}</span>
                          </div>
                        </div>

                        {/* 船舶和目的地信息 */}
                        <div className="space-y-3 md:col-span-2">
                          <h4 className="text-sm font-medium text-gray-700 border-b pb-2">船舶 & 目的地</h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                            <span className="text-gray-500">船名:</span>
                            <span className="font-medium">{rawData.ship_name || '-'}</span>

                            <span className="text-gray-500">目的港:</span>
                            <span>{rawData.destination_port || '-'}</span>

                            <span className="text-gray-500">港口代码:</span>
                            <span>{rawData.port_code || '-'}</span>

                            <span className="text-gray-500">装货日期:</span>
                            <span className="text-blue-600 font-medium">{rawData.loading_date || '-'}</span>
                          </div>
                        </div>

                        {/* 备注 */}
                        {rawData.comments && (
                          <div className="md:col-span-2">
                            <h4 className="text-sm font-medium text-gray-700 border-b pb-2 mb-2">备注</h4>
                            <pre className="text-xs text-gray-600 whitespace-pre-wrap bg-gray-50 p-3 rounded max-h-40 overflow-y-auto">
                              {rawData.comments}
                            </pre>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* 处理时间线 */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {t('orderRepository.detail.timeline', '处理时间线')}
                </h3>
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
                  <div className="space-y-4">
                    {/* 上传 */}
                    <div className="relative flex items-start gap-4 pl-10">
                      <div className="absolute left-0 w-8 h-8 bg-gray-100 border-2 border-gray-300 rounded-full flex items-center justify-center">
                        <span className="text-xs">1</span>
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {t('orderRepository.detail.timeline.uploaded', '订单上传')}
                        </div>
                        <div className="text-xs text-gray-500">{formatDate(order.created_at)}</div>
                      </div>
                    </div>

                    {/* Gemini解析 */}
                    {order.gemini_completed_at && (
                      <div className="relative flex items-start gap-4 pl-10">
                        <div className="absolute left-0 w-8 h-8 bg-blue-100 border-2 border-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-xs">2</span>
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">
                            {t('orderRepository.detail.timeline.geminiComplete', 'Gemini解析完成')}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDate(order.gemini_completed_at)}
                          </div>
                          <div className="text-xs text-blue-600 mt-1">
                            {t('orderRepository.detail.processingTime', '耗时')}: {formatTime(order.gemini_processing_time)}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* OCR验证 */}
                    {order.ocr_completed_at && (
                      <div className="relative flex items-start gap-4 pl-10">
                        <div className="absolute left-0 w-8 h-8 bg-purple-100 border-2 border-purple-500 rounded-full flex items-center justify-center">
                          <span className="text-xs">3</span>
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">
                            {t('orderRepository.detail.timeline.ocrComplete', 'OCR验证完成')}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDate(order.ocr_completed_at)}
                          </div>
                          <div className="text-xs text-purple-600 mt-1">
                            {t('orderRepository.detail.processingTime', '耗时')}: {formatTime(order.ocr_processing_time)}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 验证完成 */}
                    {order.validation_completed_at && (
                      <div className="relative flex items-start gap-4 pl-10">
                        <div className="absolute left-0 w-8 h-8 bg-teal-100 border-2 border-teal-500 rounded-full flex items-center justify-center">
                          <span className="text-xs">4</span>
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">
                            {t('orderRepository.detail.timeline.validationComplete', '交叉验证完成')}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDate(order.validation_completed_at)}
                          </div>
                          {order.has_validation_issues && (
                            <div className="text-xs text-red-600 mt-1">
                              {t('orderRepository.detail.foundIssues', '发现')} {order.validation_issues_count} {t('orderRepository.detail.issues', '个问题')}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* 人工核验完成 */}
                    {order.reviewed_at && (
                      <div className="relative flex items-start gap-4 pl-10">
                        <div className="absolute left-0 w-8 h-8 bg-green-100 border-2 border-green-500 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">
                            {t('orderRepository.detail.timeline.manuallyVerified', '人工核验完成')}
                          </div>
                          <div className="text-xs text-gray-500">{formatDate(order.reviewed_at)}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 错误信息 */}
              {(order.gemini_error_message || order.ocr_error_message) && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-red-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-red-800">
                        {t('orderRepository.detail.errorOccurred', '处理错误')}
                      </div>
                      {order.gemini_error_message && (
                        <div className="text-xs text-red-700 mt-1">
                          Gemini: {order.gemini_error_message}
                        </div>
                      )}
                      {order.ocr_error_message && (
                        <div className="text-xs text-red-700 mt-1">
                          OCR: {order.ocr_error_message}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'items' && (
            <div className="space-y-4">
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
                <>
                  <div className="flex flex-wrap gap-3 text-sm text-gray-700">
                    <span>
                      {t('orderRepository.detail.totalItems', '产品明细数')}: {order.items.length}
                    </span>
                    <span>
                      {t('orderRepository.detail.validationIssues', '验证问题')}: {order.validation_issues_count}
                    </span>
                    <span>
                      {t('orderRepository.detail.fallbackUsed', '兜底行数')}: {fallbackCount}
                    </span>
                  </div>

                  {/* 产品匹配结果 */}
                  {matchLoading ? (
                    <div className="bg-gray-50 rounded-lg p-4 flex items-center gap-3">
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm text-gray-600">正在匹配产品...</span>
                    </div>
                  ) : matchResults ? (
                    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-gray-900">产品匹配结果</h4>
                        <button
                          onClick={loadMatchResults}
                          className="text-xs text-blue-600 hover:text-blue-800"
                        >
                          刷新
                        </button>
                      </div>

                      {/* 匹配统计 */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div className="bg-gray-50 rounded p-2">
                          <div className="text-gray-500">匹配成功</div>
                          <div className="font-bold text-green-600">
                            {matchResults.matched_count}/{matchResults.total_items}
                          </div>
                        </div>
                        <div className="bg-gray-50 rounded p-2">
                          <div className="text-gray-500">价格偏高</div>
                          <div className="font-bold text-red-600">{matchResults.price_higher_count}</div>
                        </div>
                        <div className="bg-gray-50 rounded p-2">
                          <div className="text-gray-500">价格偏低</div>
                          <div className="font-bold text-green-600">{matchResults.price_lower_count}</div>
                        </div>
                        <div className="bg-gray-50 rounded p-2">
                          <div className="text-gray-500">价格一致</div>
                          <div className="font-bold text-gray-600">{matchResults.price_equal_count}</div>
                        </div>
                      </div>

                      {/* 匹配详情表格 */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-gray-200">
                              <th className="text-left py-2 px-2 font-medium text-gray-600">行</th>
                              <th className="text-left py-2 px-2 font-medium text-gray-600">产品代码</th>
                              <th className="text-left py-2 px-2 font-medium text-gray-600">产品名称</th>
                              <th className="text-left py-2 px-2 font-medium text-gray-600">匹配</th>
                              <th className="text-right py-2 px-2 font-medium text-gray-600">订单价格</th>
                              <th className="text-right py-2 px-2 font-medium text-gray-600">数据库价格</th>
                              <th className="text-right py-2 px-2 font-medium text-gray-600">差异</th>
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
                  ) : order.country_id ? (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-700">
                      无法加载产品匹配结果
                    </div>
                  ) : (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-500">
                      订单未关联国家，无法进行产品匹配
                    </div>
                  )}

                  <ValidationDiffView items={order.items} />
                </>
              )}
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
