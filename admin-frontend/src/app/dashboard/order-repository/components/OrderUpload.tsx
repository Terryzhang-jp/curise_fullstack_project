/**
 * OrderUpload Component
 * 订单上传组件 - 新版流程 (Document AI OCR + Gemini 结构化)
 *
 * 处理流程:
 * 1. 上传 PDF 文件
 * 2. Document AI OCR 提取文本
 * 3. Gemini AI 结构化解析
 * 4. 人工确认
 *
 * @author Claude Code AI Assistant
 * @date 2025-01-28
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useTranslation } from '@/lib/i18n/hooks';
import orderRepositoryApi from '@/lib/api/order-repository';
import { getCountries } from '@/lib/api/countries';
import { getPorts } from '@/lib/api/ports';

interface OrderUploadProps {
  onClose: () => void;
  onUploadComplete: (orderId: number) => void;
}

interface Country {
  id: number;
  name: string;
}

interface Port {
  id: number;
  name: string;
}

// 处理阶段枚举
type ProcessingStage = 'idle' | 'uploading' | 'ocr' | 'structuring' | 'complete' | 'error';

export default function OrderUpload({ onClose, onUploadComplete }: OrderUploadProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 状态
  const [file, setFile] = useState<File | null>(null);
  const [countryId, setCountryId] = useState<number | null>(null);
  const [portId, setPortId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [processingStage, setProcessingStage] = useState<ProcessingStage>('idle');

  // 数据
  const [countries, setCountries] = useState<Country[]>([]);
  const [ports, setPorts] = useState<Port[]>([]);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingPorts, setLoadingPorts] = useState(true);

  // 加载国家和港口
  useEffect(() => {
    loadCountries();
    loadPorts();
  }, []);

  const loadCountries = async () => {
    try {
      const data = await getCountries();
      setCountries(data);
    } catch (error) {
      console.error('Failed to load countries:', error);
      toast.error(t('order-repository.upload.loadCountriesFailed', 'Failed to load countries'));
    } finally {
      setLoadingCountries(false);
    }
  };

  const loadPorts = async () => {
    try {
      const data = await getPorts();
      setPorts(data);
    } catch (error) {
      console.error('Failed to load ports:', error);
      toast.error(t('order-repository.upload.loadPortsFailed', 'Failed to load ports'));
    } finally {
      setLoadingPorts(false);
    }
  };

  // 文件选择
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      // 验证文件类型
      if (!selectedFile.name.toLowerCase().endsWith('.pdf')) {
        toast.error(t('order-repository.upload.pdfOnly', 'Only PDF files are supported'));
        return;
      }

      // 验证文件大小 (限制50MB)
      if (selectedFile.size > 50 * 1024 * 1024) {
        toast.error(t('order-repository.upload.fileTooLarge', 'File size exceeds 50MB'));
        return;
      }

      setFile(selectedFile);
    }
  };

  // 上传处理
  const handleUpload = async () => {
    if (!file || !countryId || !portId) {
      toast.error(t('order-repository.upload.fillAllFields', 'Please fill all fields'));
      return;
    }

    try {
      setUploading(true);
      setProcessingStage('uploading');

      // 模拟阶段进度（实际进度由后端控制）
      const stageTimer = setTimeout(() => {
        setProcessingStage('ocr');
        setTimeout(() => {
          setProcessingStage('structuring');
        }, 3000);
      }, 1500);

      const response = await orderRepositoryApi.uploadOrder({
        file,
        country_id: countryId,
        port_id: portId,
      });

      clearTimeout(stageTimer);
      setProcessingStage('complete');

      // 显示成功消息
      toast.success(response.message);

      // 延迟关闭以显示完成状态
      setTimeout(() => {
        onUploadComplete(response.order_id);
      }, 800);
    } catch (error: any) {
      console.error('Upload failed:', error);
      setProcessingStage('error');
      toast.error(
        error.response?.data?.detail || t('order-repository.upload.failed', 'Upload failed')
      );
    } finally {
      setUploading(false);
    }
  };

  // 取消上传
  const handleCancel = () => {
    if (!uploading) {
      onClose();
    }
  };

  // 获取当前阶段的进度百分比
  const getProgressPercent = (): number => {
    switch (processingStage) {
      case 'uploading': return 15;
      case 'ocr': return 45;
      case 'structuring': return 75;
      case 'complete': return 100;
      case 'error': return 0;
      default: return 0;
    }
  };

  // 获取当前阶段的状态文本
  const getStageText = (): string => {
    switch (processingStage) {
      case 'uploading':
        return t('order-repository.upload.status.uploading', '正在上传文件...');
      case 'ocr':
        return t('order-repository.upload.status.ocr', 'Document AI OCR 识别中...');
      case 'structuring':
        return t('order-repository.upload.status.structuring', 'Gemini 结构化解析中...');
      case 'complete':
        return t('order-repository.upload.status.complete', '处理完成！');
      case 'error':
        return t('order-repository.upload.status.error', '处理失败');
      default:
        return '';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {t('order-repository.upload.title', '上传订单')}
          </h2>
          <button
            onClick={handleCancel}
            disabled={uploading}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* 表单 */}
        <div className="p-6 space-y-6">
          {/* 文件选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('order-repository.upload.selectFile', '选择PDF文件')} *
            </label>
            <div className="mt-1">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                disabled={uploading}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {file ? (
                  <div className="flex items-center justify-center gap-3">
                    <svg
                      className="w-6 h-6 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <div className="text-left">
                      <div className="text-sm font-medium text-gray-900">{file.name}</div>
                      <div className="text-xs text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <svg
                      className="w-12 h-12 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    <div className="text-sm text-gray-600">
                      {t('order-repository.upload.clickToSelect', '点击选择PDF文件')}
                    </div>
                    <div className="text-xs text-gray-500">
                      {t('order-repository.upload.maxSize', '最大50MB')}
                    </div>
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* 国家选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('order-repository.upload.country', '国家')} *
            </label>
            <select
              value={countryId || ''}
              onChange={(e) => setCountryId(Number(e.target.value))}
              disabled={uploading || loadingCountries}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">
                {loadingCountries
                  ? t('order-repository.upload.loading', '加载中...')
                  : t('order-repository.upload.selectCountry', '请选择国家')}
              </option>
              {countries.map((country) => (
                <option key={country.id} value={country.id}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>

          {/* 港口选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('order-repository.upload.port', '港口')} *
            </label>
            <select
              value={portId || ''}
              onChange={(e) => setPortId(Number(e.target.value))}
              disabled={uploading || loadingPorts}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">
                {loadingPorts
                  ? t('order-repository.upload.loading', '加载中...')
                  : t('order-repository.upload.selectPort', '请选择港口')}
              </option>
              {ports.map((port) => (
                <option key={port.id} value={port.id}>
                  {port.name}
                </option>
              ))}
            </select>
          </div>

          {/* 处理阶段指示器 */}
          {uploading && (
            <div className="space-y-4">
              {/* 阶段步骤指示 */}
              <div className="flex items-center justify-between">
                {/* Step 1: 上传 */}
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    processingStage === 'uploading'
                      ? 'border-blue-500 bg-blue-50 animate-pulse'
                      : ['ocr', 'structuring', 'complete'].includes(processingStage)
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 bg-gray-50'
                  }`}>
                    {['ocr', 'structuring', 'complete'].includes(processingStage) ? (
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className={`w-5 h-5 ${processingStage === 'uploading' ? 'text-blue-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                    )}
                  </div>
                  <span className={`mt-2 text-xs font-medium ${processingStage === 'uploading' ? 'text-blue-600' : ['ocr', 'structuring', 'complete'].includes(processingStage) ? 'text-green-600' : 'text-gray-500'}`}>
                    {t('order-repository.upload.stage.upload', '上传')}
                  </span>
                </div>

                {/* 连接线 */}
                <div className={`h-0.5 flex-1 mx-2 transition-all duration-300 ${['ocr', 'structuring', 'complete'].includes(processingStage) ? 'bg-green-400' : 'bg-gray-200'}`} />

                {/* Step 2: OCR */}
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    processingStage === 'ocr'
                      ? 'border-blue-500 bg-blue-50 animate-pulse'
                      : ['structuring', 'complete'].includes(processingStage)
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 bg-gray-50'
                  }`}>
                    {['structuring', 'complete'].includes(processingStage) ? (
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className={`w-5 h-5 ${processingStage === 'ocr' ? 'text-blue-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    )}
                  </div>
                  <span className={`mt-2 text-xs font-medium ${processingStage === 'ocr' ? 'text-blue-600' : ['structuring', 'complete'].includes(processingStage) ? 'text-green-600' : 'text-gray-500'}`}>
                    OCR
                  </span>
                </div>

                {/* 连接线 */}
                <div className={`h-0.5 flex-1 mx-2 transition-all duration-300 ${['structuring', 'complete'].includes(processingStage) ? 'bg-green-400' : 'bg-gray-200'}`} />

                {/* Step 3: 结构化 */}
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    processingStage === 'structuring'
                      ? 'border-blue-500 bg-blue-50 animate-pulse'
                      : processingStage === 'complete'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 bg-gray-50'
                  }`}>
                    {processingStage === 'complete' ? (
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className={`w-5 h-5 ${processingStage === 'structuring' ? 'text-blue-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    )}
                  </div>
                  <span className={`mt-2 text-xs font-medium ${processingStage === 'structuring' ? 'text-blue-600' : processingStage === 'complete' ? 'text-green-600' : 'text-gray-500'}`}>
                    {t('order-repository.upload.stage.structuring', '解析')}
                  </span>
                </div>

                {/* 连接线 */}
                <div className={`h-0.5 flex-1 mx-2 transition-all duration-300 ${processingStage === 'complete' ? 'bg-green-400' : 'bg-gray-200'}`} />

                {/* Step 4: 完成 */}
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    processingStage === 'complete'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 bg-gray-50'
                  }`}>
                    <svg className={`w-5 h-5 ${processingStage === 'complete' ? 'text-green-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className={`mt-2 text-xs font-medium ${processingStage === 'complete' ? 'text-green-600' : 'text-gray-500'}`}>
                    {t('order-repository.upload.stage.complete', '完成')}
                  </span>
                </div>
              </div>

              {/* 进度条 */}
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full transition-all duration-500 ${processingStage === 'complete' ? 'bg-green-500' : 'bg-blue-500'}`}
                  style={{ width: `${getProgressPercent()}%` }}
                />
              </div>

              {/* 状态文本 */}
              <div className="text-center">
                <span className={`text-sm font-medium ${processingStage === 'complete' ? 'text-green-600' : processingStage === 'error' ? 'text-red-600' : 'text-blue-600'}`}>
                  {getStageText()}
                </span>
              </div>
            </div>
          )}

          {/* 说明文字 */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-4 h-4 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="text-sm text-gray-700">
                <div className="font-semibold mb-2 text-gray-800">
                  {t('order-repository.upload.info.title', '处理流程说明')}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-medium">1</span>
                    <span>{t('order-repository.upload.info.step1', 'Document AI OCR 高精度文字识别')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-500 text-white text-xs flex items-center justify-center font-medium">2</span>
                    <span>{t('order-repository.upload.info.step2', 'Gemini AI 智能结构化解析')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-green-500 text-white text-xs flex items-center justify-center font-medium">3</span>
                    <span>{t('order-repository.upload.info.step3', '人工确认后完成入库')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={handleCancel}
            disabled={uploading}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('order-repository.upload.cancel', '取消')}
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || !countryId || !portId || uploading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {uploading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-white"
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
                {t('order-repository.upload.uploading', '上传中...')}
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
                {t('order-repository.upload.submit', '上传')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
