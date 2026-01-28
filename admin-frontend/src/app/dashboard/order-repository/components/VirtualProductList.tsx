/**
 * VirtualProductList Component
 * 虚拟滚动产品列表 - 支持 100+ 产品高性能渲染
 *
 * 特性:
 * - 虚拟滚动: 只渲染可见区域的产品项
 * - 置信度高亮: 低于均值的置信度用颜色标记
 * - 响应式设计: 适配不同屏幕尺寸
 *
 * @author Claude Code AI Assistant
 * @date 2025-01-28
 */

'use client';

import { useRef, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useTranslation } from '@/lib/i18n/hooks';
import { OrderItemDetail } from '@/lib/api/order-repository';

interface VirtualProductListProps {
  items: OrderItemDetail[];
  orderAvgConfidence?: number | null;
  height?: number;
}

// 置信度等级配置
interface ConfidenceLevel {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

function getConfidenceLevel(
  confidence: number | null,
  avgConfidence: number,
  t: (key: string, fallback: string) => string
): ConfidenceLevel {
  if (confidence === null) {
    return {
      label: t('order-repository.productList.noData', '无数据'),
      color: 'text-gray-400',
      bgColor: 'bg-gray-50',
      borderColor: 'border-gray-200',
    };
  }

  const diff = confidence - avgConfidence;
  const percentDiff = avgConfidence > 0 ? (diff / avgConfidence) * 100 : 0;

  // 显著低于均值 (低于均值 15% 以上)
  if (percentDiff < -15) {
    return {
      label: t('order-repository.productList.low', '低'),
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
    };
  }

  // 略低于均值 (低于均值 5-15%)
  if (percentDiff < -5) {
    return {
      label: t('order-repository.productList.belowAvg', '偏低'),
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
    };
  }

  // 正常或高于均值
  if (confidence >= 90) {
    return {
      label: t('order-repository.productList.high', '高'),
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
    };
  }

  return {
    label: t('order-repository.productList.normal', '正常'),
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
  };
}

// 置信度指示器组件
function ConfidenceIndicator({
  confidence,
  avgConfidence,
  t,
}: {
  confidence: number | null;
  avgConfidence: number;
  t: (key: string, fallback: string) => string;
}) {
  const level = getConfidenceLevel(confidence, avgConfidence, t);

  return (
    <div className="flex items-center gap-1.5">
      {/* 置信度数值 */}
      <span className={`text-xs font-medium ${level.color}`}>
        {confidence !== null ? `${confidence.toFixed(0)}%` : '—'}
      </span>

      {/* 状态指示点 */}
      <div
        className={`w-2 h-2 rounded-full ${
          confidence === null
            ? 'bg-gray-300'
            : confidence < avgConfidence - avgConfidence * 0.15
              ? 'bg-red-500 animate-pulse'
              : confidence < avgConfidence - avgConfidence * 0.05
                ? 'bg-amber-500'
                : confidence >= 90
                  ? 'bg-green-500'
                  : 'bg-blue-500'
        }`}
        title={level.label}
      />
    </div>
  );
}

// 单个产品行组件
function ProductRow({
  item,
  index,
  avgConfidence,
  isLowConfidence,
  t,
}: {
  item: OrderItemDetail;
  index: number;
  avgConfidence: number;
  isLowConfidence: boolean;
  t: (key: string, fallback: string) => string;
}) {
  const confidence = item.gemini_confidence ?? item.ocr_confidence;

  return (
    <div
      className={`px-5 py-3 grid grid-cols-12 gap-3 items-center border-b transition-colors ${
        isLowConfidence
          ? 'bg-red-50/50 border-red-100 hover:bg-red-50'
          : 'border-gray-50 hover:bg-gray-50'
      }`}
    >
      {/* 序号 */}
      <div className="col-span-1 text-center">
        <span
          className={`text-xs ${isLowConfidence ? 'text-red-400' : 'text-gray-400'}`}
        >
          {String(item.line_number || index + 1).padStart(2, '0')}
        </span>
      </div>

      {/* 产品代码 */}
      <div className="col-span-2">
        <span
          className={`text-xs font-mono px-2 py-1 rounded ${
            isLowConfidence
              ? 'bg-red-100 text-red-700'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          {item.product_code || item.gemini_product_code || '—'}
        </span>
      </div>

      {/* 产品名称 */}
      <div className="col-span-4">
        <p
          className={`text-sm truncate ${isLowConfidence ? 'text-red-900' : 'text-gray-900'}`}
          title={item.product_name || item.gemini_product_name || ''}
        >
          {item.product_name || item.gemini_product_name || t('order-repository.validation.unnamed', '未命名产品')}
        </p>
      </div>

      {/* 数量 */}
      <div className="col-span-2 text-right">
        <span
          className={`text-sm ${isLowConfidence ? 'text-red-900' : 'text-gray-900'}`}
        >
          {item.quantity || item.gemini_quantity || 0}
        </span>
        <span
          className={`text-xs ml-1 ${isLowConfidence ? 'text-red-400' : 'text-gray-400'}`}
        >
          {item.unit || item.gemini_unit || ''}
        </span>
      </div>

      {/* 单价 */}
      <div className="col-span-2 text-right">
        <span
          className={`text-sm font-medium ${isLowConfidence ? 'text-red-900' : 'text-gray-900'}`}
        >
          {item.unit_price || item.gemini_unit_price
            ? `$${Number(item.unit_price || item.gemini_unit_price).toFixed(2)}`
            : '—'}
        </span>
      </div>

      {/* 置信度 */}
      <div className="col-span-1 flex justify-end">
        <ConfidenceIndicator
          confidence={confidence}
          avgConfidence={avgConfidence}
          t={t}
        />
      </div>
    </div>
  );
}

export default function VirtualProductList({
  items,
  orderAvgConfidence,
  height = 600,
}: VirtualProductListProps) {
  const { t } = useTranslation();
  const parentRef = useRef<HTMLDivElement>(null);

  // 计算平均置信度 (优先使用订单级别的，否则从 items 计算)
  const avgConfidence = useMemo(() => {
    if (orderAvgConfidence !== null && orderAvgConfidence !== undefined) {
      return orderAvgConfidence;
    }

    const confidences = items
      .map((item) => item.gemini_confidence ?? item.ocr_confidence)
      .filter((c): c is number => c !== null);

    if (confidences.length === 0) return 85; // 默认值

    return confidences.reduce((a, b) => a + b, 0) / confidences.length;
  }, [items, orderAvgConfidence]);

  // 标记低置信度项
  const lowConfidenceThreshold = avgConfidence - avgConfidence * 0.1; // 低于均值 10%

  const itemsWithLowConfidence = useMemo(() => {
    return items.map((item) => {
      const confidence = item.gemini_confidence ?? item.ocr_confidence;
      return {
        item,
        isLowConfidence: confidence !== null && confidence < lowConfidenceThreshold,
      };
    });
  }, [items, lowConfidenceThreshold]);

  // 统计低置信度数量
  const lowConfidenceCount = itemsWithLowConfidence.filter(
    (i) => i.isLowConfidence
  ).length;

  // 虚拟化配置
  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 52, // 预估行高
    overscan: 5, // 额外渲染的行数
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  return (
    <div className="flex flex-col">
      {/* 统计信息栏 */}
      <div className="px-5 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span>{t('order-repository.productList.total', '共')} {items.length} {t('order-repository.validation.items', '项')}</span>
          <span className="text-gray-300">|</span>
          <span>
            {t('order-repository.productList.avgConfidence', '平均置信度')}:{' '}
            <span className="font-medium text-gray-700">
              {avgConfidence.toFixed(1)}%
            </span>
          </span>
          {lowConfidenceCount > 0 && (
            <>
              <span className="text-gray-300">|</span>
              <span className="text-red-600">
                <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-1 animate-pulse" />
                {lowConfidenceCount} {t('order-repository.productList.lowConfidenceItems', '项低置信度')}
              </span>
            </>
          )}
        </div>

        {/* 图例 */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-gray-500">{t('order-repository.productList.high', '高')} (≥90%)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-gray-500">{t('order-repository.productList.normal', '正常')}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="text-gray-500">{t('order-repository.productList.belowAvg', '偏低')}</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-gray-500">{t('order-repository.productList.low', '低')}</span>
          </div>
        </div>
      </div>

      {/* 表头 */}
      <div className="px-5 py-2.5 bg-white border-b border-gray-200 grid grid-cols-12 gap-3 text-xs font-medium text-gray-500 uppercase tracking-wide sticky top-0 z-10">
        <div className="col-span-1 text-center">#</div>
        <div className="col-span-2">{t('order-repository.validation.productCode', '代码')}</div>
        <div className="col-span-4">{t('order-repository.validation.productName', '产品名称')}</div>
        <div className="col-span-2 text-right">{t('order-repository.validation.quantity', '数量')}</div>
        <div className="col-span-2 text-right">{t('order-repository.validation.unitPrice', '单价')}</div>
        <div className="col-span-1 text-right">{t('order-repository.detail.confidence', '置信度')}</div>
      </div>

      {/* 虚拟滚动容器 */}
      <div
        ref={parentRef}
        className="overflow-auto"
        style={{ height: `${height}px` }}
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {virtualItems.map((virtualRow) => {
            const { item, isLowConfidence } =
              itemsWithLowConfidence[virtualRow.index];
            return (
              <div
                key={virtualRow.key}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <ProductRow
                  item={item}
                  index={virtualRow.index}
                  avgConfidence={avgConfidence}
                  isLowConfidence={isLowConfidence}
                  t={t}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 底部信息 */}
      {items.length === 0 && (
        <div className="px-5 py-12 text-center text-gray-400">
          <p>{t('order-repository.validation.noItems', '暂无产品数据')}</p>
        </div>
      )}
    </div>
  );
}
