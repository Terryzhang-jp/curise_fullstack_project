"use client";

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/lib/i18n/hooks';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Lock,
  Unlock,
  Shield,
  AlertTriangle,
  CheckCircle,
  Timer,
  Mail
} from 'lucide-react';
import { toast } from 'sonner';

interface EmailSendLockProps {
  isLocked: boolean;
  onUnlock: () => void;
  onLock: () => void;
  children: React.ReactNode;
  lockMessage?: string;
  confirmationText?: string;
  autoLockTimeout?: number; // 自动锁定超时时间（秒）
}

export default function EmailSendLock({
  isLocked,
  onUnlock,
  onLock,
  children,
  lockMessage,
  confirmationText,
  autoLockTimeout = 300 // 5分钟自动锁定
}: EmailSendLockProps) {
  const { t } = useTranslation();
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  // Use defaults from translation if not provided
  const actualLockMessage = lockMessage || t('email_lock.lock_message_default');
  const actualConfirmationText = confirmationText || t('email_lock.confirmation_text_default');

  // 自动锁定计时器
  useEffect(() => {
    if (!isLocked && autoLockTimeout > 0) {
      setTimeRemaining(autoLockTimeout);
      
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev === null || prev <= 1) {
            onLock();
            toast.info(t('email_lock.toast_auto_locked'));
            return null;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        clearInterval(timer);
        setTimeRemaining(null);
      };
    }
  }, [isLocked, autoLockTimeout, onLock]);

  // 处理解锁
  const handleUnlock = async () => {
    if (inputValue.trim() !== actualConfirmationText) {
      toast.error(t('email_lock.toast_text_incorrect'));
      return;
    }

    setIsUnlocking(true);
    
    // 模拟验证过程
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsUnlocking(false);
    setShowUnlockDialog(false);
    setInputValue('');
    onUnlock();
    
    toast.success(t('email_lock.toast_unlocked'));
  };

  // 处理锁定
  const handleLock = () => {
    onLock();
    setTimeRemaining(null);
    toast.info(t('email_lock.toast_locked'));
  };

  // 格式化剩余时间
  const formatTimeRemaining = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      {/* 锁定状态指示器 */}
      <Card className={`border-2 ${isLocked ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isLocked ? (
                <Lock className="h-5 w-5 text-red-600" />
              ) : (
                <Unlock className="h-5 w-5 text-green-600" />
              )}
              
              <div>
                <p className={`font-medium ${isLocked ? 'text-red-800' : 'text-green-800'}`}>
                  {isLocked ? t('email_lock.locked_title') : t('email_lock.unlocked_title')}
                </p>
                <p className={`text-sm ${isLocked ? 'text-red-600' : 'text-green-600'}`}>
                  {isLocked ? actualLockMessage : t('email_lock.unlock_message')}
                </p>
                
                {!isLocked && timeRemaining && (
                  <p className="text-sm text-orange-600 flex items-center gap-1 mt-1">
                    <Timer className="h-3 w-3" />
                    {t('email_lock.auto_lock_countdown', { time: formatTimeRemaining(timeRemaining) })}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isLocked ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowUnlockDialog(true)}
                  className="border-red-300 text-red-700 hover:bg-red-100"
                >
                  <Shield className="h-4 w-4 mr-1" />
                  {t('email_lock.unlock_button')}
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLock}
                  className="border-green-300 text-green-700 hover:bg-green-100"
                >
                  <Lock className="h-4 w-4 mr-1" />
                  {t('email_lock.lock_button')}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 邮件发送区域 */}
      <div className="transition-all duration-300">
        {children}
      </div>

      {/* 解锁确认对话框 */}
      <Dialog open={showUnlockDialog} onOpenChange={setShowUnlockDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              {t('email_lock.unlock_dialog_title')}
            </DialogTitle>
            <DialogDescription>
              {t('email_lock.unlock_dialog_description')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <Alert>
              <Mail className="h-4 w-4" />
              <AlertDescription>
                {t('email_lock.unlock_dialog_warning')}
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="confirmation">
                {t('email_lock.unlock_dialog_input_label')}<span className="font-mono text-blue-600">"{actualConfirmationText}"</span>
              </Label>
              <Input
                id="confirmation"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={actualConfirmationText}
                className="font-mono"
                autoComplete="off"
              />
              
              {inputValue && inputValue !== actualConfirmationText && (
                <p className="text-sm text-red-600">
                  {t('email_lock.unlock_dialog_input_error')}
                </p>
              )}
              
              {inputValue === actualConfirmationText && (
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  {t('email_lock.unlock_dialog_input_success')}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowUnlockDialog(false);
                setInputValue('');
              }}
            >
              {t('email_lock.unlock_dialog_cancel')}
            </Button>
            <Button
              onClick={handleUnlock}
              disabled={inputValue !== actualConfirmationText || isUnlocking}
              className="bg-orange-600 hover:bg-orange-700"
            >
              {isUnlocking ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  {t('email_lock.unlock_dialog_verifying')}
                </>
              ) : (
                <>
                  <Unlock className="h-4 w-4 mr-2" />
                  {t('email_lock.unlock_dialog_confirm')}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
