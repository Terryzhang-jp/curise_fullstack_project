"use client";

import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
// import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { 
  Eye, 
  Mail, 
  CheckCircle, 
  AlertTriangle, 
  XCircle,
  BarChart3,
  Clock,
  User,
  Building
} from 'lucide-react';
import type { TemplateType, TemplateVariable } from '../types/email-template';
import { TEMPLATE_VARIABLES } from '../types/email-template';
import { emailTemplateUtils } from '@/lib/api/email-templates';

interface TemplatePreviewProps {
  subject: string;
  content: string;
  templateType: TemplateType;
  className?: string;
  showStats?: boolean;
  showVariableAnalysis?: boolean;
}

interface VariableStats {
  total: number;
  used: number;
  unused: number;
  invalid: number;
  usageRate: number;
}

interface VariableAnalysis {
  usedVariables: string[];
  unusedVariables: TemplateVariable[];
  invalidVariables: string[];
  missingVariables: string[];
}

export default function TemplatePreview({
  subject,
  content,
  templateType,
  className = "",
  showStats = true,
  showVariableAnalysis = true
}: TemplatePreviewProps) {
  
  // 获取示例变量数据
  const sampleVariables = useMemo(() => {
    return emailTemplateUtils.generateDefaultVariables();
  }, []);

  // 获取当前模板类型的可用变量
  const availableVariables = useMemo(() => {
    return TEMPLATE_VARIABLES[templateType] || [];
  }, [templateType]);

  // 替换变量生成预览内容
  const previewSubject = useMemo(() => {
    return emailTemplateUtils.replaceVariables(subject, sampleVariables);
  }, [subject, sampleVariables]);

  const previewContent = useMemo(() => {
    return emailTemplateUtils.replaceVariables(content, sampleVariables);
  }, [content, sampleVariables]);

  // 分析变量使用情况
  const variableAnalysis = useMemo((): VariableAnalysis => {
    const usedVariables = emailTemplateUtils.extractVariables(subject + ' ' + content);
    const availableVariableNames = availableVariables.map(v => v.key.replace(/[{}]/g, ''));
    
    const unusedVariables = availableVariables.filter(v => {
      const varName = v.key.replace(/[{}]/g, '');
      return !usedVariables.includes(varName);
    });

    const invalidVariables = usedVariables.filter(varName => {
      return !availableVariableNames.includes(varName);
    });

    const missingVariables = usedVariables.filter(varName => {
      return !sampleVariables.hasOwnProperty(varName);
    });

    return {
      usedVariables,
      unusedVariables,
      invalidVariables,
      missingVariables
    };
  }, [subject, content, availableVariables, sampleVariables]);

  // 计算变量统计
  const variableStats = useMemo((): VariableStats => {
    const total = availableVariables.length;
    const used = variableAnalysis.usedVariables.length;
    const unused = variableAnalysis.unusedVariables.length;
    const invalid = variableAnalysis.invalidVariables.length;
    const usageRate = total > 0 ? Math.round((used / total) * 100) : 0;

    return { total, used, unused, invalid, usageRate };
  }, [availableVariables.length, variableAnalysis]);

  // 获取预览状态
  const getPreviewStatus = () => {
    if (variableAnalysis.invalidVariables.length > 0) {
      return { status: 'error', message: '存在无效变量', icon: XCircle, color: 'text-red-600' };
    }
    if (variableAnalysis.missingVariables.length > 0) {
      return { status: 'warning', message: '存在未定义变量', icon: AlertTriangle, color: 'text-yellow-600' };
    }
    return { status: 'success', message: '预览正常', icon: CheckCircle, color: 'text-green-600' };
  };

  const previewStatus = getPreviewStatus();
  const StatusIcon = previewStatus.icon;

  return (
    <div className={`h-full flex flex-col space-y-4 overflow-hidden ${className}`}>
      {/* 预览标题和状态 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              实时预览
            </div>
            <div className="flex items-center gap-2">
              <StatusIcon className={`h-4 w-4 ${previewStatus.color}`} />
              <span className={`text-sm ${previewStatus.color}`}>
                {previewStatus.message}
              </span>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* 邮件预览 */}
      <Card className="flex-1 flex flex-col min-h-0">
        <CardHeader className="pb-3 flex-shrink-0">
          <CardTitle className="text-base flex items-center gap-2">
            <Mail className="h-4 w-4" />
            邮件预览
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 space-y-4 overflow-y-auto min-h-0">
          {/* 邮件主题预览 */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700">主题</div>
            <div className="p-3 bg-gray-50 rounded-lg border">
              <p className="font-medium text-gray-900">
                {previewSubject || '(无主题)'}
              </p>
            </div>
          </div>

          {/* 邮件内容预览 */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700">内容</div>
            <div className="p-4 bg-white border rounded-lg flex-1 overflow-y-auto min-h-[200px]">
              {previewContent ? (
                <div 
                  className="whitespace-pre-wrap text-sm leading-relaxed text-gray-900"
                  style={{ fontFamily: 'Arial, sans-serif' }}
                >
                  {previewContent}
                </div>
              ) : (
                <div className="text-gray-500 text-sm italic">
                  (无内容)
                </div>
              )}
            </div>
          </div>

          {/* 预览提示 */}
          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              预览使用示例数据。实际发送时，变量会被替换为真实数据。
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* 变量使用统计 */}
      {showStats && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              变量使用统计
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 使用率进度条 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>变量使用率</span>
                <span className="font-medium">{variableStats.usageRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${variableStats.usageRate}%` }}
                />
              </div>
            </div>

            {/* 统计数字 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{variableStats.used}</div>
                <div className="text-sm text-blue-800">已使用</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-600">{variableStats.unused}</div>
                <div className="text-sm text-gray-800">未使用</div>
              </div>
            </div>

            {/* 错误统计 */}
            {variableStats.invalid > 0 && (
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{variableStats.invalid}</div>
                <div className="text-sm text-red-800">无效变量</div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 变量分析详情 */}
      {showVariableAnalysis && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4" />
              变量分析
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 已使用变量 */}
            {variableAnalysis.usedVariables.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-medium text-green-700 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  已使用变量 ({variableAnalysis.usedVariables.length})
                </div>
                <div className="flex flex-wrap gap-1">
                  {variableAnalysis.usedVariables.map((variable, index) => (
                    <Badge key={`used-${index}`} variant="default" className="text-xs">
                      {`{{${variable}}}`}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* 未使用变量 */}
            {variableAnalysis.unusedVariables.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  可用变量 ({variableAnalysis.unusedVariables.length})
                </div>
                <div className="flex flex-wrap gap-1">
                  {variableAnalysis.unusedVariables.slice(0, 10).map((variable, index) => (
                    <Badge key={`unused-${index}`} variant="secondary" className="text-xs">
                      {variable.key}
                    </Badge>
                  ))}
                  {variableAnalysis.unusedVariables.length > 10 && (
                    <Badge variant="outline" className="text-xs">
                      +{variableAnalysis.unusedVariables.length - 10} 更多
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* 无效变量 */}
            {variableAnalysis.invalidVariables.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-medium text-red-700 flex items-center gap-2">
                  <XCircle className="h-4 w-4" />
                  无效变量 ({variableAnalysis.invalidVariables.length})
                </div>
                <div className="flex flex-wrap gap-1">
                  {variableAnalysis.invalidVariables.map((variable, index) => (
                    <Badge key={`invalid-${index}`} variant="destructive" className="text-xs">
                      {`{{${variable}}}`}
                    </Badge>
                  ))}
                </div>
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    这些变量在当前模板类型中不可用，请检查拼写或选择正确的变量。
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
