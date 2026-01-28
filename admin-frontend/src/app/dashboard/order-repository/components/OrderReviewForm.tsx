/**
 * OrderReviewForm Component
 * 订单审核表单组件
 *
 * @author Claude Code AI Assistant
 * @date 2025-11-05
 */

'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from '@/lib/i18n/hooks';
import type { OrderDetailResponse, ItemCorrectionRequest } from '@/lib/api/order-repository';

interface OrderReviewFormProps {
  order: OrderDetailResponse;
  onClose: () => void;
  onSubmit: (corrections: ItemCorrectionRequest[]) => void;
  submitting: boolean;
}

export default function OrderReviewForm({
  order,
  onClose,
  onSubmit,
  submitting,
}: OrderReviewFormProps) {
  const { t } = useTranslation();

  // 修正数据状态
  const [corrections, setCorrections] = useState<Map<number, ItemCorrectionRequest>>(new Map());

  // 初始化：对于有问题的项，默认选择Gemini的值
  useEffect(() => {
    const initialCorrections = new Map<number, ItemCorrectionRequest>();

    order.items.forEach((item) => {
      if (
        item.has_code_mismatch ||
        item.has_name_mismatch ||
        item.has_quantity_mismatch ||
        item.has_price_mismatch
      ) {
        // 默认使用Gemini的值
        initialCorrections.set(item.id, {
          item_id: item.id,
          confirmed_product_code: item.gemini_product_code || undefined,
          confirmed_product_name: item.gemini_product_name || undefined,
          confirmed_quantity: item.gemini_quantity ? Number(item.gemini_quantity) : undefined,
          confirmed_unit_price: item.gemini_unit_price
            ? Number(item.gemini_unit_price)
            : undefined,
          correction_note: '',
        });
      }
    });

    setCorrections(initialCorrections);
  }, [order]);

  // 更新修正数据
  const updateCorrection = (itemId: number, field: keyof ItemCorrectionRequest, value: any) => {
    setCorrections((prev) => {
      const newCorrections = new Map(prev);
      const current = newCorrections.get(itemId) || { item_id: itemId };
      newCorrections.set(itemId, { ...current, [field]: value });
      return newCorrections;
    });
  };

  // 使用Gemini的值
  const applyGeminiValue = (itemId: number) => {
    const item = order.items.find((i) => i.id === itemId);
    if (!item) return;

    updateCorrection(itemId, 'confirmed_product_code', item.gemini_product_code || undefined);
    updateCorrection(itemId, 'confirmed_product_name', item.gemini_product_name || undefined);
    updateCorrection(
      itemId,
      'confirmed_quantity',
      item.gemini_quantity ? Number(item.gemini_quantity) : undefined
    );
    updateCorrection(
      itemId,
      'confirmed_unit_price',
      item.gemini_unit_price ? Number(item.gemini_unit_price) : undefined
    );
    updateCorrection(itemId, 'correction_note', 'Used Gemini value');
  };

  // 使用OCR的值
  const applyOCRValue = (itemId: number) => {
    const item = order.items.find((i) => i.id === itemId);
    if (!item) return;

    updateCorrection(itemId, 'confirmed_product_code', item.ocr_product_code || undefined);
    updateCorrection(itemId, 'confirmed_product_name', item.ocr_product_name || undefined);
    updateCorrection(
      itemId,
      'confirmed_quantity',
      item.ocr_quantity ? Number(item.ocr_quantity) : undefined
    );
    updateCorrection(
      itemId,
      'confirmed_unit_price',
      item.ocr_unit_price ? Number(item.ocr_unit_price) : undefined
    );
    updateCorrection(itemId, 'correction_note', 'Used OCR value');
  };

  // 提交审核
  const handleSubmit = () => {
    const correctionList = Array.from(corrections.values());
    onSubmit(correctionList);
  };

  // 获取有问题的项
  const itemsWithIssues = order.items.filter(
    (item) =>
      item.has_code_mismatch ||
      item.has_name_mismatch ||
      item.has_quantity_mismatch ||
      item.has_price_mismatch
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full my-8">
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {t('order-repository.review.title', '订单审核')}
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              {t('order-repository.review.subtitle', '请确认或修正有差异的字段')}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={submitting}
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

        {/* 统计信息 */}
        <div className="px-6 py-4 bg-blue-50 border-b border-blue-100">
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-sm text-blue-800">
              {t('order-repository.review.foundIssues', '发现')} <strong>{itemsWithIssues.length}</strong>{' '}
              {t('order-repository.review.itemsWithIssues', '项有差异，需要确认')}
            </span>
          </div>
        </div>

        {/* 审核列表 */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          {itemsWithIssues.map((item) => {
            const correction = corrections.get(item.id);

            return (
              <div key={item.id} className="border border-red-300 rounded-lg p-4 bg-red-50">
                {/* 项目标题 */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm font-medium rounded">
                      #{item.line_number}
                    </span>
                    <span className="text-sm font-medium text-gray-900">{item.product_name}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => applyGeminiValue(item.id)}
                      className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                    >
                      {t('order-repository.review.useGemini', '使用Gemini值')}
                    </button>
                    <button
                      onClick={() => applyOCRValue(item.id)}
                      className="px-3 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors"
                    >
                      {t('order-repository.review.useOCR', '使用OCR值')}
                    </button>
                  </div>
                </div>

                {/* 字段对比和编辑 */}
                <div className="space-y-4">
                  {/* 产品代码 */}
                  {item.has_code_mismatch && (
                    <div className="bg-white rounded p-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('order-repository.review.productCode', '产品代码')}
                      </label>
                      <div className="grid grid-cols-3 gap-3 mb-2">
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">Gemini:</div>
                          <code className="bg-blue-100 px-2 py-1 rounded block">
                            {item.gemini_product_code || '-'}
                          </code>
                        </div>
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">OCR:</div>
                          <code className="bg-purple-100 px-2 py-1 rounded block">
                            {item.ocr_product_code || '-'}
                          </code>
                        </div>
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">
                            {t('order-repository.review.confirmed', '确认值')}:
                          </div>
                          <input
                            type="text"
                            value={correction?.confirmed_product_code || ''}
                            onChange={(e) =>
                              updateCorrection(item.id, 'confirmed_product_code', e.target.value)
                            }
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 产品名称 */}
                  {item.has_name_mismatch && (
                    <div className="bg-white rounded p-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('order-repository.review.productName', '产品名称')}
                      </label>
                      <div className="space-y-2 mb-2">
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">Gemini:</div>
                          <div className="bg-blue-100 px-2 py-1 rounded text-xs">
                            {item.gemini_product_name || '-'}
                          </div>
                        </div>
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">OCR:</div>
                          <div className="bg-purple-100 px-2 py-1 rounded text-xs">
                            {item.ocr_product_name || '-'}
                          </div>
                        </div>
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">
                            {t('order-repository.review.confirmed', '确认值')}:
                          </div>
                          <textarea
                            value={correction?.confirmed_product_name || ''}
                            onChange={(e) =>
                              updateCorrection(item.id, 'confirmed_product_name', e.target.value)
                            }
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                            rows={2}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 数量 */}
                  {item.has_quantity_mismatch && (
                    <div className="bg-white rounded p-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('order-repository.review.quantity', '数量')}
                      </label>
                      <div className="grid grid-cols-3 gap-3 mb-2">
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">Gemini:</div>
                          <div className="bg-blue-100 px-2 py-1 rounded">
                            {item.gemini_quantity?.toString() || '-'}
                          </div>
                        </div>
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">OCR:</div>
                          <div className="bg-purple-100 px-2 py-1 rounded">
                            {item.ocr_quantity?.toString() || '-'}
                          </div>
                        </div>
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">
                            {t('order-repository.review.confirmed', '确认值')}:
                          </div>
                          <input
                            type="number"
                            step="0.01"
                            value={correction?.confirmed_quantity || ''}
                            onChange={(e) =>
                              updateCorrection(
                                item.id,
                                'confirmed_quantity',
                                parseFloat(e.target.value)
                              )
                            }
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 单价 */}
                  {item.has_price_mismatch && (
                    <div className="bg-white rounded p-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('order-repository.review.unitPrice', '单价')}
                      </label>
                      <div className="grid grid-cols-3 gap-3 mb-2">
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">Gemini:</div>
                          <div className="bg-blue-100 px-2 py-1 rounded">
                            ${item.gemini_unit_price?.toString() || '-'}
                          </div>
                        </div>
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">OCR:</div>
                          <div className="bg-purple-100 px-2 py-1 rounded">
                            ${item.ocr_unit_price?.toString() || '-'}
                          </div>
                        </div>
                        <div className="text-xs">
                          <div className="text-gray-500 mb-1">
                            {t('order-repository.review.confirmed', '确认值')}:
                          </div>
                          <input
                            type="number"
                            step="0.01"
                            value={correction?.confirmed_unit_price || ''}
                            onChange={(e) =>
                              updateCorrection(
                                item.id,
                                'confirmed_unit_price',
                                parseFloat(e.target.value)
                              )
                            }
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 备注 */}
                  <div className="bg-white rounded p-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('order-repository.review.note', '备注')}
                      <span className="ml-1 text-gray-400 font-normal">
                        ({t('order-repository.review.optional', '可选')})
                      </span>
                    </label>
                    <textarea
                      value={correction?.correction_note || ''}
                      onChange={(e) =>
                        updateCorrection(item.id, 'correction_note', e.target.value)
                      }
                      placeholder={t(
                        'order-repository.review.notePlaceholder',
                        '说明修正原因...'
                      )}
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                      rows={2}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            disabled={submitting}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('order-repository.review.cancel', '取消')}
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSubmit}
              disabled={submitting || corrections.size === 0}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {submitting ? (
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
                  {t('order-repository.review.submitting', '提交中...')}
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  {t('order-repository.review.submit', '提交修正')} ({corrections.size}{' '}
                  {t('order-repository.review.items', '项')})
                </>
              )}
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              {t('order-repository.review.confirmAll', '确认全部并完成核验')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
