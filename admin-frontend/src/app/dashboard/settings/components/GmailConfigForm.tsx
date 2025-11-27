"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Mail, Shield, Send, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { GmailConfigQuickSetup, EmailTestRequest } from '../types/email-config';
import { emailSettingsApi, emailConfigUtils } from '@/lib/api/email-settings';
import { usePageTranslation } from '@/lib/i18n/hooks';

interface GmailConfigFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function GmailConfigForm({ onSuccess, onCancel }: GmailConfigFormProps) {
  const { tp } = usePageTranslation('settings');
  const [formData, setFormData] = useState<GmailConfigQuickSetup>({
    gmail_address: '',
    gmail_app_password: '',
    sender_name: '',
    set_as_default: true,
  });

  const [testEmail, setTestEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [configId, setConfigId] = useState<number | null>(null);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 验证表单
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // 验证Gmail地址
    const gmailValidation = emailConfigUtils.validateGmailAddress(formData.gmail_address);
    if (!gmailValidation.valid) {
      newErrors.gmail_address = gmailValidation.message || tp('gmail_config_form.validation_invalid_gmail');
    }

    // 验证App Password
    const passwordValidation = emailConfigUtils.validateAppPassword(formData.gmail_app_password);
    if (!passwordValidation.valid) {
      newErrors.gmail_app_password = passwordValidation.message || tp('gmail_config_form.validation_invalid_app_password');
    }

    // 验证发件人名称
    if (!formData.sender_name.trim()) {
      newErrors.sender_name = tp('gmail_config_form.validation_sender_name_required');
    } else if (formData.sender_name.length > 100) {
      newErrors.sender_name = tp('gmail_config_form.validation_sender_name_too_long');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 处理输入变化
  const handleInputChange = (field: keyof GmailConfigQuickSetup, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // 清除对应字段的错误
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }

    // 自动格式化App Password
    if (field === 'gmail_app_password' && typeof value === 'string') {
      const formatted = emailConfigUtils.formatAppPassword(value);
      if (formatted !== value) {
        setFormData(prev => ({ ...prev, [field]: formatted }));
      }
    }
  };

  // 提交配置
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      // 清理App Password（移除空格）
      const submitData = {
        ...formData,
        gmail_app_password: emailConfigUtils.cleanAppPassword(formData.gmail_app_password),
      };

      const config = await emailSettingsApi.gmailQuickSetup(submitData);
      setConfigId(config.id);
      
      toast.success(tp('gmail_config_form.success_config_created'));
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      console.error('Gmail配置失败:', error);
      toast.error(error.response?.data?.detail || tp('gmail_config_form.error_config_failed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // 测试邮件发送
  const handleTestEmail = async () => {
    if (!configId) {
      toast.error(tp('gmail_config_form.error_save_first'));
      return;
    }

    if (!testEmail) {
      toast.error(tp('gmail_config_form.error_test_email_required'));
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const testData: EmailTestRequest = {
        test_email: testEmail,
        subject: tp('gmail_config_form.test_subject'),
        message: tp('gmail_config_form.test_message'),
      };

      const result = await emailSettingsApi.testConfig(configId, testData);
      setTestResult({
        success: result.success,
        message: result.message,
      });

      if (result.success) {
        toast.success(tp('gmail_config_form.success_test_sent'));
      } else {
        toast.error(tp('gmail_config_form.error_test_failed', { message: result.message }));
      }
    } catch (error: any) {
      console.error('测试邮件失败:', error);
      const errorMessage = error.response?.data?.detail || tp('gmail_config_form.error_test_generic');
      setTestResult({
        success: false,
        message: errorMessage,
      });
      toast.error(errorMessage);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Gmail配置表单 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            {tp('gmail_config_form.title')}
          </CardTitle>
          <CardDescription>
            {tp('gmail_config_form.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Gmail地址 */}
            <div className="space-y-2">
              <Label htmlFor="gmail_address">{tp('gmail_config_form.gmail_address')}</Label>
              <Input
                id="gmail_address"
                type="email"
                placeholder={tp('gmail_config_form.gmail_address_placeholder')}
                value={formData.gmail_address}
                onChange={(e) => handleInputChange('gmail_address', e.target.value)}
                className={errors.gmail_address ? 'border-red-500' : ''}
              />
              {errors.gmail_address && (
                <p className="text-sm text-red-500">{errors.gmail_address}</p>
              )}
            </div>

            {/* App Password */}
            <div className="space-y-2">
              <Label htmlFor="gmail_app_password">{tp('gmail_config_form.gmail_app_password')}</Label>
              <Input
                id="gmail_app_password"
                type="password"
                placeholder={tp('gmail_config_form.app_password_placeholder')}
                value={formData.gmail_app_password}
                onChange={(e) => handleInputChange('gmail_app_password', e.target.value)}
                className={errors.gmail_app_password ? 'border-red-500' : ''}
                maxLength={19} // 16字符 + 3个空格
              />
              {errors.gmail_app_password && (
                <p className="text-sm text-red-500">{errors.gmail_app_password}</p>
              )}
              <p className="text-sm text-gray-500">
                {tp('gmail_config_form.app_password_help')}
              </p>
            </div>

            {/* 发件人名称 */}
            <div className="space-y-2">
              <Label htmlFor="sender_name">{tp('gmail_config_form.sender_name')}</Label>
              <Input
                id="sender_name"
                type="text"
                placeholder={tp('gmail_config_form.sender_name_placeholder')}
                value={formData.sender_name}
                onChange={(e) => handleInputChange('sender_name', e.target.value)}
                className={errors.sender_name ? 'border-red-500' : ''}
                maxLength={100}
              />
              {errors.sender_name && (
                <p className="text-sm text-red-500">{errors.sender_name}</p>
              )}
            </div>

            {/* 设为默认 */}
            <div className="flex items-center space-x-2">
              <Switch
                id="set_as_default"
                checked={formData.set_as_default}
                onCheckedChange={(checked) => handleInputChange('set_as_default', checked)}
              />
              <Label htmlFor="set_as_default">{tp('gmail_config_form.set_as_default')}</Label>
            </div>

            {/* 提交按钮 */}
            <div className="flex gap-2">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <Shield className="mr-2 h-4 w-4" />
                {tp('gmail_config_form.save_config')}
              </Button>
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel}>
                  {tp('gmail_config_form.cancel')}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* 邮件测试 */}
      {configId && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" />
              {tp('gmail_config_form.test_email_title')}
            </CardTitle>
            <CardDescription>
              {tp('gmail_config_form.test_email_description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="test_email">{tp('gmail_config_form.test_email_address')}</Label>
                <Input
                  id="test_email"
                  type="email"
                  placeholder={tp('gmail_config_form.test_email_placeholder')}
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                />
              </div>

              <Button onClick={handleTestEmail} disabled={isTesting || !testEmail}>
                {isTesting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <Send className="mr-2 h-4 w-4" />
                {tp('gmail_config_form.send_test_email')}
              </Button>

              {/* 测试结果 */}
              {testResult && (
                <Alert className={testResult.success ? 'border-green-500' : 'border-red-500'}>
                  <div className="flex items-center gap-2">
                    {testResult.success ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <AlertDescription>{testResult.message}</AlertDescription>
                  </div>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 帮助信息 */}
      <Card>
        <CardHeader>
          <CardTitle>{tp('gmail_config_form.help_title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>{tp('gmail_config_form.help_step_1')}</li>
            <li>{tp('gmail_config_form.help_step_2')}</li>
            <li>{tp('gmail_config_form.help_step_3')}</li>
            <li>{tp('gmail_config_form.help_step_4')}</li>
            <li>{tp('gmail_config_form.help_step_5')}</li>
            <li>{tp('gmail_config_form.help_step_6')}</li>
            <li>{tp('gmail_config_form.help_step_7')}</li>
            <li>{tp('gmail_config_form.help_step_8')}</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
