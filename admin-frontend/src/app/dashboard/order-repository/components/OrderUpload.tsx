/**
 * OrderUpload Component
 * 订单上传组件
 *
 * @author Claude Code AI Assistant
 * @date 2025-11-05
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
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

export default function OrderUpload({ onClose, onUploadComplete }: OrderUploadProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 状态
  const [file, setFile] = useState<File | null>(null);
  const [countryId, setCountryId] = useState<number | null>(null);
  const [portId, setPortId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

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
      toast.error(t('orderRepository.upload.loadCountriesFailed', 'Failed to load countries'));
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
      toast.error(t('orderRepository.upload.loadPortsFailed', 'Failed to load ports'));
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
        toast.error(t('orderRepository.upload.pdfOnly', 'Only PDF files are supported'));
        return;
      }

      // 验证文件大小 (限制50MB)
      if (selectedFile.size > 50 * 1024 * 1024) {
        toast.error(t('orderRepository.upload.fileTooLarge', 'File size exceeds 50MB'));
        return;
      }

      setFile(selectedFile);
    }
  };

  // 上传
  const handleUpload = async () => {
    if (!file || !countryId || !portId) {
      toast.error(t('orderRepository.upload.fillAllFields', 'Please fill all fields'));
      return;
    }

    let progressInterval: NodeJS.Timeout | null = null;

    try {
      setUploading(true);
      setProgress(10);

      // 模拟进度更新
      progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev < 90) return prev + 10;
          return prev;
        });
      }, 500);

      const response = await orderRepositoryApi.uploadOrder({
        file,
        country_id: countryId,
        port_id: portId,
      });

      if (progressInterval) clearInterval(progressInterval);
      setProgress(100);

      // 显示成功消息
      toast.success(response.message);

      // 延迟关闭以显示完成状态
      setTimeout(() => {
        onUploadComplete(response.order_id);
      }, 500);
    } catch (error: any) {
      console.error('Upload failed:', error);
      toast.error(
        error.response?.data?.detail || t('orderRepository.upload.failed', 'Upload failed')
      );
      setProgress(0);
    } finally {
      if (progressInterval) clearInterval(progressInterval);
      setUploading(false);
    }
  };

  // 取消上传
  const handleCancel = () => {
    if (!uploading) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {t('orderRepository.upload.title', '上传订单')}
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
              {t('orderRepository.upload.selectFile', '选择PDF文件')} *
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
                      {t('orderRepository.upload.clickToSelect', '点击选择PDF文件')}
                    </div>
                    <div className="text-xs text-gray-500">
                      {t('orderRepository.upload.maxSize', '最大50MB')}
                    </div>
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* 国家选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('orderRepository.upload.country', '国家')} *
            </label>
            <select
              value={countryId || ''}
              onChange={(e) => setCountryId(Number(e.target.value))}
              disabled={uploading || loadingCountries}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">
                {loadingCountries
                  ? t('orderRepository.upload.loading', '加载中...')
                  : t('orderRepository.upload.selectCountry', '请选择国家')}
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
              {t('orderRepository.upload.port', '港口')} *
            </label>
            <select
              value={portId || ''}
              onChange={(e) => setPortId(Number(e.target.value))}
              disabled={uploading || loadingPorts}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">
                {loadingPorts
                  ? t('orderRepository.upload.loading', '加载中...')
                  : t('orderRepository.upload.selectPort', '请选择港口')}
              </option>
              {ports.map((port) => (
                <option key={port.id} value={port.id}>
                  {port.name}
                </option>
              ))}
            </select>
          </div>

          {/* 进度条 */}
          {uploading && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">
                  {t('orderRepository.upload.uploading', '上传中...')}
                </span>
                <span className="text-sm font-medium text-blue-600">{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2 text-xs text-gray-500">
                {progress < 30
                  ? t('orderRepository.upload.status.uploading', '正在上传文件...')
                  : progress < 50
                  ? t('orderRepository.upload.status.parsing', 'Gemini解析中...')
                  : progress < 90
                  ? t('orderRepository.upload.status.validating', 'OCR验证中（后台）...')
                  : t('orderRepository.upload.status.complete', '完成！')}
              </div>
            </div>
          )}

          {/* 说明文字 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <svg
                className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0"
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
              <div className="text-sm text-blue-800">
                <div className="font-medium mb-1">
                  {t('orderRepository.upload.info.title', '处理流程说明')}
                </div>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li>
                    {t(
                      'orderRepository.upload.info.step1',
                      'Gemini解析约需30秒，完成后可查看订单'
                    )}
                  </li>
                  <li>
                    {t(
                      'orderRepository.upload.info.step2',
                      'PaddleOCR验证在后台运行，约需5分钟'
                    )}
                  </li>
                  <li>
                    {t(
                      'orderRepository.upload.info.step3',
                      '验证完成后可查看对比结果并审核'
                    )}
                  </li>
                </ul>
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
            {t('orderRepository.upload.cancel', '取消')}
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
                {t('orderRepository.upload.uploading', '上传中...')}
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
                {t('orderRepository.upload.submit', '上传')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
