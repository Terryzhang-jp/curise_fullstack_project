'use client';

import { usePageTranslation } from '@/lib/i18n/hooks';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Send,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle,
  Mail,
  Lock,
  Unlock
} from 'lucide-react';

export type SendStatus = 'pending' | 'sending' | 'sent' | 'failed';

interface EmailBatchOperationBarProps {
  totalSuppliers: number;
  selectedCount: number;
  sentCount: number;
  sendingCount: number;
  failedCount: number;
  totalValue: number;
  currency: string;
  isEmailSendLocked: boolean;
  onSendSelected: () => void;
  onSendAll: () => void;
}

export function EmailBatchOperationBar({
  totalSuppliers,
  selectedCount,
  sentCount,
  sendingCount,
  failedCount,
  totalValue,
  currency,
  isEmailSendLocked,
  onSendSelected,
  onSendAll
}: EmailBatchOperationBarProps) {
  const { tp } = usePageTranslation('cruise-orders');
  const pendingCount = totalSuppliers - sentCount - sendingCount - failedCount;
  const canSendSelected = selectedCount > 0 && !isEmailSendLocked;
  const canSendAll = pendingCount > 0 && !isEmailSendLocked;

  const formatCurrency = (amount: number, currency: string = 'JPY') => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  return (
    <Card className="mb-6">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          {/* 左侧：统计信息 */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium">{tp('email_preparation.batch_operation.suppliers_total')}</p>
                <p className="text-lg font-bold text-blue-600">{totalSuppliers}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm font-medium">{tp('email_preparation.batch_operation.sent')}</p>
                <p className="text-lg font-bold text-green-600">{sentCount}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="text-sm font-medium">{tp('email_preparation.batch_operation.pending')}</p>
                <p className="text-lg font-bold text-yellow-600">{pendingCount}</p>
              </div>
            </div>

            {sendingCount > 0 && (
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <div>
                  <p className="text-sm font-medium">{tp('email_preparation.batch_operation.sending')}</p>
                  <p className="text-lg font-bold text-blue-600">{sendingCount}</p>
                </div>
              </div>
            )}

            {failedCount > 0 && (
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <div>
                  <p className="text-sm font-medium">{tp('email_preparation.batch_operation.failed')}</p>
                  <p className="text-lg font-bold text-red-600">{failedCount}</p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-sm font-medium">{tp('email_preparation.batch_operation.total_value')}</p>
                <p className="text-lg font-bold text-purple-600">
                  {formatCurrency(totalValue, currency)}
                </p>
              </div>
            </div>
          </div>

          {/* 右侧：操作按钮 */}
          <div className="flex items-center gap-3">
            {/* 选择状态显示 */}
            {selectedCount > 0 && (
              <Badge variant="outline" className="px-3 py-1">
                {tp('email_preparation.batch_operation.selected_suppliers', { count: selectedCount })}
              </Badge>
            )}

            {/* 邮件发送锁定状态显示 */}
            <div className={`flex items-center gap-2 px-3 py-1 rounded-md text-sm font-medium ${
              isEmailSendLocked
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-green-50 text-green-700 border border-green-200'
            }`}>
              {isEmailSendLocked ? (
                <>
                  <Lock className="w-4 h-4" />
                  {tp('email_preparation.batch_operation.email_locked')}
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  {tp('email_preparation.batch_operation.email_unlocked')}
                </>
              )}
            </div>

            {/* 批量发送按钮 */}
            <Button
              onClick={onSendSelected}
              disabled={!canSendSelected}
              variant="outline"
              className={!canSendSelected ? 'opacity-50' : ''}
            >
              <Send className="w-4 h-4 mr-2" />
              {tp('email_preparation.batch_operation.send_selected', { count: selectedCount })}
            </Button>

            <Button
              onClick={onSendAll}
              disabled={!canSendAll}
              className={!canSendAll ? 'opacity-50' : ''}
            >
              <Send className="w-4 h-4 mr-2" />
              {tp('email_preparation.batch_operation.send_all', { count: pendingCount })}
            </Button>
          </div>
        </div>

        {/* 进度条 */}
        {totalSuppliers > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
              <span>{tp('email_preparation.batch_operation.send_progress')}</span>
              <span>{sentCount}/{totalSuppliers} ({Math.round((sentCount / totalSuppliers) * 100)}%)</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(sentCount / totalSuppliers) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* 锁定提示 */}
        {isEmailSendLocked && (
          <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 flex items-center gap-2">
              <Lock className="w-4 h-4" />
              {tp('email_preparation.batch_operation.lock_message')}
            </p>
          </div>
        )}

        {/* 发送提示 */}
        {!isEmailSendLocked && pendingCount > 0 && (
          <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              {selectedCount > 0 
                ? tp('email_preparation.batch_operation.send_hint_selected', { selected: selectedCount, pending: pendingCount })
                : tp('email_preparation.batch_operation.send_hint_all', { pending: pendingCount })
              }
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
