/**
 * Order Repository Detail Page
 * 订单仓库详情页 - 简洁白色主题
 *
 * @author Claude Code AI Assistant
 * @date 2025-01-28
 */

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useTranslation } from '@/lib/i18n/hooks';
import { format } from 'date-fns';
import orderRepositoryApi, {
  OrderDetailResponse,
  ItemCorrectionRequest,
  OrderHeaderUpdateRequest,
  OrderMatchResponse,
  ProductMatchResult,
} from '@/lib/api/order-repository';
import { excelGeneratorApi, PurchaseOrderRequest, ProductItem } from '@/lib/api/excel-generator';
import OrderReviewForm from '../components/OrderReviewForm';
import EditableOrderItems from '../components/EditableOrderItems';
import VirtualProductList from '../components/VirtualProductList';
import InquirySettingsEditor from '@/components/inquiry/InquirySettingsEditor';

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

  // 产品匹配状态
  const [matchResult, setMatchResult] = useState<OrderMatchResponse | null>(null);
  const [matchLoading, setMatchLoading] = useState(false);

  // 询价单生成状态
  const [generatingExcel, setGeneratingExcel] = useState<number | null>(null); // 正在生成的供应商ID
  const [showInquirySettings, setShowInquirySettings] = useState(false); // 询价单设置编辑器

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

  // 加载产品匹配结果
  const loadMatchResult = useCallback(async (refresh: boolean = false) => {
    try {
      setMatchLoading(true);
      const data = await orderRepositoryApi.matchOrderProducts(orderId, refresh);
      setMatchResult(data);
      if (refresh) {
        toast.success(t('order-repository.matching.refreshSuccess', '匹配结果已刷新'));
      }
    } catch (error: any) {
      console.error('Failed to load match result:', error);
      if (refresh) {
        toast.error(t('order-repository.matching.refreshFailed', '刷新失败'));
      }
    } finally {
      setMatchLoading(false);
    }
  }, [orderId, t]);

  // 按供应商分组匹配结果
  const supplierGroups = useMemo(() => {
    if (!matchResult?.results || !order) return [];

    const groups = new Map<number, {
      supplierId: number;
      supplierName: string;
      items: Array<ProductMatchResult & { orderItem: typeof order.items[0] }>;
    }>();

    matchResult.results.forEach((result) => {
      if (result.is_matched && result.supplier_id && result.supplier_name) {
        const orderItem = order.items.find(item => item.id === result.item_id);
        if (!orderItem) return;

        if (!groups.has(result.supplier_id)) {
          groups.set(result.supplier_id, {
            supplierId: result.supplier_id,
            supplierName: result.supplier_name,
            items: [],
          });
        }
        groups.get(result.supplier_id)!.items.push({ ...result, orderItem });
      }
    });

    return Array.from(groups.values()).sort((a, b) => b.items.length - a.items.length);
  }, [matchResult, order]);

  // 生成询价单Excel
  const handleGenerateExcel = async (supplierId: number, supplierName: string) => {
    if (!order || !matchResult) return;

    const group = supplierGroups.find(g => g.supplierId === supplierId);
    if (!group) return;

    try {
      setGeneratingExcel(supplierId);

      // 构建产品列表
      const products: ProductItem[] = group.items.map((item, index) => ({
        po_number: order.order_number || '',
        product_code: item.product_code || '',
        product_name_en: item.db_product_name || item.product_name || '',
        product_name_jp: item.db_product_name || item.product_name || '',
        pack_size: '',
        quantity: item.orderItem.confirmed_quantity ?? item.orderItem.gemini_quantity ?? item.orderItem.quantity ?? 0,
        unit: item.orderItem.gemini_unit || item.orderItem.unit || 'CT',
        unit_price: item.db_price ?? item.order_price ?? 0,
        amount: (item.orderItem.confirmed_quantity ?? item.orderItem.gemini_quantity ?? item.orderItem.quantity ?? 0) * (item.db_price ?? item.order_price ?? 0),
        currency: 'JPY',
      }));

      // 构建请求
      // 🔧 从订单货币中提取货币代码
      let orderCurrency = 'USD';
      if (order.currency) {
        const currStr = order.currency;
        if (currStr.includes('Australian') || currStr.includes('AUD')) orderCurrency = 'AUD';
        else if (currStr.includes('Japanese') || currStr.includes('JPY') || currStr.includes('円')) orderCurrency = 'JPY';
        else if (currStr.includes('US') || currStr.includes('USD')) orderCurrency = 'USD';
        else if (currStr.includes('Euro') || currStr.includes('EUR')) orderCurrency = 'EUR';
        else if (currStr.length === 3 && currStr === currStr.toUpperCase()) orderCurrency = currStr;
      }
      // 日本订单默认JPY
      if (order.country_id === 9) orderCurrency = 'JPY';

      const request: PurchaseOrderRequest = {
        supplier_id: supplierId,
        supplier_name: supplierName,
        products,
        delivery_date: order.loading_date || new Date().toISOString().slice(0, 10),
        delivery_address: order.destination || '',
        total_amount: products.reduce((sum, p) => sum + p.amount, 0),
        currency: orderCurrency,  // 🔧 使用订单货币而非硬编码JPY
        country_id: order.country_id ?? undefined,
        ship_name: order.ship_name || undefined,
        destination: order.destination || undefined,  // 🆕 传递目的地用于A2表头
      };

      // 生成并下载
      await excelGeneratorApi.generateAndDownloadPurchaseOrder(request);
      toast.success(t('order-repository.inquiry.generateSuccess', '询价单生成成功'));
    } catch (error: any) {
      console.error('Generate Excel error:', error);
      toast.error(t('order-repository.inquiry.generateFailed', '询价单生成失败'));
    } finally {
      setGeneratingExcel(null);
    }
  };

  useEffect(() => {
    loadOrderDetail();
  }, [orderId]);

  // 订单加载完成后加载匹配结果
  useEffect(() => {
    if (order && order.processing_status === 'parsed' || order?.processing_status === 'manually_verified') {
      loadMatchResult();
    }
  }, [order?.id, order?.processing_status]);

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

            {/* 产品匹配结果卡片 */}
            {(isParsed || isVerified) && (
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-gray-900">{t('order-repository.matching.title', '产品匹配')}</h2>
                    {matchLoading && (
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    )}
                  </div>
                  <button
                    onClick={loadMatchResult}
                    disabled={matchLoading}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </div>

                {matchResult ? (
                  <div className="p-5 space-y-4">
                    {/* 匹配统计 */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-green-50 rounded-lg p-3 text-center">
                        <p className="text-2xl font-bold text-green-600">{matchResult.matched_count}</p>
                        <p className="text-xs text-green-600">{t('order-repository.matching.matched', '已匹配')}</p>
                      </div>
                      <div className="bg-red-50 rounded-lg p-3 text-center">
                        <p className="text-2xl font-bold text-red-600">{matchResult.unmatched_count}</p>
                        <p className="text-xs text-red-600">{t('order-repository.matching.unmatched', '未匹配')}</p>
                      </div>
                    </div>

                    {/* 匹配率进度条 */}
                    <div>
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>{t('order-repository.matching.matchRate', '匹配率')}</span>
                        <span>{matchResult.total_items > 0 ? ((matchResult.matched_count / matchResult.total_items) * 100).toFixed(1) : 0}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-500 rounded-full transition-all"
                          style={{ width: `${matchResult.total_items > 0 ? (matchResult.matched_count / matchResult.total_items) * 100 : 0}%` }}
                        />
                      </div>
                    </div>

                    {/* 价格对比 */}
                    {matchResult.matched_count > 0 && (
                      <div className="border-t border-gray-100 pt-4">
                        <p className="text-xs text-gray-500 mb-2">{t('order-repository.matching.priceComparison', '价格对比')}</p>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          <div className="bg-gray-50 rounded p-2">
                            <p className="text-lg font-semibold text-gray-600">{matchResult.price_equal_count}</p>
                            <p className="text-gray-400">{t('order-repository.matching.priceEqual', '价格一致')}</p>
                          </div>
                          <div className="bg-red-50 rounded p-2">
                            <p className="text-lg font-semibold text-red-500">{matchResult.price_higher_count}</p>
                            <p className="text-red-400">{t('order-repository.matching.priceHigher', '价格偏高')}</p>
                          </div>
                          <div className="bg-blue-50 rounded p-2">
                            <p className="text-lg font-semibold text-blue-500">{matchResult.price_lower_count}</p>
                            <p className="text-blue-400">{t('order-repository.matching.priceLower', '价格偏低')}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 金额统计 */}
                    {(() => {
                      // 计算订单总额 (所有商品)
                      const orderTotal = order.items.reduce((sum, item) => {
                        const price = item.confirmed_unit_price ?? item.unit_price ?? item.gemini_unit_price ?? 0;
                        const qty = item.confirmed_quantity ?? item.quantity ?? item.gemini_quantity ?? 0;
                        return sum + (Number(price) * Number(qty));
                      }, 0);

                      // 计算匹配商品的订单金额和数据库金额
                      let matchedOrderTotal = 0;
                      let matchedDbTotal = 0;
                      matchResult.results.forEach(r => {
                        if (r.is_matched && r.order_price !== null && r.db_price !== null) {
                          // 找到对应的订单项获取数量
                          const item = order.items.find(i => i.id === r.item_id);
                          if (item) {
                            const qty = Number(item.confirmed_quantity ?? item.quantity ?? item.gemini_quantity ?? 0);
                            matchedOrderTotal += r.order_price * qty;
                            matchedDbTotal += r.db_price * qty;
                          }
                        }
                      });

                      const netProfit = matchedDbTotal - matchedOrderTotal;
                      const profitPercent = matchedOrderTotal > 0 ? (netProfit / matchedOrderTotal) * 100 : 0;

                      return (
                        <div className="border-t border-gray-100 pt-4">
                          <p className="text-xs text-gray-500 mb-3">{t('order-repository.matching.amountSummary', '金额统计')}</p>

                          {/* 订单总额 */}
                          <div className="flex justify-between items-center py-2 border-b border-gray-50">
                            <span className="text-xs text-gray-500">{t('order-repository.matching.orderTotal', '订单总额')}</span>
                            <span className="text-sm font-medium text-gray-900">${orderTotal.toFixed(2)}</span>
                          </div>

                          {/* 匹配商品订单金额 */}
                          <div className="flex justify-between items-center py-2 border-b border-gray-50">
                            <span className="text-xs text-gray-500">{t('order-repository.matching.matchedOrderAmount', '匹配项订单额')}</span>
                            <span className="text-sm font-medium text-gray-700">${matchedOrderTotal.toFixed(2)}</span>
                          </div>

                          {/* 匹配商品数据库金额 */}
                          <div className="flex justify-between items-center py-2 border-b border-gray-50">
                            <span className="text-xs text-gray-500">{t('order-repository.matching.matchedDbAmount', '匹配项DB额')}</span>
                            <span className="text-sm font-medium text-blue-600">${matchedDbTotal.toFixed(2)}</span>
                          </div>

                          {/* 净收益 */}
                          <div className={`mt-3 p-3 rounded-lg ${netProfit >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                            <div className="flex justify-between items-center">
                              <span className={`text-xs font-medium ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {t('order-repository.matching.netProfit', '净收益')}
                              </span>
                              <div className="text-right">
                                <p className={`text-lg font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {netProfit >= 0 ? '+' : ''}{netProfit.toFixed(2)}
                                </p>
                                <p className={`text-xs ${netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                  {profitPercent >= 0 ? '+' : ''}{profitPercent.toFixed(1)}%
                                </p>
                              </div>
                            </div>
                            <p className="text-xs text-gray-400 mt-2">
                              {t('order-repository.matching.netProfitHint', '数据库价格 - 订单价格 (仅匹配项)')}
                            </p>
                          </div>
                        </div>
                      );
                    })()}

                    {/* 未匹配原因 */}
                    {matchResult.unmatched_count > 0 && (
                      <div className="border-t border-gray-100 pt-4">
                        <p className="text-xs text-gray-500 mb-2">{t('order-repository.matching.failureReasons', '未匹配原因')}</p>
                        <div className="space-y-1 text-xs">
                          {(() => {
                            const reasons: Record<string, number> = {};
                            matchResult.results.forEach(r => {
                              if (!r.is_matched && r.match_failure_reason) {
                                reasons[r.match_failure_reason] = (reasons[r.match_failure_reason] || 0) + 1;
                              }
                            });
                            const reasonLabels: Record<string, string> = {
                              'no_product_code': t('order-repository.matching.reasonNoCode', '无产品代码'),
                              'code_not_found': t('order-repository.matching.reasonCodeNotFound', '代码不存在'),
                              'country_mismatch': t('order-repository.matching.reasonCountry', '国家不匹配'),
                              'port_mismatch': t('order-repository.matching.reasonPort', '港口不匹配'),
                              'date_out_of_range': t('order-repository.matching.reasonDate', '有效期不匹配'),
                              'unknown': t('order-repository.matching.reasonUnknown', '未知原因'),
                            };
                            return Object.entries(reasons).map(([reason, count]) => (
                              <div key={reason} className="flex justify-between items-center bg-gray-50 rounded px-3 py-1.5">
                                <span className="text-gray-600">{reasonLabels[reason] || reason}</span>
                                <span className="font-medium text-gray-900">{count}</span>
                              </div>
                            ));
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-5 text-center text-gray-400 text-sm">
                    {matchLoading ? t('order-repository.matching.loading', '加载中...') : t('order-repository.matching.clickToLoad', '点击刷新加载匹配结果')}
                  </div>
                )}
              </div>
            )}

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
                  matchResults={matchResult?.results}
                />
              )}
            </div>

            {/* 供应商询价单生成 */}
            {matchResult && supplierGroups.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 mt-4 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <h2 className="font-semibold text-gray-900">
                        {t('order-repository.inquiry.title', '供应商询价单')}
                      </h2>
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                        {matchResult.matched_count} {t('order-repository.inquiry.itemsMatched', '件匹配')} → {supplierGroups.length} {t('order-repository.inquiry.suppliers', '供应商')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowInquirySettings(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg"
                        title={t('order-repository.inquiry.settings', '询价单设置')}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {t('order-repository.inquiry.settings', '设置')}
                      </button>
                      <button
                        onClick={() => loadMatchResult(true)}
                        disabled={matchLoading}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg disabled:opacity-50"
                        title={t('order-repository.matching.refresh', '刷新')}
                      >
                        <svg className={`w-4 h-4 ${matchLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        {matchLoading ? t('order-repository.matching.loading', '加载中...') : t('order-repository.matching.refresh', '刷新')}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="space-y-3">
                    {supplierGroups.map((group) => (
                      <div
                        key={group.supplierId}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{group.supplierName}</div>
                            <div className="text-sm text-gray-500">
                              {group.items.length} {t('order-repository.inquiry.products', '件商品')}
                              {' · '}
                              {t('order-repository.inquiry.totalAmount', '总额')}: ¥{group.items.reduce((sum, item) => {
                                const qty = item.orderItem.confirmed_quantity ?? item.orderItem.gemini_quantity ?? item.orderItem.quantity ?? 0;
                                const price = item.db_price ?? item.order_price ?? 0;
                                return sum + qty * price;
                              }, 0).toLocaleString('ja-JP', { minimumFractionDigits: 2 })}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => setShowInquirySettings(true)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          {t('order-repository.inquiry.generateExcel', '生成询价单')}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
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

      {/* 询价单设置编辑器 */}
      {showInquirySettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-[95vw] h-[90vh] flex flex-col overflow-hidden">
            {/* 模态框头部 */}
            <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {t('order-repository.inquiry.settingsTitle', '询价单设置')}
                </h2>
                <p className="text-sm text-gray-500">
                  {t('order-repository.inquiry.settingsDescription', '自定义询价单模板，实时预览Excel效果')}
                </p>
              </div>
              <button
                onClick={() => setShowInquirySettings(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* 设置编辑器 */}
            <div className="flex-1 p-6 overflow-hidden">
              <InquirySettingsEditor
                orderId={orderId}
                orderNumber={order.order_number}
                shipName={order.ship_name || undefined}
                countryId={order.country_id ?? undefined}
                deliveryDate={order.loading_date || undefined}
                deliveryAddress={order.destination || undefined}
                destination={order.destination || undefined}
                supplierGroups={supplierGroups.map(group => ({
                  supplierId: group.supplierId,
                  supplierName: group.supplierName,
                  items: group.items.map(item => ({
                    productCode: item.product_code || undefined,
                    productName: item.db_product_name || item.product_name || '',
                    quantity: item.orderItem.confirmed_quantity ?? item.orderItem.gemini_quantity ?? item.orderItem.quantity ?? 0,
                    unit: item.orderItem.gemini_unit || item.orderItem.unit || 'CT',
                    unitPrice: item.db_price ?? item.order_price ?? 0,
                    currency: 'JPY',
                  })),
                }))}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
