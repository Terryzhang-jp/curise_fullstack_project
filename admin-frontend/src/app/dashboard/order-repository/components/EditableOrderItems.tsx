/**
 * EditableOrderItems Component
 * 可编辑订单明细组件 - 表格式布局
 *
 * @author Claude Code AI Assistant
 * @date 2025-11-24
 */

'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from '@/lib/i18n/hooks';
import type { OrderItemDetail, ItemCorrectionRequest } from '@/lib/api/order-repository';

interface EditableOrderItemsProps {
  items: OrderItemDetail[];
  onSave: (corrections: ItemCorrectionRequest[]) => void;
  onCancel: () => void;
  saving: boolean;
}

interface EditedItem {
  product_code: string;
  product_name: string;
  quantity: string;
  unit_price: string;
  note: string;
}

export default function EditableOrderItems({
  items,
  onSave,
  onCancel,
  saving,
}: EditableOrderItemsProps) {
  const { t } = useTranslation();

  // 编辑状态：存储每个item的编辑值
  const [editedItems, setEditedItems] = useState<Map<number, EditedItem>>(new Map());

  // 初始化编辑状态
  useEffect(() => {
    const initial = new Map<number, EditedItem>();
    items.forEach((item) => {
      // 使用已确认值或Gemini值作为初始值
      initial.set(item.id, {
        product_code: item.confirmed_product_code || item.gemini_product_code || '',
        product_name: item.confirmed_product_name || item.gemini_product_name || '',
        quantity: (item.confirmed_quantity || item.gemini_quantity || '').toString(),
        unit_price: (item.confirmed_unit_price || item.gemini_unit_price || '').toString(),
        note: item.correction_note || '',
      });
    });
    setEditedItems(initial);
  }, [items]);

  // 获取原始值（Gemini解析值）
  const getOriginalValue = (item: OrderItemDetail, field: string): string => {
    switch (field) {
      case 'product_code':
        return item.gemini_product_code || '';
      case 'product_name':
        return item.gemini_product_name || '';
      case 'quantity':
        return (item.gemini_quantity || '').toString();
      case 'unit_price':
        return (item.gemini_unit_price || '').toString();
      default:
        return '';
    }
  };

  // 检查字段是否被修改
  const isFieldModified = (itemId: number, field: string): boolean => {
    const edited = editedItems.get(itemId);
    const item = items.find((i) => i.id === itemId);
    if (!edited || !item) return false;

    const original = getOriginalValue(item, field);
    const current = edited[field as keyof EditedItem] || '';

    // 对于数字字段，比较数值
    if (field === 'quantity' || field === 'unit_price') {
      const origNum = parseFloat(original) || 0;
      const currNum = parseFloat(current) || 0;
      return origNum !== currNum;
    }

    return original !== current;
  };

  // 检查行是否被修改
  const isRowModified = (itemId: number): boolean => {
    return (
      isFieldModified(itemId, 'product_code') ||
      isFieldModified(itemId, 'product_name') ||
      isFieldModified(itemId, 'quantity') ||
      isFieldModified(itemId, 'unit_price')
    );
  };

  // 统计修改项数
  const modifiedCount = useMemo(() => {
    return items.filter((item) => isRowModified(item.id)).length;
  }, [editedItems, items]);

  // 更新编辑值
  const updateField = (itemId: number, field: keyof EditedItem, value: string) => {
    setEditedItems((prev) => {
      const newMap = new Map(prev);
      const current = newMap.get(itemId);
      if (current) {
        newMap.set(itemId, { ...current, [field]: value });
      }
      return newMap;
    });
  };

  // 重置单行
  const resetRow = (itemId: number) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) return;

    setEditedItems((prev) => {
      const newMap = new Map(prev);
      newMap.set(itemId, {
        product_code: item.gemini_product_code || '',
        product_name: item.gemini_product_name || '',
        quantity: (item.gemini_quantity || '').toString(),
        unit_price: (item.gemini_unit_price || '').toString(),
        note: '',
      });
      return newMap;
    });
  };

  // 保存修改
  const handleSave = () => {
    const corrections: ItemCorrectionRequest[] = [];

    items.forEach((item) => {
      if (isRowModified(item.id)) {
        const edited = editedItems.get(item.id);
        if (edited) {
          corrections.push({
            item_id: item.id,
            confirmed_product_code: edited.product_code || undefined,
            confirmed_product_name: edited.product_name || undefined,
            confirmed_quantity: edited.quantity ? parseFloat(edited.quantity) : undefined,
            confirmed_unit_price: edited.unit_price ? parseFloat(edited.unit_price) : undefined,
            correction_note: edited.note || undefined,
          });
        }
      }
    });

    onSave(corrections);
  };

  return (
    <div className="bg-white rounded-lg shadow">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {t('order-repository.edit.title', '编辑订单明细')}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {modifiedCount > 0 ? (
              <>
                <span className="text-amber-600 font-medium">{modifiedCount}</span>{' '}
                {t('order-repository.edit.itemsModified', '项已修改')}
              </>
            ) : (
              t('order-repository.edit.noChanges', '暂无修改')
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={saving}
            className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            {t('order-repository.edit.cancel', '取消')}
          </button>
          <button
            onClick={handleSave}
            disabled={saving || modifiedCount === 0}
            className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {t('order-repository.edit.saving', '保存中...')}
              </>
            ) : (
              t('order-repository.edit.save', '保存修改')
            )}
          </button>
        </div>
      </div>

      {/* 表格 */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="w-3 px-0"></th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 w-16">
                {t('order-repository.edit.lineNo', '行')}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 w-32">
                {t('order-repository.edit.productCode', '产品代码')}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-600">
                {t('order-repository.edit.productName', '产品名称')}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 w-28">
                {t('order-repository.edit.quantity', '数量')}
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-600 w-28">
                {t('order-repository.edit.unitPrice', '单价')}
              </th>
              <th className="text-center py-3 px-4 font-medium text-gray-600 w-20">
                {t('order-repository.edit.actions', '操作')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item) => {
              const edited = editedItems.get(item.id);
              const rowModified = isRowModified(item.id);

              return (
                <tr key={item.id} className={rowModified ? 'bg-amber-50' : 'bg-white'}>
                  {/* 修改标识条 */}
                  <td className="px-0">
                    <div
                      className={`w-1 h-full min-h-[60px] ${
                        rowModified ? 'bg-amber-500' : 'bg-transparent'
                      }`}
                    />
                  </td>

                  {/* 行号 */}
                  <td className="py-3 px-4 text-gray-500 font-mono text-xs">
                    #{item.line_number}
                  </td>

                  {/* 产品代码 */}
                  <td className="py-3 px-4">
                    <input
                      type="text"
                      value={edited?.product_code || ''}
                      onChange={(e) => updateField(item.id, 'product_code', e.target.value)}
                      className={`w-full px-2 py-1 text-xs border rounded font-mono ${
                        isFieldModified(item.id, 'product_code')
                          ? 'border-amber-400 bg-amber-50'
                          : 'border-gray-200'
                      }`}
                    />
                    {isFieldModified(item.id, 'product_code') && (
                      <div className="text-xs text-gray-400 mt-1 line-through">
                        {getOriginalValue(item, 'product_code') || '-'}
                      </div>
                    )}
                  </td>

                  {/* 产品名称 */}
                  <td className="py-3 px-4">
                    <input
                      type="text"
                      value={edited?.product_name || ''}
                      onChange={(e) => updateField(item.id, 'product_name', e.target.value)}
                      className={`w-full px-2 py-1 text-xs border rounded ${
                        isFieldModified(item.id, 'product_name')
                          ? 'border-amber-400 bg-amber-50'
                          : 'border-gray-200'
                      }`}
                    />
                    {isFieldModified(item.id, 'product_name') && (
                      <div className="text-xs text-gray-400 mt-1 line-through truncate">
                        {getOriginalValue(item, 'product_name') || '-'}
                      </div>
                    )}
                  </td>

                  {/* 数量 */}
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      step="0.01"
                      value={edited?.quantity || ''}
                      onChange={(e) => updateField(item.id, 'quantity', e.target.value)}
                      className={`w-full px-2 py-1 text-xs border rounded ${
                        isFieldModified(item.id, 'quantity')
                          ? 'border-amber-400 bg-amber-50'
                          : 'border-gray-200'
                      }`}
                    />
                    {isFieldModified(item.id, 'quantity') && (
                      <div className="text-xs text-gray-400 mt-1 line-through">
                        {getOriginalValue(item, 'quantity') || '-'}
                      </div>
                    )}
                  </td>

                  {/* 单价 */}
                  <td className="py-3 px-4">
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                        $
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        value={edited?.unit_price || ''}
                        onChange={(e) => updateField(item.id, 'unit_price', e.target.value)}
                        className={`w-full pl-5 pr-2 py-1 text-xs border rounded ${
                          isFieldModified(item.id, 'unit_price')
                            ? 'border-amber-400 bg-amber-50'
                            : 'border-gray-200'
                        }`}
                      />
                    </div>
                    {isFieldModified(item.id, 'unit_price') && (
                      <div className="text-xs text-gray-400 mt-1 line-through">
                        ${getOriginalValue(item, 'unit_price') || '-'}
                      </div>
                    )}
                  </td>

                  {/* 操作 */}
                  <td className="py-3 px-4 text-center">
                    {rowModified && (
                      <button
                        onClick={() => resetRow(item.id)}
                        className="text-xs text-gray-500 hover:text-gray-700"
                        title={t('order-repository.edit.reset', '重置')}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 底部提示 */}
      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50 text-xs text-gray-500">
        {t('order-repository.edit.hint', '修改的行会以黄色标识，保存后将记录修改历史')}
      </div>
    </div>
  );
}
