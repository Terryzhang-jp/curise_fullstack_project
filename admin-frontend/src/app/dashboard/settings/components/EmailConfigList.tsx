"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Loader2, 
  Mail, 
  Settings, 
  Trash2, 
  Power, 
  TestTube,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import type { EmailConfig, EmailConfigList as EmailConfigListType } from '../types/email-config';
import { emailSettingsApi, emailConfigUtils } from '@/lib/api/email-settings';
import { usePageTranslation } from '@/lib/i18n/hooks';

interface EmailConfigListProps {
  onConfigSelect?: (config: EmailConfig) => void;
  onCreateNew?: () => void;
  refreshTrigger?: number;
}

export default function EmailConfigList({
  onConfigSelect,
  onCreateNew,
  refreshTrigger
}: EmailConfigListProps) {
  const { tp } = usePageTranslation('settings');
  const [configList, setConfigList] = useState<EmailConfigListType | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<{ [key: number]: string }>({});

  // 加载配置列表
  const loadConfigs = async () => {
    try {
      setLoading(true);
      const data = await emailSettingsApi.getConfigs();
      setConfigList(data);
    } catch (error: any) {
      console.error('加载邮件配置失败:', error);
      toast.error(tp('email_config_list.load_error'));
    } finally {
      setLoading(false);
    }
  };

  // 初始加载和刷新
  useEffect(() => {
    loadConfigs();
  }, [refreshTrigger]);

  // 激活配置
  const handleActivateConfig = async (configId: number) => {
    setActionLoading(prev => ({ ...prev, [configId]: 'activating' }));
    
    try {
      await emailSettingsApi.activateConfig(configId);
      toast.success(tp('email_config_list.config_activated'));
      await loadConfigs(); // 重新加载列表
    } catch (error: any) {
      console.error('激活配置失败:', error);
      toast.error(error.response?.data?.detail || tp('email_config_list.activation_failed'));
    } finally {
      setActionLoading(prev => {
        const newState = { ...prev };
        delete newState[configId];
        return newState;
      });
    }
  };

  // 删除配置
  const handleDeleteConfig = async (config: EmailConfig) => {
    const confirmMessage = config.is_active
      ? tp('email_config_list.delete_active_confirm', { name: config.display_name })
      : tp('email_config_list.delete_inactive_confirm', { name: config.display_name });

    if (!confirm(confirmMessage)) {
      return;
    }

    setActionLoading(prev => ({ ...prev, [config.id]: 'deleting' }));

    try {
      await emailSettingsApi.deleteConfig(config.id);
      toast.success(tp('email_config_list.config_deleted'));
      await loadConfigs(); // 重新加载列表
    } catch (error: any) {
      console.error('删除配置失败:', error);
      toast.error(error.response?.data?.detail || tp('email_config_list.deletion_failed'));
    } finally {
      setActionLoading(prev => {
        const newState = { ...prev };
        delete newState[config.id];
        return newState;
      });
    }
  };

  // 获取状态徽章
  const getStatusBadge = (config: EmailConfig) => {
    const statusText = emailConfigUtils.getConfigStatusText(config);
    
    if (config.is_active && config.is_default) {
      return <Badge variant="default" className="bg-green-500">{statusText}</Badge>;
    } else if (config.is_active) {
      return <Badge variant="secondary">{statusText}</Badge>;
    } else {
      return <Badge variant="outline">{statusText}</Badge>;
    }
  };

  // 获取测试结果图标
  const getTestResultIcon = (config: EmailConfig) => {
    if (config.last_test_result === undefined) {
      return <AlertCircle className="h-4 w-4 text-gray-400" />;
    } else if (config.last_test_result) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    } else {
      return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          {tp('email_config_list.loading')}
        </CardContent>
      </Card>
    );
  }

  if (!configList) {
    return (
      <Card>
        <CardContent className="py-8">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{tp('email_config_list.load_failed')}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* 头部信息 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                {tp('email_config_list.title')}
              </CardTitle>
              <CardDescription>
                {tp('email_config_list.description', { count: configList.total })}
              </CardDescription>
            </div>
            {onCreateNew && (
              <Button onClick={onCreateNew}>
                <Mail className="mr-2 h-4 w-4" />
                {tp('email_config_list.create_config')}
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* 当前激活配置 */}
      {configList.active_config && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-700 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              {tp('email_config_list.current_active')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium">{tp('email_config_list.config_name')}</p>
                <p className="text-sm text-gray-600">{configList.active_config.display_name}</p>
              </div>
              <div>
                <p className="text-sm font-medium">{tp('email_config_list.gmail_address')}</p>
                <p className="text-sm text-gray-600">{configList.active_config.gmail_address}</p>
              </div>
              <div>
                <p className="text-sm font-medium">{tp('email_config_list.emails_sent')}</p>
                <p className="text-sm text-gray-600">{configList.active_config.emails_sent} {tp('email_config_list.emails_unit')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 配置列表 */}
      {configList.configs.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">{tp('email_config_list.no_configs')}</p>
            {onCreateNew && (
              <Button onClick={onCreateNew}>
                {tp('email_config_list.create_first')}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {configList.configs.map((config) => (
            <Card key={config.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium">{config.display_name}</h3>
                      {getStatusBadge(config)}
                      <Badge variant="outline">{config.config_type.toUpperCase()}</Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">{tp('email_config_list.gmail_address')}</p>
                        <p className="font-medium">{config.gmail_address}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">{tp('email_config_list.sender_name')}</p>
                        <p className="font-medium">{config.sender_name}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">{tp('email_config_list.emails_sent')}</p>
                        <p className="font-medium">{config.emails_sent} {tp('email_config_list.emails_unit')}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 flex items-center gap-1">
                          {getTestResultIcon(config)}
                          {tp('email_config_list.last_test')}
                        </p>
                        <p className="font-medium">
                          {emailConfigUtils.formatDateTime(config.last_test_at)}
                        </p>
                      </div>
                    </div>

                    {config.last_test_error && (
                      <Alert className="mt-3 border-red-200 bg-red-50">
                        <XCircle className="h-4 w-4 text-red-500" />
                        <AlertDescription className="text-red-700">
                          {tp('email_config_list.test_failed')}: {config.last_test_error}
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    {/* 激活按钮 - 显示给所有配置，让用户可以切换 */}
                    <Button
                      size="sm"
                      variant={config.is_active ? "default" : "outline"}
                      onClick={() => handleActivateConfig(config.id)}
                      disabled={actionLoading[config.id] === 'activating'}
                      title={config.is_active ? tp('email_config_list.current_active_tooltip') : tp('email_config_list.activate_tooltip')}
                    >
                      {actionLoading[config.id] === 'activating' ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Power className="h-4 w-4" />
                      )}
                    </Button>

                    {/* 编辑按钮 */}
                    {onConfigSelect && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onConfigSelect(config)}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    )}

                    {/* 删除按钮 - 允许删除任何配置 */}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteConfig(config)}
                      disabled={actionLoading[config.id] === 'deleting'}
                      className="text-red-600 hover:text-red-700"
                      title={tp('email_config_list.delete_tooltip')}
                    >
                      {actionLoading[config.id] === 'deleting' ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
