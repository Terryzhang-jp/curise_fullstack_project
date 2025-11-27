'use client';

import { useState } from 'react';
import { usePageTranslation } from '@/lib/i18n/hooks';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Building2,
  Mail,
  Package,
  DollarSign,
  CheckCircle2,
  Clock,
  AlertCircle,
  Users
} from 'lucide-react';

interface ProductSupplierAssignment {
  productIndex: number;
  supplierId: number;
  supplierName: string;
  productCode: string;
  productName: string;
  productNameJp?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currency: string;
  deliveryDate?: string;
  shipCode?: string;
  voyageNumber?: string;
  poNumber?: string;
}

interface SupplierEmailInfo {
  supplierId: number;
  supplierName: string;
  email: string;
  products: ProductSupplierAssignment[];
  totalValue: number;
  emailContent: string;
  sent: boolean;
}

export type SendStatus = 'pending' | 'sending' | 'sent' | 'failed';

interface SupplierListPanelProps {
  suppliers: SupplierEmailInfo[];
  selectedSupplierId: number | null;
  onSelectSupplier: (supplierId: number) => void;
  sendingStatus: Map<number, SendStatus>;
  batchSelection: Set<number>;
  onBatchSelectionChange: (supplierId: number, selected: boolean) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

export function SupplierListPanel({
  suppliers,
  selectedSupplierId,
  onSelectSupplier,
  sendingStatus,
  batchSelection,
  onBatchSelectionChange,
  onSelectAll,
  onDeselectAll
}: SupplierListPanelProps) {
  const { tp } = usePageTranslation('cruise-orders');
  const [showBatchMode, setShowBatchMode] = useState(false);

  const formatCurrency = (amount: number, currency: string = 'JPY') => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getStatusIcon = (supplierId: number) => {
    const status = sendingStatus.get(supplierId) || 'pending';
    
    switch (status) {
      case 'sent':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'sending':
        return <Clock className="w-4 h-4 text-blue-500 animate-pulse" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusText = (supplierId: number) => {
    const status = sendingStatus.get(supplierId) || 'pending';

    switch (status) {
      case 'sent':
        return tp('email_preparation.supplier_list.status.sent');
      case 'sending':
        return tp('email_preparation.supplier_list.status.sending');
      case 'failed':
        return tp('email_preparation.supplier_list.status.failed');
      default:
        return tp('email_preparation.supplier_list.status.pending');
    }
  };

  const getStatusColor = (supplierId: number) => {
    const status = sendingStatus.get(supplierId) || 'pending';
    
    switch (status) {
      case 'sent':
        return 'bg-green-50 border-green-200';
      case 'sending':
        return 'bg-blue-50 border-blue-200';
      case 'failed':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const totalSuppliers = suppliers.length;
  const sentCount = suppliers.filter(s => sendingStatus.get(s.supplierId) === 'sent').length;
  const selectedCount = batchSelection.size;
  const allSelected = selectedCount === totalSuppliers;
  const someSelected = selectedCount > 0 && selectedCount < totalSuppliers;

  return (
    <div className="h-full flex flex-col bg-white border-r border-gray-200">
      {/* 头部统计和批量操作 */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5" />
            {tp('email_preparation.supplier_list.title')}
          </h3>
          <Badge variant="outline">
            {sentCount}/{totalSuppliers}
          </Badge>
        </div>

        {/* 批量选择控制 */}
        <div className="flex items-center gap-2 mb-2">
          <Checkbox
            checked={allSelected}
            onCheckedChange={(checked) => {
              if (checked) {
                onSelectAll();
              } else {
                onDeselectAll();
              }
            }}
          />
          <span className="text-sm text-gray-600">
            {selectedCount > 0 ? tp('email_preparation.supplier_list.selected_count', { count: selectedCount }) : tp('email_preparation.supplier_list.select_all')}
          </span>
        </div>

        {/* 快速统计 */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1 text-green-600">
            <CheckCircle2 className="w-3 h-3" />
            <span>{tp('email_preparation.supplier_list.sent_count', { count: sentCount })}</span>
          </div>
          <div className="flex items-center gap-1 text-gray-600">
            <Clock className="w-3 h-3" />
            <span>{tp('email_preparation.supplier_list.pending_count', { count: totalSuppliers - sentCount })}</span>
          </div>
        </div>
      </div>

      {/* 供应商列表 */}
      <div className="flex-1 overflow-y-auto">
        {suppliers.map((supplier) => {
          const isSelected = selectedSupplierId === supplier.supplierId;
          const isBatchSelected = batchSelection.has(supplier.supplierId);
          const status = sendingStatus.get(supplier.supplierId) || 'pending';

          return (
            <div
              key={supplier.supplierId}
              className={`
                border-b border-gray-100 cursor-pointer transition-all duration-200
                ${isSelected ? 'bg-blue-50 border-l-4 border-l-blue-500' : 'hover:bg-gray-50'}
                ${getStatusColor(supplier.supplierId)}
              `}
              onClick={() => onSelectSupplier(supplier.supplierId)}
            >
              <div className="p-3">
                {/* 供应商基本信息 */}
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <Checkbox
                      checked={isBatchSelected}
                      onCheckedChange={(checked) => {
                        onBatchSelectionChange(supplier.supplierId, !!checked);
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">
                        {supplier.supplierName}
                      </h4>
                      <p className="text-xs text-gray-500 truncate flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {supplier.email}
                      </p>
                    </div>
                  </div>
                  {getStatusIcon(supplier.supplierId)}
                </div>

                {/* 产品和价值信息 */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1 text-gray-600">
                    <Package className="w-3 h-3" />
                    <span>{tp('email_preparation.supplier_list.products_count', { count: supplier.products.length })}</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-600">
                    <DollarSign className="w-3 h-3" />
                    <span className="truncate">
                      {formatCurrency(supplier.totalValue, supplier.products[0]?.currency)}
                    </span>
                  </div>
                </div>

                {/* 状态标签 */}
                <div className="mt-2">
                  <Badge 
                    variant={status === 'sent' ? 'default' : 'secondary'}
                    className="text-xs"
                  >
                    {getStatusText(supplier.supplierId)}
                  </Badge>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 底部汇总信息 */}
      <div className="p-3 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-600">
          <div className="flex justify-between">
            <span>{tp('email_preparation.supplier_list.total_suppliers')}</span>
            <span>{totalSuppliers}</span>
          </div>
          <div className="flex justify-between">
            <span>{tp('email_preparation.supplier_list.total_value')}</span>
            <span>
              {formatCurrency(
                suppliers.reduce((sum, s) => sum + s.totalValue, 0)
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
