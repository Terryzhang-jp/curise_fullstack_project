'use client';

/**
 * InquirySettingsEditor - 询价单设置编辑器
 * 左右分栏布局：左侧设置表单，右侧实时Excel预览
 *
 * @author Claude Code AI Assistant
 * @date 2026-01-29
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Settings, Save, RotateCcw, FileSpreadsheet, Download, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from '@/lib/i18n/hooks';
import {
  getOrderInquirySettings,
  updateOrderInquirySettings,
  applyJapanPresetToOrder,
  applyDefaultPresetToOrder,
  type InquiryOrderSettings,
  type InquiryOrderSettingsUpdate
} from '@/lib/api/inquiry-settings';
import { excelGeneratorApi, type PurchaseOrderRequest, type ProductItem } from '@/lib/api/excel-generator';

interface SupplierGroup {
  supplierId: number;
  supplierName: string;
  items: Array<{
    productCode?: string;
    productName: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    currency: string;
  }>;
}

interface InquirySettingsEditorProps {
  orderId: number;
  orderNumber?: string;
  shipName?: string;
  countryId?: number;
  deliveryDate?: string;
  deliveryAddress?: string;
  destination?: string;  // 🆕 目的地/港口名（如SYDNEY），用于A2表头
  supplierGroups?: SupplierGroup[];
  onSettingsChange?: (settings: InquiryOrderSettings) => void;
}

export function InquirySettingsEditor({
  orderId,
  orderNumber,
  shipName,
  countryId,
  deliveryDate,
  deliveryAddress,
  destination,  // 🆕 目的地
  supplierGroups = [],
  onSettingsChange
}: InquirySettingsEditorProps) {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<InquiryOrderSettings | null>(null);
  const [editedSettings, setEditedSettings] = useState<InquiryOrderSettingsUpdate>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // 预览状态
  const [previewData, setPreviewData] = useState<any>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierGroup | null>(null);
  const [previewError, setPreviewError] = useState<string>('');

  // 加载设置
  useEffect(() => {
    loadSettings();
  }, [orderId]);

  // 选择第一个供应商作为默认预览
  useEffect(() => {
    if (supplierGroups.length > 0 && !selectedSupplier) {
      setSelectedSupplier(supplierGroups[0]);
    }
  }, [supplierGroups, selectedSupplier]);

  // 当设置或供应商变化时，更新预览
  useEffect(() => {
    if (settings && selectedSupplier) {
      refreshPreview();
    }
  }, [settings, selectedSupplier]);

  // 当编辑设置变化时，实时更新预览（防抖）
  useEffect(() => {
    if (!selectedSupplier) return;

    const timer = setTimeout(() => {
      refreshPreview();
    }, 500); // 500ms 防抖

    return () => clearTimeout(timer);
  }, [editedSettings, selectedSupplier]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await getOrderInquirySettings(orderId);
      setSettings(data);
      setEditedSettings({});
      setHasChanges(false);
      onSettingsChange?.(data);
    } catch (error) {
      console.error('Failed to load inquiry settings:', error);
      toast.error(t('order-repository.inquiry.loadSettingsFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (field: keyof InquiryOrderSettingsUpdate, value: any) => {
    setEditedSettings(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!hasChanges) return;

    try {
      setSaving(true);
      const data = await updateOrderInquirySettings(orderId, editedSettings);
      setSettings(data);
      setEditedSettings({});
      setHasChanges(false);
      onSettingsChange?.(data);
      toast.success(t('order-repository.inquiry.saveSuccess'));
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error(t('order-repository.inquiry.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const handleApplyJapanPreset = async () => {
    try {
      setLoading(true);
      const data = await applyJapanPresetToOrder(orderId);
      setSettings(data);
      setEditedSettings({});
      setHasChanges(false);
      onSettingsChange?.(data);
      toast.success(t('order-repository.inquiry.applyJapanPreset'));
    } catch (error) {
      console.error('Failed to apply Japan preset:', error);
      toast.error(t('order-repository.inquiry.applyPresetFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleApplyDefaultPreset = async () => {
    try {
      setLoading(true);
      const data = await applyDefaultPresetToOrder(orderId);
      setSettings(data);
      setEditedSettings({});
      setHasChanges(false);
      onSettingsChange?.(data);
      toast.success(t('order-repository.inquiry.applyDefaultPreset'));
    } catch (error) {
      console.error('Failed to apply default preset:', error);
      toast.error(t('order-repository.inquiry.applyPresetFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setEditedSettings({});
    setHasChanges(false);
  };

  // 获取当前显示值（编辑中的值优先）
  const getValue = <K extends keyof InquiryOrderSettings>(field: K): InquiryOrderSettings[K] | undefined => {
    if (field in editedSettings) {
      return editedSettings[field as keyof InquiryOrderSettingsUpdate] as InquiryOrderSettings[K];
    }
    return settings?.[field];
  };

  // 构建预览请求
  const buildPreviewRequest = useCallback((): PurchaseOrderRequest | null => {
    if (!selectedSupplier || !settings) return null;

    const currentSettings = { ...settings, ...editedSettings };

    const products: ProductItem[] = selectedSupplier.items.map((item, index) => ({
      po_number: orderNumber || '',
      product_code: item.productCode || '',
      product_name_en: item.productName,
      product_name_jp: currentSettings.show_japanese_name ? item.productName : '',
      pack_size: '',
      quantity: item.quantity,
      unit: item.unit,
      unit_price: item.unitPrice,
      amount: item.quantity * item.unitPrice,
      currency: currentSettings.currency || 'USD',
    }));

    return {
      supplier_id: selectedSupplier.supplierId,
      supplier_name: selectedSupplier.supplierName,
      supplier_company: currentSettings.supplier_company,
      supplier_address: currentSettings.supplier_address,
      supplier_phone: currentSettings.supplier_phone,
      supplier_fax: currentSettings.supplier_fax,
      products,
      delivery_date: deliveryDate || new Date().toISOString().slice(0, 10),
      delivery_address: currentSettings.default_delivery_address || deliveryAddress || '',
      contact_person: currentSettings.default_contact_person || '',
      total_amount: products.reduce((sum, p) => sum + p.amount, 0),
      currency: currentSettings.currency || 'USD',
      tax_rate: Number(currentSettings.tax_rate) || 0,
      country_id: countryId,
      ship_name: shipName,
      destination: destination,  // 🆕 目的地用于A2表头
    };
  }, [selectedSupplier, settings, editedSettings, orderNumber, deliveryDate, deliveryAddress, countryId, shipName, destination]);

  // 刷新预览
  const refreshPreview = async () => {
    const request = buildPreviewRequest();
    if (!request) {
      setPreviewData(null);
      return;
    }

    try {
      setPreviewLoading(true);
      setPreviewError('');
      const data = await excelGeneratorApi.previewPurchaseOrder(request);
      setPreviewData(data);
    } catch (error) {
      console.error('Failed to generate preview:', error);
      setPreviewError(t('order-repository.inquiry.previewFailed'));
      setPreviewData(null);
    } finally {
      setPreviewLoading(false);
    }
  };

  // 下载Excel
  const handleDownload = async () => {
    const request = buildPreviewRequest();
    if (!request) {
      toast.error(t('order-repository.inquiry.selectSupplierFirst'));
      return;
    }

    try {
      await excelGeneratorApi.generateAndDownloadPurchaseOrder(request);
      toast.success(t('order-repository.inquiry.downloadSuccess'));
    } catch (error) {
      console.error('Failed to download Excel:', error);
      toast.error(t('order-repository.inquiry.downloadFailed'));
    }
  };

  if (loading && !settings) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-gray-500 text-sm">{t('order-repository.inquiry.loadingSettings')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-6 h-[calc(100vh-200px)] min-h-[600px]">
      {/* 左侧: 设置表单 */}
      <div className="w-1/3 flex flex-col border rounded-lg bg-white overflow-hidden">
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">{t('order-repository.inquiry.settingsTitle')}</h3>
          </div>
          {hasChanges && (
            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
              {t('order-repository.inquiry.unsavedChanges')}
            </span>
          )}
        </div>

        {/* 设置表单 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* 快速预设 */}
          <div className="flex gap-2 pb-4 border-b">
            <button
              onClick={handleApplyJapanPreset}
              disabled={loading}
              className="flex-1 px-3 py-2 text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50 transition-colors"
            >
              Japan
            </button>
            <button
              onClick={handleApplyDefaultPreset}
              disabled={loading}
              className="flex-1 px-3 py-2 text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 transition-colors"
            >
              Default (English)
            </button>
          </div>

          {/* 货币和税率 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
              <select
                value={getValue('currency') || 'USD'}
                onChange={(e) => handleFieldChange('currency', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="JPY">JPY</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="AUD">AUD</option>
                <option value="CNY">CNY</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={(Number(getValue('tax_rate')) * 100) || 0}
                onChange={(e) => handleFieldChange('tax_rate', Number(e.target.value) / 100)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>

          {/* 语言和日语名称 */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
              <select
                value={getValue('language') || 'en'}
                onChange={(e) => handleFieldChange('language', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="en">English</option>
                <option value="ja">Japanese</option>
                <option value="zh">Chinese</option>
              </select>
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={getValue('show_japanese_name') || false}
                  onChange={(e) => handleFieldChange('show_japanese_name', e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <span className="text-sm text-gray-700">Show JP Name</span>
              </label>
            </div>
          </div>

          {/* 文件名设置 */}
          <div className="space-y-3 pt-3 border-t">
            <h4 className="text-sm font-medium text-gray-500">File Settings</h4>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sheet Name Prefix</label>
              <input
                type="text"
                value={getValue('sheet_name_prefix') || ''}
                onChange={(e) => handleFieldChange('sheet_name_prefix', e.target.value)}
                placeholder="Purchase Order"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Filename Prefix</label>
              <input
                type="text"
                value={getValue('filename_prefix') || ''}
                onChange={(e) => handleFieldChange('filename_prefix', e.target.value)}
                placeholder="PurchaseOrder_"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>

          {/* 默认值设置 */}
          <div className="space-y-3 pt-3 border-t">
            <h4 className="text-sm font-medium text-gray-500">Default Values</h4>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Address</label>
              <input
                type="text"
                value={getValue('default_delivery_address') || ''}
                onChange={(e) => handleFieldChange('default_delivery_address', e.target.value)}
                placeholder="Leave empty to use order address"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person</label>
              <input
                type="text"
                value={getValue('default_contact_person') || ''}
                onChange={(e) => handleFieldChange('default_contact_person', e.target.value)}
                placeholder="Leave empty to use order contact"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>

          {/* 供应商信息 */}
          <div className="space-y-3 pt-3 border-t">
            <h4 className="text-sm font-medium text-gray-500">Supplier Info (Override)</h4>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
              <input
                type="text"
                value={getValue('supplier_company') || ''}
                onChange={(e) => handleFieldChange('supplier_company', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                type="text"
                value={getValue('supplier_address') || ''}
                onChange={(e) => handleFieldChange('supplier_address', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={getValue('supplier_phone') || ''}
                  onChange={(e) => handleFieldChange('supplier_phone', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fax</label>
                <input
                  type="text"
                  value={getValue('supplier_fax') || ''}
                  onChange={(e) => handleFieldChange('supplier_fax', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50">
          {hasChanges && (
            <button
              onClick={handleReset}
              disabled={saving}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          )}
          <div className="flex-1" />
          <button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      {/* 右侧: 实时预览 */}
      <div className="flex-1 flex flex-col border rounded-lg bg-white overflow-hidden">
        {/* 预览标题栏 */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-gray-50">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="h-5 w-5 text-green-600" />
            <h3 className="font-semibold text-gray-900">Excel Preview</h3>

            {/* 供应商选择器 */}
            {supplierGroups.length > 1 && (
              <select
                value={selectedSupplier?.supplierId || ''}
                onChange={(e) => {
                  const supplier = supplierGroups.find(s => s.supplierId === Number(e.target.value));
                  setSelectedSupplier(supplier || null);
                }}
                className="px-2 py-1 text-sm border rounded bg-white"
              >
                {supplierGroups.map(group => (
                  <option key={group.supplierId} value={group.supplierId}>
                    {group.supplierName} ({group.items.length} items)
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={refreshPreview}
              disabled={previewLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${previewLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={handleDownload}
              disabled={!selectedSupplier}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Download
            </button>
          </div>
        </div>

        {/* 预览内容 */}
        <div className="flex-1 overflow-auto p-4 bg-gray-100">
          {previewLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="mt-3 text-gray-500 text-sm">Generating preview...</p>
              </div>
            </div>
          ) : previewError ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-red-500">
                <p>{previewError}</p>
                <button
                  onClick={refreshPreview}
                  className="mt-2 text-sm text-blue-600 hover:underline"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : previewData ? (
            <div className="bg-white rounded-lg shadow-sm overflow-auto p-4">
              {/* Excel样式预览 */}
              <div className="border border-gray-300 text-xs">
                {/* 表头信息 */}
                <div className="bg-green-50 border-b border-gray-300 p-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="font-bold text-lg mb-2">{getValue('sheet_name_prefix') || 'Purchase Order'}</div>
                      <div className="space-y-1 text-gray-600">
                        <div><span className="font-medium">Supplier:</span> {previewData.supplier_info?.name || selectedSupplier?.supplierName}</div>
                        <div><span className="font-medium">Phone:</span> {previewData.supplier_info?.phone || '-'}</div>
                        <div><span className="font-medium">Email:</span> {previewData.supplier_info?.email || '-'}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="space-y-1 text-gray-600">
                        <div><span className="font-medium">Date:</span> {previewData.order_info?.date || new Date().toISOString().slice(0,10)}</div>
                        <div><span className="font-medium">Ship:</span> {shipName || '-'}</div>
                        <div><span className="font-medium">Delivery:</span> {previewData.delivery_info?.delivery_date || deliveryDate || '-'}</div>
                        <div><span className="font-medium">Currency:</span> {getValue('currency') || 'USD'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 产品表格 */}
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 px-2 py-1.5 text-left w-16">No.</th>
                      <th className="border border-gray-300 px-2 py-1.5 text-left">PO No.</th>
                      <th className="border border-gray-300 px-2 py-1.5 text-left">Product Code</th>
                      <th className="border border-gray-300 px-2 py-1.5 text-left">Product Name</th>
                      {getValue('show_japanese_name') && (
                        <th className="border border-gray-300 px-2 py-1.5 text-left">Japanese Name</th>
                      )}
                      <th className="border border-gray-300 px-2 py-1.5 text-right w-20">Qty</th>
                      <th className="border border-gray-300 px-2 py-1.5 text-center w-16">Unit</th>
                      <th className="border border-gray-300 px-2 py-1.5 text-right w-24">Unit Price</th>
                      <th className="border border-gray-300 px-2 py-1.5 text-right w-28">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(previewData.products || []).map((product: any, index: number) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="border border-gray-300 px-2 py-1.5">{index + 1}</td>
                        <td className="border border-gray-300 px-2 py-1.5">{product.po_number || '-'}</td>
                        <td className="border border-gray-300 px-2 py-1.5">{product.product_code || '-'}</td>
                        <td className="border border-gray-300 px-2 py-1.5">{product.product_name_en || '-'}</td>
                        {getValue('show_japanese_name') && (
                          <td className="border border-gray-300 px-2 py-1.5">{product.product_name_jp || '-'}</td>
                        )}
                        <td className="border border-gray-300 px-2 py-1.5 text-right">{product.quantity}</td>
                        <td className="border border-gray-300 px-2 py-1.5 text-center">{product.unit || 'CT'}</td>
                        <td className="border border-gray-300 px-2 py-1.5 text-right">
                          {Number(product.unit_price || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td className="border border-gray-300 px-2 py-1.5 text-right">
                          {Number(product.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* 合计信息 */}
                <div className="bg-yellow-50 border-t border-gray-300 p-3">
                  <div className="flex justify-end space-x-8">
                    <div className="text-right">
                      <div className="text-gray-600">Subtotal:</div>
                      {Number(getValue('tax_rate')) > 0 && (
                        <div className="text-gray-600">Tax ({(Number(getValue('tax_rate')) * 100).toFixed(0)}%):</div>
                      )}
                      <div className="font-bold text-lg">Total:</div>
                    </div>
                    <div className="text-right w-32">
                      <div>{getValue('currency')} {Number(previewData.totals?.subtotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                      {Number(getValue('tax_rate')) > 0 && (
                        <div>{getValue('currency')} {Number(previewData.totals?.tax || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                      )}
                      <div className="font-bold text-lg">{getValue('currency')} {Number(previewData.totals?.total || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 文件名预览 */}
              <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm">
                <span className="font-medium text-blue-700">Filename: </span>
                <span className="text-blue-600">
                  {getValue('filename_prefix') || 'PurchaseOrder_'}{selectedSupplier?.supplierName}_{new Date().toISOString().slice(0,10).replace(/-/g, '')}.xlsx
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <FileSpreadsheet className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Select a supplier to preview Excel</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default InquirySettingsEditor;
