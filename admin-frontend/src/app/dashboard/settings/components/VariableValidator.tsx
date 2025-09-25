"use client";

import React, { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Lightbulb,
  Wrench,
  Target,
  TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';
import type { TemplateType } from '../types/email-template';
import { TEMPLATE_VARIABLES } from '../types/email-template';
import { emailTemplateUtils } from '@/lib/api/email-templates';

interface VariableValidatorProps {
  subject: string;
  content: string;
  templateType: TemplateType;
  onAutoFix?: (fixed: { subject: string; content: string; changes: string[] }) => void;
  className?: string;
}

export default function VariableValidator({
  subject,
  content,
  templateType,
  onAutoFix,
  className = ""
}: VariableValidatorProps) {
  
  // 获取可用变量列表
  const availableVariables = useMemo(() => {
    return (TEMPLATE_VARIABLES[templateType] || []).map(v => v.key.replace(/[{}]/g, ''));
  }, [templateType]);

  // 验证主题和内容
  const validation = useMemo(() => {
    const fullTemplate = `${subject} ${content}`;
    return emailTemplateUtils.validateVariables(fullTemplate, availableVariables);
  }, [subject, content, availableVariables]);

  // 获取变量使用统计
  const stats = useMemo(() => {
    const fullTemplate = `${subject} ${content}`;
    return emailTemplateUtils.getVariableStats(fullTemplate, availableVariables);
  }, [subject, content, availableVariables]);

  // 自动修复
  const handleAutoFix = () => {
    const subjectFix = emailTemplateUtils.autoFixTemplate(subject);
    const contentFix = emailTemplateUtils.autoFixTemplate(content);
    
    const allChanges = [...subjectFix.changes, ...contentFix.changes];
    
    if (allChanges.length > 0) {
      onAutoFix?.({
        subject: subjectFix.fixed,
        content: contentFix.fixed,
        changes: allChanges
      });
      toast.success(`已自动修复 ${allChanges.length} 个问题`);
    } else {
      toast.info('没有发现可自动修复的问题');
    }
  };

  // 获取验证状态
  const getValidationStatus = () => {
    if (validation.errors.length > 0) {
      return {
        status: 'error',
        message: `发现 ${validation.errors.length} 个错误`,
        icon: XCircle,
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200'
      };
    }
    if (validation.warnings.length > 0) {
      return {
        status: 'warning',
        message: `发现 ${validation.warnings.length} 个警告`,
        icon: AlertTriangle,
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-50',
        borderColor: 'border-yellow-200'
      };
    }
    return {
      status: 'success',
      message: '验证通过',
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    };
  };

  const validationStatus = getValidationStatus();
  const StatusIcon = validationStatus.icon;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 验证状态概览 */}
      <Card className={`${validationStatus.borderColor} ${validationStatus.bgColor}`}>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center justify-between">
            <div className="flex items-center gap-2">
              <StatusIcon className={`h-5 w-5 ${validationStatus.color}`} />
              变量验证
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-sm ${validationStatus.color}`}>
                {validationStatus.message}
              </span>
              {(validation.errors.length > 0 || validation.warnings.length > 0) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAutoFix}
                  className="flex items-center gap-1"
                >
                  <Wrench className="h-4 w-4" />
                  自动修复
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* 错误列表 */}
      {validation.errors.length > 0 && (
        <Card className="border-red-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 text-red-700">
              <XCircle className="h-5 w-5" />
              错误 ({validation.errors.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {validation.errors.map((error, index) => (
              <Alert key={index} variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    <div className="font-medium">{error.message}</div>
                    {error.suggestion && (
                      <div className="text-sm opacity-90">
                        💡 建议：{error.suggestion}
                      </div>
                    )}
                    {error.position !== undefined && (
                      <div className="text-xs opacity-75">
                        位置：第 {error.position} 个字符
                      </div>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 警告列表 */}
      {validation.warnings.length > 0 && (
        <Card className="border-yellow-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 text-yellow-700">
              <AlertTriangle className="h-5 w-5" />
              警告 ({validation.warnings.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {validation.warnings.map((warning, index) => (
              <Alert key={index}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    <div className="font-medium">{warning.message}</div>
                    {warning.suggestion && (
                      <div className="text-sm opacity-90">
                        💡 建议：{warning.suggestion}
                      </div>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 变量使用统计 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            变量使用分析
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 使用率 */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">使用率</span>
            <div className="flex items-center gap-2">
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${stats.usageRate}%` }}
                />
              </div>
              <span className="text-sm font-medium">{stats.usageRate}%</span>
            </div>
          </div>

          {/* 统计数字 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-lg font-bold text-blue-600">{stats.total}</div>
              <div className="text-xs text-blue-800">可用变量</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-lg font-bold text-green-600">{stats.used}</div>
              <div className="text-xs text-green-800">已使用</div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-lg font-bold text-gray-600">{stats.unused}</div>
              <div className="text-xs text-gray-800">未使用</div>
            </div>
            {stats.invalid > 0 && (
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-lg font-bold text-red-600">{stats.invalid}</div>
                <div className="text-xs text-red-800">无效变量</div>
              </div>
            )}
          </div>

          {/* 变量详情 */}
          {stats.details.used.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-green-700 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                已使用变量 ({stats.details.used.length})
              </div>
              <div className="flex flex-wrap gap-1">
                {stats.details.used.map((variable, index) => (
                  <Badge key={index} variant="default" className="text-xs">
                    {`{{${variable}}}`}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {stats.details.invalid.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium text-red-700 flex items-center gap-2">
                <XCircle className="h-4 w-4" />
                无效变量 ({stats.details.invalid.length})
              </div>
              <div className="flex flex-wrap gap-1">
                {stats.details.invalid.map((variable, index) => (
                  <Badge key={index} variant="destructive" className="text-xs">
                    {`{{${variable}}}`}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* 改进建议 */}
          {stats.usageRate < 50 && stats.details.unused.length > 0 && (
            <Alert>
              <Lightbulb className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <div className="font-medium">💡 改进建议</div>
                  <div className="text-sm">
                    您还有 {stats.details.unused.length} 个可用变量未使用，考虑添加以下变量来丰富邮件内容：
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {stats.details.unused.slice(0, 5).map((variable, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {`{{${variable}}}`}
                      </Badge>
                    ))}
                    {stats.details.unused.length > 5 && (
                      <Badge variant="outline" className="text-xs">
                        +{stats.details.unused.length - 5} 更多
                      </Badge>
                    )}
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
