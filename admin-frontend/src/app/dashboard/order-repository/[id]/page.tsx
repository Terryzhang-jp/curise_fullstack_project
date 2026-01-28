/**
 * Order Repository Detail Page
 * 订单仓库详情页 - 简洁白色主题
 *
 * @author Claude Code AI Assistant
 * @date 2025-01-28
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
  OrderHeaderUpdateRequest,
} from '@/lib/api/order-repository';
import OrderReviewForm from '../components/OrderReviewForm';
import EditableOrderItems from '../components/EditableOrderItems';
import VirtualProductList from '../components/VirtualProductList';

// ==================== 子组件 ====================

// 状态标签
function StatusBadge({ status, t }: { status: string | null; t: (key: string, fallback: string) => string }) {
  const config: Record<string, { labelKey: string; fallback: string; bg: string; text: string }> = {
    uploading: { labelKey: 'order-repository.status.uploading', fallback: '上传中', bg: 'bg-gray-100', text: 'text-gray-600' },
    ocr_processing: { labelKey: 'order-repository.status.ocrProcessing', fallback: 'OCR識別中', bg: 'bg-purple-50', text: 'text-purple-600' },
    gemini_parsing: { labelKey: 'order-repository.status.geminiParsing', fallback: 'AI解析中', bg: 'bg-blue-50', text: 'text-blue-600' },
    parsed: { labelKey: 'order-repository.detail.pendingConfirm', fallback: '待確認', bg: 'bg-amber-50', text: 'text-amber-600' },
    manually_verified: { labelKey: 'order-repository.status.manuallyVerified', fallback: '已核验', bg: 'bg-green-50', text: 'text-green-600' },
    gemini_error: { labelKey: 'order-repository.status.geminiError', fallback: '解析错误', bg: 'bg-red-50', text: 'text-red-600' },
    ocr_error: { labelKey: 'order-repository.status.ocrError', fallback: 'OCR错误', bg: 'bg-red-50', text: 'text-red-600' },
  };

  const c = status ? config[status] : null;
  if (!c) return null;

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
      {t(c.labelKey, c.fallback)}
    </span>
  );
}

// 信息项 (只读)
function InfoRow({ label, value, highlight }: { label: string; value?: string | null; highlight?: boolean }) {
  return (
    <div className="flex justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-gray-500 text-sm">{label}</span>
      <span className={`text-sm font-medium ${highlight ? 'text-blue-600' : 'text-gray-900'}`}>
        {value || '—'}
      </span>
    </div>
  );
}

// 信息项 (可编辑)
function EditableInfoRow({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  defaultPlaceholder?: string;
}) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
      <span className="text-gray-500 text-sm">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || defaultPlaceholder || ''}
        className="text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded px-2 py-1 w-40 text-right focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
}

// ==================== 主组件 ====================
export default function OrderRepositoryDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { t } = useTranslation();
  const orderId = parseInt(params.id as string);

  const [order, setOrder] = useState<OrderDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [quickConfirming, setQuickConfirming] = useState(false);
  const [cancellingVerification, setCancellingVerification] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [converting, setConverting] = useState(false);

  // 订单头部编辑状态
  const [isHeaderEditMode, setIsHeaderEditMode] = useState(false);
  const [headerSaving, setHeaderSaving] = useState(false);
  const [headerForm, setHeaderForm] = useState<OrderHeaderUpdateRequest>({});

  const isProcessing = (status?: string | null) =>
    status && ['uploading', 'ocr_processing', 'gemini_parsing'].includes(status);

  // 加载订单
  const loadOrderDetail = useCallback(async () => {
    try {
      setLoading(true);
      const data = await orderRepositoryApi.getOrderDetail(orderId);
      setOrder(data);
    } catch (error: any) {
      toast.error(t('order-repository.detail.loadFailed', '加载失败'));
      router.push('/dashboard/order-repository');
    } finally {
      setLoading(false);
    }
  }, [orderId, router]);

  useEffect(() => {
    loadOrderDetail();
  }, [orderId]);

  // 自动刷新
  useEffect(() => {
    if (!isProcessing(order?.processing_status)) return;
    const interval = setInterval(loadOrderDetail, 5000);
    return () => clearInterval(interval);
  }, [order?.processing_status, loadOrderDetail]);

  // 快速确认
  const handleQuickConfirm = async () => {
    try {
      setQuickConfirming(true);
      const response = await orderRepositoryApi.quickConfirmOrder(orderId);
      toast.success(response.message);
      loadOrderDetail();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('order-repository.detail.quickConfirmFailed', '确认失败'));
    } finally {
      setQuickConfirming(false);
    }
  };

  // 取消核验
  const handleCancelVerification = async () => {
    try {
      setCancellingVerification(true);
      const response = await orderRepositoryApi.cancelVerification(orderId);
      toast.success(response.message);
      loadOrderDetail();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('order-repository.detail.cancelVerificationFailed', '取消失败'));
    } finally {
      setCancellingVerification(false);
    }
  };

  // 转换订单
  const handleConvert = async () => {
    try {
      setConverting(true);
      const response = await orderRepositoryApi.convertToCruiseOrder(orderId);
      toast.success(t('order-repository.convert.success', '订单已转换'));
      sessionStorage.setItem('cruiseOrderData', JSON.stringify(response));
      router.push('/dashboard/cruise-orders?from=repository');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('order-repository.convert.failed', '转换失败'));
    } finally {
      setConverting(false);
    }
  };

  // 提交审核
  const handleReviewSubmit = async (corrections: ItemCorrectionRequest[]) => {
    try {
      setReviewing(true);
      const response = await orderRepositoryApi.reviewOrder(orderId, { items: corrections });
      toast.success(response.message);
      setShowReviewForm(false);
      loadOrderDetail();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('order-repository.detail.reviewFailed', '审核失败'));
    } finally {
      setReviewing(false);
    }
  };

  // 保存编辑
  const handleEditSave = async (corrections: ItemCorrectionRequest[]) => {
    try {
      setEditSaving(true);
      await orderRepositoryApi.reviewOrder(orderId, { items: corrections });
      toast.success(t('order-repository.edit.saveSuccess', '已保存'));
      setIsEditMode(false);
      loadOrderDetail();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('order-repository.edit.saveFailed', '保存失败'));
    } finally {
      setEditSaving(false);
    }
  };

  // 开始编辑订单头部
  const startHeaderEdit = () => {
    const rawData = (order?.gemini_raw_result as any)?.raw_gemini_data || {};
    const headerData = rawData.header || {};  // header 数据在 raw_gemini_data.header 里
    setHeaderForm({
      ship_name: headerData.ship_name || '',
      destination_port: headerData.destination_port || '',
      loading_date: headerData.loading_date || '',
      port_code: headerData.port_code || '',
      vendor_name: headerData.vendor_name || '',
      vendor_currency: headerData.vendor_currency || '',
      phone: headerData.phone || '',
      fax: headerData.fax || '',
      po_number: headerData.po_number || order?.order_number || '',
      order_date: headerData.order_date || '',
      delivery_location: headerData.delivery_location || '',
      delivery_date: headerData.delivery_date || '',
    });
    setIsHeaderEditMode(true);
  };

  // 保存订单头部
  const handleHeaderSave = async () => {
    try {
      setHeaderSaving(true);
      const response = await orderRepositoryApi.updateOrderHeader(orderId, headerForm);
      toast.success(response.message);
      setIsHeaderEditMode(false);
      loadOrderDetail();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('order-repository.edit.saveFailed', '保存失败'));
    } finally {
      setHeaderSaving(false);
    }
  };

  // 取消头部编辑
  const cancelHeaderEdit = () => {
    setIsHeaderEditMode(false);
    setHeaderForm({});
  };

  // 更新头部表单字段
  const updateHeaderField = (field: keyof OrderHeaderUpdateRequest, value: string) => {
    setHeaderForm((prev) => ({ ...prev, [field]: value }));
  };

  // 格式化
  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    try {
      return format(new Date(dateString), 'yyyy-MM-dd HH:mm');
    } catch {
      return dateString;
    }
  };

  // 加载状态
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-gray-500 text-sm">{t('order-repository.loading', '加载中...')}</p>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const rawGeminiData = (order.gemini_raw_result as any)?.raw_gemini_data || {};
  const rawData = rawGeminiData.header || {};  // header 数据在 raw_gemini_data.header 里
  const isVerified = order.processing_status === 'manually_verified';
  const isParsed = order.processing_status === 'parsed';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部栏 */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <button
            onClick={() => router.push('/dashboard/order-repository')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm">{t('order-repository.detail.backToList', '返回列表')}</span>
          </button>

          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-gray-900">{order.order_number}</h1>
            <StatusBadge status={order.processing_status} t={t} />
          </div>

          <button
            onClick={loadOrderDetail}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* 主内容 */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">

          {/* 左侧: 订单信息 */}
          <div className="col-span-4 space-y-4">
            {/* 订单信息卡片 */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="font-semibold text-gray-900">{t('order-repository.orderInfo.title', '订单信息')}</h2>
                  <StatusBadge status={order.processing_status} t={t} />
                </div>

                {/* 编辑按钮 */}
                {!isHeaderEditMode ? (
                  <button
                    onClick={startHeaderEdit}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    {t('order-repository.detail.editOrder', '编辑')}
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={cancelHeaderEdit}
                      disabled={headerSaving}
                      className="px-2.5 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded disabled:opacity-50"
                    >
                      {t('order-repository.review.cancel', '取消')}
                    </button>
                    <button
                      onClick={handleHeaderSave}
                      disabled={headerSaving}
                      className="px-2.5 py-1 text-xs text-white bg-blue-600 hover:bg-blue-700 rounded disabled:opacity-50"
                    >
                      {headerSaving ? t('order-repository.edit.saving', '保存中...') : t('order-repository.edit.save', '保存')}
                    </button>
                  </div>
                )}
              </div>

              <div className="p-5 space-y-4">
                {/* 船舶信息 */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-1 h-4 bg-amber-400 rounded-full" />
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t('order-repository.orderInfo.shipAndDestination', '船舶 & 航线')}</span>
                  </div>
                  <div className="space-y-0">
                    {isHeaderEditMode ? (
                      <>
                        <EditableInfoRow label={t('order-repository.orderInfo.shipName', '船名')} value={headerForm.ship_name || ''} onChange={(v) => updateHeaderField('ship_name', v)} />
                        <EditableInfoRow label={t('order-repository.orderInfo.destinationPort', '目的港')} value={headerForm.destination_port || ''} onChange={(v) => updateHeaderField('destination_port', v)} />
                        <EditableInfoRow label={t('order-repository.orderInfo.loadingDate', '装货日期')} value={headerForm.loading_date || ''} onChange={(v) => updateHeaderField('loading_date', v)} placeholder="YYYY-MM-DD" />
                        <EditableInfoRow label={t('order-repository.orderInfo.portCode', '港口代码')} value={headerForm.port_code || ''} onChange={(v) => updateHeaderField('port_code', v)} />
                      </>
                    ) : (
                      <>
                        <InfoRow label={t('order-repository.orderInfo.shipName', '船名')} value={rawData.ship_name} />
                        <InfoRow label={t('order-repository.orderInfo.destinationPort', '目的港')} value={rawData.destination_port} />
                        <InfoRow label={t('order-repository.orderInfo.loadingDate', '装货日期')} value={rawData.loading_date} highlight />
                        <InfoRow label={t('order-repository.orderInfo.portCode', '港口代码')} value={rawData.port_code} />
                      </>
                    )}
                  </div>
                </div>

                {/* 供应商信息 */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-1 h-4 bg-purple-400 rounded-full" />
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t('order-repository.orderInfo.supplier', '供应商')}</span>
                  </div>
                  <div className="space-y-0">
                    {isHeaderEditMode ? (
                      <>
                        <EditableInfoRow label={t('order-repository.orderInfo.name', '名称')} value={headerForm.vendor_name || ''} onChange={(v) => updateHeaderField('vendor_name', v)} />
                        <EditableInfoRow label={t('order-repository.orderInfo.currency', '货币')} value={headerForm.vendor_currency || ''} onChange={(v) => updateHeaderField('vendor_currency', v)} placeholder="USD" />
                        <EditableInfoRow label={t('order-repository.orderInfo.phone', '电话')} value={headerForm.phone || ''} onChange={(v) => updateHeaderField('phone', v)} />
                        <EditableInfoRow label={t('order-repository.orderInfo.fax', '传真')} value={headerForm.fax || ''} onChange={(v) => updateHeaderField('fax', v)} />
                      </>
                    ) : (
                      <>
                        <InfoRow label={t('order-repository.orderInfo.name', '名称')} value={rawData.vendor_name} />
                        <InfoRow label={t('order-repository.orderInfo.currency', '货币')} value={rawData.vendor_currency} />
                        <InfoRow label={t('order-repository.orderInfo.phone', '电话')} value={rawData.phone} />
                        <InfoRow label={t('order-repository.orderInfo.fax', '传真')} value={rawData.fax} />
                      </>
                    )}
                  </div>
                </div>

                {/* 订单详情 */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-1 h-4 bg-green-400 rounded-full" />
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{t('order-repository.detail.orderDetails', '订单详情')}</span>
                  </div>
                  <div className="space-y-0">
                    {isHeaderEditMode ? (
                      <>
                        <EditableInfoRow label={t('order-repository.orderInfo.poNumber', 'PO号')} value={headerForm.po_number || ''} onChange={(v) => updateHeaderField('po_number', v)} />
                        <EditableInfoRow label={t('order-repository.orderInfo.orderDate', '订单日期')} value={headerForm.order_date || ''} onChange={(v) => updateHeaderField('order_date', v)} placeholder="YYYY-MM-DD" />
                        <EditableInfoRow label={t('order-repository.orderInfo.deliveryLocation', '交货地点')} value={headerForm.delivery_location || ''} onChange={(v) => updateHeaderField('delivery_location', v)} />
                        <EditableInfoRow label={t('order-repository.orderInfo.deliveryDate', '交货日期')} value={headerForm.delivery_date || ''} onChange={(v) => updateHeaderField('delivery_date', v)} placeholder="YYYY-MM-DD" />
                      </>
                    ) : (
                      <>
                        <InfoRow label={t('order-repository.orderInfo.poNumber', 'PO号')} value={rawData.po_number || order.order_number} />
                        <InfoRow label={t('order-repository.orderInfo.orderDate', '订单日期')} value={rawData.order_date} />
                        <InfoRow label={t('order-repository.orderInfo.deliveryLocation', '交货地点')} value={rawData.delivery_location} />
                        <InfoRow label={t('order-repository.orderInfo.deliveryDate', '交货日期')} value={rawData.delivery_date} />
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 统计卡片 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs text-gray-500 mb-1">{t('order-repository.detail.totalItems', '产品数量')}</p>
                <p className="text-2xl font-semibold text-gray-900">{order.items.length}</p>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <p className="text-xs text-gray-500 mb-1">{t('order-repository.detail.processingTime', '处理耗时')}</p>
                <p className="text-2xl font-semibold text-amber-500">
                  {order.gemini_processing_time ? `${order.gemini_processing_time.toFixed(1)}s` : '—'}
                </p>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
              {isParsed && !order.reviewed_at && (
                <>
                  {order.has_validation_issues ? (
                    <button
                      onClick={() => setShowReviewForm(true)}
                      className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm"
                    >
                      {t('order-repository.detail.startReview', '开始审核')}
                    </button>
                  ) : (
                    <button
                      onClick={handleQuickConfirm}
                      disabled={quickConfirming}
                      className="w-full py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm disabled:opacity-50"
                    >
                      {quickConfirming ? t('order-repository.detail.confirming', '确认中...') : t('order-repository.detail.quickConfirm', '确认订单')}
                    </button>
                  )}
                </>
              )}

              {isVerified && (
                <>
                  <button
                    onClick={handleConvert}
                    disabled={converting}
                    className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm disabled:opacity-50"
                  >
                    {converting ? t('order-repository.convert.converting', '转换中...') : t('order-repository.convert.processOrder', '处理订单 →')}
                  </button>
                  <button
                    onClick={handleCancelVerification}
                    disabled={cancellingVerification}
                    className="w-full py-2.5 bg-white text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-sm disabled:opacity-50"
                  >
                    {cancellingVerification ? t('order-repository.detail.cancelling', '取消中...') : t('order-repository.detail.cancelVerification', '取消核验')}
                  </button>
                </>
              )}

              <div className="text-xs text-gray-400 text-center pt-2">
                {t('order-repository.detail.createdAt', '创建于')} {formatDate(order.created_at)}
              </div>
            </div>
          </div>

          {/* 右侧: 产品列表 */}
          <div className="col-span-8">
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {/* 表头 */}
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="font-semibold text-gray-900">{t('order-repository.detail.productItems', '产品明细')}</h2>
                </div>

                {(isParsed || isVerified) && !isEditMode && (
                  <button
                    onClick={() => setIsEditMode(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    {t('order-repository.detail.editOrder', '编辑')}
                  </button>
                )}
              </div>

              {/* 产品列表 - 使用虚拟滚动 */}
              {isEditMode ? (
                <div className="p-5">
                  <EditableOrderItems
                    items={order.items}
                    onSave={handleEditSave}
                    onCancel={() => setIsEditMode(false)}
                    saving={editSaving}
                  />
                </div>
              ) : (
                <VirtualProductList
                  items={order.items}
                  orderAvgConfidence={order.gemini_avg_confidence ?? order.ocr_avg_confidence}
                  height={500}
                />
              )}
            </div>
          </div>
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
