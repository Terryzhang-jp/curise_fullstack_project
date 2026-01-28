'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, FileText, AlertCircle, MapPin, Globe } from 'lucide-react';
import { cruiseOrdersApi, CruiseOrderUploadResponse, Country, Port } from '@/lib/api/cruise-orders';
import { geminiUsageApi, QuotaCheckResponse } from '@/lib/api/gemini-usage';
import { toast } from 'sonner';
import { usePageTranslation } from '@/lib/i18n/hooks';

interface CruiseOrderUploadProps {
  onUploadComplete: (data: CruiseOrderUploadResponse) => void;
}

export function CruiseOrderUpload({ onUploadComplete }: CruiseOrderUploadProps) {
  const { tp } = usePageTranslation('cruise-orders');
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // 地理位置选择状态
  const [countries, setCountries] = useState<Country[]>([]);
  const [ports, setPorts] = useState<Port[]>([]);
  const [selectedCountryId, setSelectedCountryId] = useState<number | null>(null);
  const [selectedPortId, setSelectedPortId] = useState<number | null>(null);
  const [isLoadingCountries, setIsLoadingCountries] = useState(false);
  const [isLoadingPorts, setIsLoadingPorts] = useState(false);

  // Gemini配额检查状态
  const [quotaCheck, setQuotaCheck] = useState<QuotaCheckResponse | null>(null);
  const [checkingQuota, setCheckingQuota] = useState(false);

  // 检查Gemini配额
  const checkGeminiQuota = async () => {
    try {
      setCheckingQuota(true);
      const check = await geminiUsageApi.checkQuota();
      setQuotaCheck(check);
    } catch (error) {
      console.error('检查Gemini配额失败:', error);
    } finally {
      setCheckingQuota(false);
    }
  };

  // 加载国家列表和配额信息
  useEffect(() => {
    const loadCountries = async () => {
      setIsLoadingCountries(true);
      try {
        const countriesData = await cruiseOrdersApi.getCountries();
        setCountries(countriesData);
      } catch (error) {
        console.error('加载国家列表失败:', error);
        toast.error(tp('errors.load_countries_failed'));
      } finally {
        setIsLoadingCountries(false);
      }
    };

    loadCountries();
    checkGeminiQuota();
  }, []);

  // 当选择国家时，加载对应的港口列表
  useEffect(() => {
    if (selectedCountryId) {
      const loadPorts = async () => {
        setIsLoadingPorts(true);
        try {
          const portsData = await cruiseOrdersApi.getPorts(selectedCountryId);
          setPorts(portsData);
          setSelectedPortId(null); // 重置港口选择
        } catch (error) {
          console.error('加载港口列表失败:', error);
          toast.error(tp('errors.load_ports_failed'));
        } finally {
          setIsLoadingPorts(false);
        }
      };

      loadPorts();
    } else {
      setPorts([]);
      setSelectedPortId(null);
    }
  }, [selectedCountryId]);

  const handleFileSelect = (selectedFile: File) => {
    if (!selectedFile.name.endsWith('.xlsx') && !selectedFile.name.endsWith('.xls') && !selectedFile.name.endsWith('.pdf')) {
      toast.error(tp('errors.file_format_invalid'));
      return;
    }

    // 如果是PDF文件，检查配额
    if (selectedFile.name.endsWith('.pdf')) {
      if (quotaCheck && !quotaCheck.quota_available) {
        toast.error(
          tp('errors.pdf_quota_exceeded', { limit: quotaCheck.quota_limit }),
          { duration: 5000 }
        );
        return;
      }

      if (quotaCheck && quotaCheck.remaining <= 10) {
        toast.warning(
          tp('errors.pdf_quota_warning', { remaining: quotaCheck.remaining }),
          { duration: 4000 }
        );
      }
    }

    setFile(selectedFile);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error(tp('errors.file_required'));
      return;
    }

    if (!selectedCountryId) {
      toast.error(tp('errors.country_required'));
      return;
    }

    if (!selectedPortId) {
      toast.error(tp('errors.port_required'));
      return;
    }

    console.log('开始上传文件:', file.name, '国家ID:', selectedCountryId, '港口ID:', selectedPortId);
    setIsUploading(true);
    try {
      console.log('调用API上传文件...');
      const result = await cruiseOrdersApi.uploadFile(file, selectedCountryId, selectedPortId);
      console.log('上传成功:', result);
      toast.success(tp('success.upload_complete', { orders: result.total_orders, products: result.total_products }));
      onUploadComplete(result);
    } catch (error: any) {
      // 详细日志记录（便于调试）
      console.error('上传失败详情:', {
        status: error.response?.status,
        detail: error.response?.data?.detail,
        message: error.message,
        fullError: error
      });

      // 获取错误详情
      const status = error.response?.status;
      const detail = error.response?.data?.detail || '';
      const detailLower = detail.toLowerCase();

      // 根据错误类型显示不同的提示
      if (status === 429) {
        // 1. 配额超限错误
        const match = detail.match(/已使用\s*(\d+)\s*次/);
        const usageCount = match ? match[1] : 'N/A';
        toast.error(
          tp('errors.pdf_quota_exhausted', { count: usageCount }),
          { duration: 6000 }
        );
      } else if (status === 500 && detailLower.includes('google_api_key')) {
        // 2. 服务器配置错误
        toast.error(
          tp('errors.server_config_error'),
          { duration: 5000 }
        );
      } else if (status === 500 && (detailLower.includes('ai解析失败') || detailLower.includes('gemini'))) {
        // 3. AI解析失败
        toast.error(
          tp('errors.pdf_parse_failed'),
          { duration: 6000 }
        );
      } else if (
        !navigator.onLine ||
        error.message?.toLowerCase().includes('network') ||
        detailLower.includes('network')
      ) {
        // 4. 网络错误
        toast.error(
          tp('errors.network_error'),
          { duration: 5000 }
        );
      } else if (status === 400 && (detailLower.includes('国家') || detailLower.includes('港口'))) {
        // 5. 地理位置验证错误
        toast.error(
          detail, // 直接显示后端返回的详细信息
          { duration: 5000 }
        );
      } else if (status === 400 && detailLower.includes('格式')) {
        // 6. 文件格式错误
        toast.error(
          tp('errors.file_format_unsupported'),
          { duration: 4000 }
        );
      } else {
        // 7. 其他未知错误
        const errorMessage = detail || error.message || tp('errors.upload_failed_retry');
        toast.error(errorMessage, { duration: 4000 });
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setSelectedCountryId(null);
    setSelectedPortId(null);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold mb-2">{tp('upload.title')}</h2>
        <p className="text-gray-600">
          {tp('upload.description')}
        </p>
      </div>

      {/* PDF解析配额警告 */}
      {quotaCheck && !quotaCheck.quota_available && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-700">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium">{tp('upload_quota.pdf_paused_title')}</span>
                <br />
                <span className="text-xs">
                  {tp('upload_quota.pdf_paused_detail', {
                    current: quotaCheck.current_usage,
                    limit: quotaCheck.quota_limit,
                    month: quotaCheck.month_year
                  })}
                </span>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* PDF解析配额警告（接近限额） */}
      {quotaCheck && quotaCheck.quota_available && quotaCheck.remaining <= 10 && (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-700">
            <span className="font-medium">{tp('upload_quota.pdf_low_quota_title')}</span>
            <br />
            <span className="text-xs">
              {tp('upload_quota.pdf_low_quota_detail', {
                remaining: quotaCheck.remaining,
                current: quotaCheck.current_usage,
                limit: quotaCheck.quota_limit
              })}
            </span>
          </AlertDescription>
        </Alert>
      )}

      {/* 地理位置选择区域 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg border">
        <div className="space-y-2">
          <Label htmlFor="country-select" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            {tp('upload.destination_country')} <span className="text-red-500">*</span>
          </Label>
          <Select
            value={selectedCountryId?.toString() || ''}
            onValueChange={(value) => setSelectedCountryId(value ? parseInt(value) : null)}
            disabled={isLoadingCountries}
          >
            <SelectTrigger id="country-select">
              <SelectValue placeholder={isLoadingCountries ? tp('upload.loading') : tp('upload.select_country')} />
            </SelectTrigger>
            <SelectContent>
              {countries.map((country) => (
                <SelectItem key={country.id} value={country.id.toString()}>
                  {country.name} ({country.code})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="port-select" className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            {tp('upload.destination_port')} <span className="text-red-500">*</span>
          </Label>
          <Select
            value={selectedPortId?.toString() || ''}
            onValueChange={(value) => setSelectedPortId(value ? parseInt(value) : null)}
            disabled={!selectedCountryId || isLoadingPorts}
          >
            <SelectTrigger id="port-select">
              <SelectValue
                placeholder={
                  !selectedCountryId
                    ? tp('upload.select_country_first')
                    : isLoadingPorts
                      ? tp('upload.loading')
                      : tp('upload.select_port')
                }
              />
            </SelectTrigger>
            <SelectContent>
              {ports.map((port) => (
                <SelectItem key={port.id} value={port.id.toString()}>
                  {port.name} {port.code && `(${port.code})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 文件上传区域 */}
      <div
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-colors duration-200
          ${dragActive 
            ? 'border-blue-400 bg-blue-50' 
            : file 
              ? 'border-green-400 bg-green-50' 
              : 'border-gray-300 hover:border-gray-400'
          }
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".xlsx,.xls,.pdf"
          onChange={handleFileInput}
          className="hidden"
        />
        
        {file ? (
          <div className="space-y-3">
            <FileText className="w-12 h-12 text-green-500 mx-auto" />
            <div>
              <p className="font-medium text-green-700">{file.name}</p>
              <p className="text-sm text-gray-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleReset();
              }}
            >
              {tp('upload.reselect')}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Upload className="w-12 h-12 text-gray-400 mx-auto" />
            <div>
              <p className="text-lg font-medium text-gray-700">
                {tp('upload.drag_file')}
              </p>
              <p className="text-sm text-gray-500">
                {tp('upload.supported_formats')}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 文件格式说明 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5" />
          <div className="space-y-2">
            <h3 className="font-medium text-blue-900">{tp('file_format_info.title')}</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• <strong>{tp('file_format_info.excel_format')}</strong> {tp('file_format_info.excel_desc')}</li>
              <li>• <strong>{tp('file_format_info.pdf_format')}</strong> {tp('file_format_info.pdf_desc')}</li>
            </ul>
            <div className="mt-3 pt-3 border-t border-blue-200">
              <p className="font-medium text-blue-900 mb-1">{tp('file_format_info.excel_requirements_title')}</p>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• {tp('upload.file_format_requirements.header_detail')}</li>
                <li>• {tp('upload.file_format_requirements.header_fields')}</li>
                <li>• {tp('upload.file_format_requirements.detail_fields')}</li>
                <li>• {tp('upload.file_format_requirements.multiple_orders')}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex justify-end space-x-3">
        <Button
          onClick={handleUpload}
          disabled={!file || !selectedCountryId || !selectedPortId || isUploading}
          className="px-8"
        >
          {isUploading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              {file?.name.endsWith('.pdf') ? tp('file_format_info.pdf_parsing') : tp('upload.parsing')}
            </>
          ) : (
            tp('upload.start_parsing')
          )}
        </Button>
      </div>
    </div>
  );
}