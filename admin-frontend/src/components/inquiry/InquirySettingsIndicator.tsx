'use client';

import { useState, useEffect } from 'react';
import { Settings, Globe, DollarSign, Percent, FileText, Languages } from 'lucide-react';
import { toast } from 'sonner';
import {
  getInquirySettingsByCountry,
  applyJapanPreset,
  applyDefaultPreset,
  type InquiryCountrySettings
} from '@/lib/api/inquiry-settings';

interface InquirySettingsIndicatorProps {
  countryId?: number;
  countryName?: string;
  onSettingsChange?: (settings: InquiryCountrySettings) => void;
  compact?: boolean;  // 紧凑模式
}

export function InquirySettingsIndicator({
  countryId,
  countryName,
  onSettingsChange,
  compact = false
}: InquirySettingsIndicatorProps) {
  const [settings, setSettings] = useState<InquiryCountrySettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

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
      onSettingsChange?.(data);
    } catch (error) {
      console.error('Failed to load inquiry settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyJapanPreset = async () => {
    if (!countryId) return;

    try {
      setLoading(true);
      const data = await applyJapanPreset(countryId);
      setSettings(data);
      onSettingsChange?.(data);
      toast.success('Applied Japan preset');
    } catch (error) {
      console.error('Failed to apply Japan preset:', error);
      toast.error('Failed to apply preset');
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
      onSettingsChange?.(data);
      toast.success('Applied default preset');
    } catch (error) {
      console.error('Failed to apply default preset:', error);
      toast.error('Failed to apply preset');
    } finally {
      setLoading(false);
    }
  };

  const isJapanOrder = countryId === 9;  // Japan country_id = 9
  const displayCurrency = settings?.currency || (isJapanOrder ? 'JPY' : 'USD');
  const displayTaxRate = settings?.tax_rate != null ? Number(settings.tax_rate) : (isJapanOrder ? 0.08 : 0);

  if (compact) {
    // 紧凑模式 - 只显示关键信息
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Globe className="h-4 w-4" />
        <span>{countryName || (isJapanOrder ? 'Japan' : 'Other')}</span>
        <span className="text-muted-foreground">|</span>
        <DollarSign className="h-4 w-4" />
        <span>{displayCurrency}</span>
        {displayTaxRate > 0 && (
          <>
            <span className="text-muted-foreground">|</span>
            <Percent className="h-4 w-4" />
            <span>{(displayTaxRate * 100).toFixed(0)}%</span>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="border rounded-lg p-4 bg-card">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-medium">Inquiry Sheet Settings</h3>
        </div>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-sm text-primary hover:underline"
        >
          {showDetails ? 'Hide details' : 'Show details'}
        </button>
      </div>

      {/* 基本信息 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <div>
            <div className="text-xs text-muted-foreground">Region</div>
            <div className="font-medium">{countryName || (isJapanOrder ? 'Japan' : 'Other')}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4 text-muted-foreground" />
          <div>
            <div className="text-xs text-muted-foreground">Currency</div>
            <div className="font-medium">{displayCurrency}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Percent className="h-4 w-4 text-muted-foreground" />
          <div>
            <div className="text-xs text-muted-foreground">Tax Rate</div>
            <div className="font-medium">{(displayTaxRate * 100).toFixed(0)}%</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Languages className="h-4 w-4 text-muted-foreground" />
          <div>
            <div className="text-xs text-muted-foreground">Language</div>
            <div className="font-medium">{settings?.language === 'ja' ? 'Japanese' : 'English'}</div>
          </div>
        </div>
      </div>

      {/* 详细信息 */}
      {showDetails && settings && (
        <div className="border-t pt-3 mt-3 space-y-2">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Sheet Name: </span>
              <span className="font-medium">{settings.sheet_name_prefix}</span>
            </div>
            <div>
              <span className="text-muted-foreground">File Name: </span>
              <span className="font-medium">{settings.filename_prefix}[supplier]_[date].xlsx</span>
            </div>
            <div>
              <span className="text-muted-foreground">Japanese Names: </span>
              <span className="font-medium">{settings.show_japanese_name ? 'Yes' : 'No'}</span>
            </div>
          </div>

          {/* 预设按钮 */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleApplyJapanPreset}
              disabled={loading}
              className="px-3 py-1.5 text-sm border rounded hover:bg-accent disabled:opacity-50"
            >
              Apply Japan Preset
            </button>
            <button
              onClick={handleApplyDefaultPreset}
              disabled={loading}
              className="px-3 py-1.5 text-sm border rounded hover:bg-accent disabled:opacity-50"
            >
              Apply Default Preset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default InquirySettingsIndicator;
