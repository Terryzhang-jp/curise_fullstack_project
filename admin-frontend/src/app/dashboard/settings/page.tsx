"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Settings,
  Mail,
  BarChart3,
  Plus,
  Shield,
  AlertCircle,
  CheckCircle,
  TestTube,
  FileText,
  Cpu,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import useAuthStore from '@/lib/auth/authStore';
import GmailConfigForm from './components/GmailConfigForm';
import EmailConfigList from './components/EmailConfigList';
import EmailTestPanel from './components/EmailTestPanel';
import EmailTemplatePanel from './components/EmailTemplatePanel';
import ContactPersonManager from './components/ContactPersonManager';
import type { EmailConfigStats } from './types/email-config';
import { emailSettingsApi } from '@/lib/api/email-settings';
import { geminiUsageApi, type GeminiUsageStats } from '@/lib/api/gemini-usage';
import { usePageTranslation } from '@/lib/i18n/hooks';

export default function SettingsPage() {
  const { tp } = usePageTranslation('settings');
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [stats, setStats] = useState<EmailConfigStats | null>(null);
  const [geminiStats, setGeminiStats] = useState<GeminiUsageStats | null>(null);
  const [loadingGeminiStats, setLoadingGeminiStats] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // 权限检查
  const hasAccess = user?.role === 'superadmin';

  // 加载统计信息
  const loadStats = async () => {
    try {
      const data = await emailSettingsApi.getStats();
      setStats(data);
    } catch (error: any) {
      console.error('加载统计信息失败:', error);
    }
  };

  // 加载Gemini使用统计
  const loadGeminiStats = async () => {
    try {
      setLoadingGeminiStats(true);
      const data = await geminiUsageApi.getCurrentMonthStats();
      setGeminiStats(data);
    } catch (error: any) {
      console.error('加载Gemini使用统计失败:', error);
      toast.error('加载Gemini统计失败');
    } finally {
      setLoadingGeminiStats(false);
    }
  };

  useEffect(() => {
    if (hasAccess) {
      loadStats();
      loadGeminiStats();
    }
  }, [hasAccess, refreshTrigger]);

  // 权限不足
  if (!hasAccess) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="py-8">
            <Alert>
              <Shield className="h-4 w-4" />
              <AlertDescription>
                {tp('permissions.access_denied')}
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 处理配置创建成功
  const handleConfigCreated = () => {
    setShowCreateForm(false);
    setRefreshTrigger(prev => prev + 1);
    setActiveTab('configs');
    toast.success(tp('messages.config_created_success'));
  };

  // 刷新数据
  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Settings className="h-8 w-8" />
            {tp('page_header.title')}
          </h1>
          <p className="text-gray-600 mt-1">
            {tp('page_header.description')}
          </p>
        </div>
        <Button onClick={handleRefresh} variant="outline">
          {tp('actions.refresh_data')}
        </Button>
      </div>

      {/* 主要内容 */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            {tp('tabs.overview')}
          </TabsTrigger>
          <TabsTrigger value="configs" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            {tp('tabs.configs')}
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            {tp('tabs.templates')}
          </TabsTrigger>
          <TabsTrigger value="test" className="flex items-center gap-2">
            <TestTube className="h-4 w-4" />
            {tp('tabs.test')}
          </TabsTrigger>
          <TabsTrigger value="create" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            {tp('tabs.create')}
          </TabsTrigger>
        </TabsList>

        {/* 概览页面 */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* 统计卡片 */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{tp('stats.total_configs')}</CardTitle>
                <Settings className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.total_configs || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {tp('stats.active_label')}: {stats?.active_configs || 0}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{tp('stats.gmail_configs')}</CardTitle>
                <Mail className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.gmail_configs || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {tp('stats.smtp_label')}: {stats?.smtp_configs || 0}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{tp('stats.emails_sent')}</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.total_emails_sent || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {tp('stats.total_sent')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{tp('stats.system_status')}</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{tp('stats.status_normal')}</div>
                <p className="text-xs text-muted-foreground">
                  {tp('stats.email_service_running')}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* 系统信息 */}
          <Card>
            <CardHeader>
              <CardTitle>{tp('system_info.title')}</CardTitle>
              <CardDescription>
                {tp('system_info.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats?.active_configs === 0 ? (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      {tp('system_info.no_active_config')}
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert className="border-green-200 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-700">
                      {tp('system_info.service_configured')}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium">{tp('system_info.last_email_sent')}</p>
                    <p className="text-gray-600">
                      {stats?.last_email_sent 
                        ? new Date(stats.last_email_sent).toLocaleString('zh-CN')
                        : tp('system_info.never_sent')
                      }
                    </p>
                  </div>
                  <div>
                    <p className="font-medium">{tp('system_info.supported_services')}</p>
                    <p className="text-gray-600">{tp('system_info.supported_services_text')}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Gemini API使用统计 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Cpu className="h-5 w-5 text-purple-600" />
                    Gemini API 使用统计
                  </CardTitle>
                  <CardDescription>
                    PDF解析功能的月度使用量和配额监控
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={loadGeminiStats}
                  disabled={loadingGeminiStats}
                >
                  <RefreshCw className={`h-4 w-4 ${loadingGeminiStats ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loadingGeminiStats ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-sm text-gray-500">加载中...</p>
                </div>
              ) : geminiStats ? (
                <div className="space-y-4">
                  {/* 配额超限警告 */}
                  {geminiStats.is_quota_exceeded && (
                    <Alert className="border-red-200 bg-red-50">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-700">
                        <span className="font-medium">已达到月度使用限额</span>
                        <br />
                        <span className="text-xs">
                          PDF解析功能已暂停，将在下月自动恢复。如需提前恢复，请联系系统管理员。
                        </span>
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* 配额警告（接近限额） */}
                  {!geminiStats.is_quota_exceeded && geminiStats.usage_percentage >= 80 && (
                    <Alert className="border-yellow-200 bg-yellow-50">
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                      <AlertDescription className="text-yellow-700">
                        <span className="font-medium">配额即将用尽</span>
                        <br />
                        <span className="text-xs">
                          已使用 {geminiStats.usage_percentage.toFixed(1)}% 的月度配额，剩余 {geminiStats.remaining_calls} 次
                        </span>
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* 使用量进度条 */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">
                        本月使用量 ({geminiStats.month_year})
                      </span>
                      <span className="text-sm text-gray-600">
                        {geminiStats.total_calls} / {geminiStats.quota_limit} 次
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full transition-all duration-300 ${
                          geminiStats.usage_percentage >= 100
                            ? 'bg-red-600'
                            : geminiStats.usage_percentage >= 80
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(geminiStats.usage_percentage, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      使用率: {geminiStats.usage_percentage.toFixed(1)}%，剩余: {geminiStats.remaining_calls} 次
                    </p>
                  </div>

                  {/* 统计信息网格 */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <p className="text-xs text-blue-600 mb-1">总调用次数</p>
                      <p className="text-2xl font-bold text-blue-900">{geminiStats.total_calls}</p>
                    </div>

                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-xs text-green-600 mb-1">成功次数</p>
                      <p className="text-2xl font-bold text-green-900">{geminiStats.successful_calls}</p>
                    </div>

                    <div className="p-4 bg-purple-50 rounded-lg">
                      <p className="text-xs text-purple-600 mb-1">Token使用</p>
                      <p className="text-2xl font-bold text-purple-900">
                        {(geminiStats.total_tokens / 1000).toFixed(1)}K
                      </p>
                    </div>

                    <div className="p-4 bg-orange-50 rounded-lg">
                      <p className="text-xs text-orange-600 mb-1">本月成本</p>
                      <p className="text-2xl font-bold text-orange-900">
                        ${geminiStats.total_cost.toFixed(3)}
                      </p>
                    </div>
                  </div>

                  {/* 详细信息 */}
                  <div className="pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">失败次数:</span>
                        <span className="ml-2 font-medium text-gray-900">{geminiStats.failed_calls}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">平均处理时间:</span>
                        <span className="ml-2 font-medium text-gray-900">
                          {geminiStats.avg_processing_time.toFixed(1)}秒
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>暂无使用数据</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 快速操作 */}
          <Card>
            <CardHeader>
              <CardTitle>{tp('quick_actions.title')}</CardTitle>
              <CardDescription>
                {tp('quick_actions.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button 
                  onClick={() => setActiveTab('create')}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  {tp('actions.create_gmail_config')}
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setActiveTab('configs')}
                  className="flex items-center gap-2"
                >
                  <Mail className="h-4 w-4" />
                  {tp('actions.manage_email_configs')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 担当者管理 */}
          <ContactPersonManager />
        </TabsContent>

        {/* 邮件配置管理 */}
        <TabsContent value="configs">
          <EmailConfigList
            refreshTrigger={refreshTrigger}
            onCreateNew={() => setActiveTab('create')}
          />
        </TabsContent>

        {/* 邮件模板管理 */}
        <TabsContent value="templates">
          <EmailTemplatePanel
            refreshTrigger={refreshTrigger}
          />
        </TabsContent>

        {/* 邮件测试 */}
        <TabsContent value="test">
          <EmailTestPanel
            refreshTrigger={refreshTrigger}
          />
        </TabsContent>

        {/* 创建新配置 */}
        <TabsContent value="create">
          <GmailConfigForm
            onSuccess={handleConfigCreated}
            onCancel={() => setActiveTab('configs')}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
