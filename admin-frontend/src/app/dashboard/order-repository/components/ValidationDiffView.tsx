/**
 * ValidationDiffView Component
 * 验证差异对比视图组件
 *
 * @author Claude Code AI Assistant
 * @date 2025-11-05
 */

'use client';

import { useState } from 'react';
import { useTranslation } from '@/lib/i18n/hooks';
import type { OrderItemDetail } from '@/lib/api/order-repository';

interface ValidationDiffViewProps {
  items: OrderItemDetail[];
}

export default function ValidationDiffView({ items }: ValidationDiffViewProps) {
  const { t } = useTranslation();
  const [showOnlyIssues, setShowOnlyIssues] = useState(false);

  // 筛选有问题的明细
  const filteredItems = showOnlyIssues
    ? items.filter(
        (item) =>
          item.has_code_mismatch ||
          item.has_name_mismatch ||
          item.has_quantity_mismatch ||
          item.has_price_mismatch
      )
    : items;

  // 获取字段差异状态
  const getFieldStatus = (item: OrderItemDetail, field: string) => {
    const geminiValue = (item as any)[`gemini_${field}`];
    const ocrValue = (item as any)[`ocr_${field}`];
    const hasMismatch = (item as any)[`has_${field}_mismatch`];

    if (hasMismatch) {
      return { status: 'mismatch', color: 'text-red-600', bgColor: 'bg-red-50', icon: '❌' };
    }
    if (geminiValue !== null && ocrValue !== null) {
      return { status: 'match', color: 'text-green-600', bgColor: 'bg-green-50', icon: '✓' };
    }
    return { status: 'unknown', color: 'text-gray-400', bgColor: 'bg-gray-50', icon: '-' };
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <svg
          className="w-16 h-16 text-gray-300 mx-auto mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p className="text-gray-600">{t('order-repository.validation.noItems', '暂无产品明细')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 筛选开关 */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          {t('order-repository.validation.totalItems', '总计')} {items.length}{' '}
          {t('order-repository.validation.items', '项')}
          {showOnlyIssues && (
            <>
              {' '}
              / {t('order-repository.validation.showingIssues', '显示问题')} {filteredItems.length}{' '}
              {t('order-repository.validation.items', '项')}
            </>
          )}
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showOnlyIssues}
            onChange={(e) => setShowOnlyIssues(e.target.checked)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700">
            {t('order-repository.validation.showOnlyIssues', '只显示有问题的项')}
          </span>
        </label>
      </div>

      {/* 明细列表 */}
      <div className="space-y-4">
        {filteredItems.map((item, index) => {
          const codeStatus = getFieldStatus(item, 'code');
          const nameStatus = getFieldStatus(item, 'name');
          const quantityStatus = getFieldStatus(item, 'quantity');
          const priceStatus = getFieldStatus(item, 'price');

          const hasAnyIssue =
            item.has_code_mismatch ||
            item.has_name_mismatch ||
            item.has_quantity_mismatch ||
            item.has_price_mismatch;

          return (
            <div
              key={item.id}
              className={`border rounded-lg p-4 ${
                hasAnyIssue ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white'
              }`}
            >
              {/* 标题栏 */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm font-medium rounded">
                    #{item.line_number}
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {item.product_name || t('order-repository.validation.unnamed', '未命名产品')}
                  </span>
                </div>
                {hasAnyIssue && (
                  <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                    {t('order-repository.validation.hasMismatch', '有差异')}
                  </span>
                )}
              </div>

              {/* 对比表格 */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-2 px-3 text-gray-600 font-medium w-32">
                        {t('order-repository.validation.field', '字段')}
                      </th>
                      <th className="text-left py-2 px-3 text-gray-600 font-medium">
                        Gemini
                        <span className="ml-2 text-xs text-gray-500">
                          ({item.gemini_confidence?.toFixed(1)}%)
                        </span>
                      </th>
                      <th className="text-left py-2 px-3 text-gray-600 font-medium">
                        OCR
                        <span className="ml-2 text-xs text-gray-500">
                          ({item.ocr_confidence?.toFixed(1)}%)
                        </span>
                      </th>
                      <th className="text-center py-2 px-3 text-gray-600 font-medium w-20">
                        {t('order-repository.validation.status', '状态')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* 产品代码 */}
                    <tr className={`border-b border-gray-100 ${codeStatus.bgColor}`}>
                      <td className="py-3 px-3 font-medium text-gray-700">
                        {t('order-repository.validation.productCode', '产品代码')}
                      </td>
                      <td className="py-3 px-3">
                        <code className="text-xs bg-blue-100 px-2 py-1 rounded">
                          {item.gemini_product_code || '-'}
                        </code>
                      </td>
                      <td className="py-3 px-3">
                        <code className="text-xs bg-purple-100 px-2 py-1 rounded">
                          {item.ocr_product_code || '-'}
                        </code>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`text-lg ${codeStatus.color}`}>{codeStatus.icon}</span>
                      </td>
                    </tr>

                    {/* 产品名称 */}
                    <tr className={`border-b border-gray-100 ${nameStatus.bgColor}`}>
                      <td className="py-3 px-3 font-medium text-gray-700">
                        {t('order-repository.validation.productName', '产品名称')}
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-xs break-words">{item.gemini_product_name || '-'}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-xs break-words">{item.ocr_product_name || '-'}</div>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`text-lg ${nameStatus.color}`}>{nameStatus.icon}</span>
                      </td>
                    </tr>

                    {/* 数量 */}
                    <tr className={`border-b border-gray-100 ${quantityStatus.bgColor}`}>
                      <td className="py-3 px-3 font-medium text-gray-700">
                        {t('order-repository.validation.quantity', '数量')}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-xs">
                          {item.gemini_quantity?.toString() || '-'} {item.gemini_unit || ''}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-xs">
                          {item.ocr_quantity?.toString() || '-'} {item.ocr_unit || ''}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`text-lg ${quantityStatus.color}`}>
                          {quantityStatus.icon}
                        </span>
                      </td>
                    </tr>

                    {/* 单价 */}
                    <tr className={`${priceStatus.bgColor}`}>
                      <td className="py-3 px-3 font-medium text-gray-700">
                        {t('order-repository.validation.unitPrice', '单价')}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-xs">
                          {item.gemini_unit_price ? `$${item.gemini_unit_price}` : '-'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-xs">
                          {item.ocr_unit_price ? `$${item.ocr_unit_price}` : '-'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`text-lg ${priceStatus.color}`}>{priceStatus.icon}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 确认值（如果已审核） */}
              {item.is_manually_corrected && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-start gap-3">
                    <svg
                      className="w-5 h-5 text-green-600 mt-0.5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-green-800">
                        {t('order-repository.validation.confirmedValues', '已确认值')}
                      </div>
                      <div className="mt-2 space-y-1 text-xs text-gray-700">
                        {item.confirmed_product_code && (
                          <div>
                            {t('order-repository.validation.productCode', '产品代码')}:{' '}
                            <code className="bg-green-100 px-2 py-0.5 rounded">
                              {item.confirmed_product_code}
                            </code>
                          </div>
                        )}
                        {item.confirmed_product_name && (
                          <div>
                            {t('order-repository.validation.productName', '产品名称')}:{' '}
                            {item.confirmed_product_name}
                          </div>
                        )}
                        {item.confirmed_quantity && (
                          <div>
                            {t('order-repository.validation.quantity', '数量')}:{' '}
                            {item.confirmed_quantity.toString()}
                          </div>
                        )}
                        {item.confirmed_unit_price && (
                          <div>
                            {t('order-repository.validation.unitPrice', '单价')}: $
                            {item.confirmed_unit_price}
                          </div>
                        )}
                      </div>
                      {item.correction_note && (
                        <div className="mt-2 text-xs text-gray-600 italic">
                          {t('order-repository.validation.note', '备注')}: {item.correction_note}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredItems.length === 0 && showOnlyIssues && (
        <div className="text-center py-12">
          <svg
            className="w-16 h-16 text-green-300 mx-auto mb-4"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <p className="text-gray-600">
            {t('order-repository.validation.allMatched', '所有字段都匹配，无问题！')}
          </p>
        </div>
      )}
    </div>
  );
}
