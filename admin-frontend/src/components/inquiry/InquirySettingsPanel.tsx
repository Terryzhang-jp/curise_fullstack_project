'use client';

import { useState, useEffect } from 'react';
import { Settings, Save, RotateCcw, Eye, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import {
  getInquirySettingsByCountry,
  updateInquirySettings,
  applyJapanPreset,
  applyDefaultPreset,
  type InquiryCountrySettings,
  type InquiryCountrySettingsUpdate
} from '@/lib/api/inquiry-settings';

interface InquirySettingsPanelProps {
  countryId?: number;
  countryName?: string;
  onSettingsChange?: (settings: InquiryCountrySettings) => void;
  onPreviewRequest?: () => void;
}

export function InquirySettingsPanel({
  countryId,
  countryName,
  onSettingsChange,
  onPreviewRequest
}: InquirySettingsPanelProps) {
  const [settings, setSettings] = useState<InquiryCountrySettings | null>(null);
  const [editedSettings, setEditedSettings] = useState<InquiryCountrySettingsUpdate>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // 加载设置
  useEffect(() => {
    if (countryId) {
      loadSettings();
    }
  }, [countryId]);

  const loadSettings = async () => {
    if (!countryId) return;

    try {
      setLoading(true);
      const data = await getInquirySettingsByCountry(countryId);
      setSettings(data);
      setEditedSettings({});
      setHasChanges(false);
      onSettingsChange?.(data);
    } catch (error) {
      console.error('Failed to load inquiry settings:', error);
      toast.error('加载询价单设置失败');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (field: keyof InquiryCountrySettingsUpdate, value: any) => {
    setEditedSettings(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!countryId || !hasChanges) return;

    try {
      setSaving(true);
      const data = await updateInquirySettings(countryId, editedSettings);
      setSettings(data);
      setEditedSettings({});
      setHasChanges(false);
      onSettingsChange?.(data);
      toast.success('设置已保存');
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleApplyJapanPreset = async () => {
    if (!countryId) return;

    try {
      setLoading(true);
      const data = await applyJapanPreset(countryId);
      setSettings(data);
      setEditedSettings({});
      setHasChanges(false);
      onSettingsChange?.(data);
      toast.success('已应用日本预设');
    } catch (error) {
      console.error('Failed to apply Japan preset:', error);
      toast.error('应用预设失败');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyDefaultPreset = async () => {
    if (!countryId) return;

    try {
      setLoading(true);
      const data = await applyDefaultPreset(countryId);
      setSettings(data);
      setEditedSettings({});
      setHasChanges(false);
      onSettingsChange?.(data);
      toast.success('已应用默认预设');
    } catch (error) {
      console.error('Failed to apply default preset:', error);
      toast.error('应用预设失败');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setEditedSettings({});
    setHasChanges(false);
  };

  // 获取当前显示值（编辑中的值优先）
  const getValue = <K extends keyof InquiryCountrySettings>(field: K): InquiryCountrySettings[K] | undefined => {
    if (field in editedSettings) {
      return editedSettings[field as keyof InquiryCountrySettingsUpdate] as InquiryCountrySettings[K];
    }
    return settings?.[field];
  };

  if (!countryId) {
    return (
      <div className="border rounded-lg p-4 bg-muted/50 text-center text-muted-foreground">
        请先选择订单国家以配置询价单设置
      </div>
    );
  }

  if (loading && !settings) {
    return (
      <div className="border rounded-lg p-4 bg-card">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-muted rounded w-1/3"></div>
          <div className="h-10 bg-muted rounded"></div>
          <div className="h-10 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="border rounded-lg bg-card">
      {/* 标题栏 */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">询价单设置</h3>
          {countryName && (
            <span className="text-sm text-muted-foreground">({countryName})</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
              有未保存的更改
            </span>
          )}
        </div>
      </div>

      {/* 设置表单 */}
      <div className="p-4 space-y-4">
        {/* 快速预设 */}
        <div className="flex gap-2 pb-4 border-b">
          <button
            onClick={handleApplyJapanPreset}
            disabled={loading}
            className="px-3 py-1.5 text-sm bg-red-50 text-red-700 border border-red-200 rounded hover:bg-red-100 disabled:opacity-50"
          >
            🇯🇵 应用日本预设
          </button>
          <button
            onClick={handleApplyDefaultPreset}
            disabled={loading}
            className="px-3 py-1.5 text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded hover:bg-blue-100 disabled:opacity-50"
          >
            🌍 应用默认预设
          </button>
        </div>

        {/* 货币设置 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">货币</label>
            <select
              value={getValue('currency') || 'USD'}
              onChange={(e) => handleFieldChange('currency', e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="JPY">JPY - 日元</option>
              <option value="USD">USD - 美元</option>
              <option value="EUR">EUR - 欧元</option>
              <option value="GBP">GBP - 英镑</option>
              <option value="AUD">AUD - 澳元</option>
              <option value="CNY">CNY - 人民币</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">税率 (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={(Number(getValue('tax_rate')) * 100) || 0}
              onChange={(e) => handleFieldChange('tax_rate', Number(e.target.value) / 100)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* 文件名设置 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">工作表名前缀</label>
            <input
              type="text"
              value={getValue('sheet_name_prefix') || ''}
              onChange={(e) => handleFieldChange('sheet_name_prefix', e.target.value)}
              placeholder="如: Purchase Order 或 発注書"
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-muted-foreground mt-1">
              预览: {getValue('sheet_name_prefix') || 'Purchase Order'} (ML)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">文件名前缀</label>
            <input
              type="text"
              value={getValue('filename_prefix') || ''}
              onChange={(e) => handleFieldChange('filename_prefix', e.target.value)}
              placeholder="如: PurchaseOrder_ 或 発注書_"
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-muted-foreground mt-1">
              预览: {getValue('filename_prefix') || 'PurchaseOrder_'}供应商名_20260129.xlsx
            </p>
          </div>
        </div>

        {/* 显示设置 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">语言</label>
            <select
              value={getValue('language') || 'en'}
              onChange={(e) => handleFieldChange('language', e.target.value)}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="en">English</option>
              <option value="ja">日本語</option>
              <option value="zh">中文</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-6">
            <input
              type="checkbox"
              id="show_japanese_name"
              checked={getValue('show_japanese_name') || false}
              onChange={(e) => handleFieldChange('show_japanese_name', e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <label htmlFor="show_japanese_name" className="text-sm">
              E列显示日语产品名称
            </label>
          </div>
        </div>

        {/* 默认值设置 */}
        <div className="space-y-3 pt-4 border-t">
          <h4 className="text-sm font-medium text-muted-foreground">默认值（可选）</h4>

          <div>
            <label className="block text-sm font-medium mb-1">默认交货地址</label>
            <input
              type="text"
              value={getValue('default_delivery_address') || ''}
              onChange={(e) => handleFieldChange('default_delivery_address', e.target.value)}
              placeholder="留空则由用户每次填写"
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">默认担当者</label>
            <input
              type="text"
              value={getValue('default_contact_person') || ''}
              onChange={(e) => handleFieldChange('default_contact_person', e.target.value)}
              placeholder="留空则由用户每次填写"
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex items-center justify-between p-4 border-t bg-muted/30">
        <button
          onClick={onPreviewRequest}
          className="flex items-center gap-2 px-4 py-2 text-sm border rounded-md hover:bg-accent"
        >
          <Eye className="h-4 w-4" />
          预览 Excel
        </button>

        <div className="flex items-center gap-2">
          {hasChanges && (
            <button
              onClick={handleReset}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 text-sm border rounded-md hover:bg-accent disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" />
              重置
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? '保存中...' : '保存设置'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default InquirySettingsPanel;
