"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  HelpCircle,
  Lightbulb,
  BookOpen,
  Zap,
  CheckCircle,
  Copy,
  Play,
  Star,
  Target,
  Users,
  Mail
} from 'lucide-react';
import { toast } from 'sonner';
import type { TemplateType } from '../types/email-template';

interface TemplateGuideProps {
  onTemplateSelect?: (templateType: TemplateType, template: string) => void;
}

// 推荐的模板示例
const RECOMMENDED_TEMPLATES = {
  order_notification: {
    name: '订单通知模板',
    description: '用于通知供应商新订单信息',
    subject: '新订单通知 - {{invoice_number}}',
    content: `尊敬的{{supplier_name}}：

您好！我们有一个新的订单需要您处理。

【订单信息】
订单号：{{invoice_number}}
航次号：{{voyage_number}}
交货日期：{{delivery_date}}
交货地址：{{delivery_address}}

【产品信息】
产品种类：{{product_count}}种
订单总额：{{total_amount}}

【联系信息】
联系人：{{contact_person}}
邮箱：{{contact_email}}

请确认收到此订单，并按时交货。

谢谢合作！

发送时间：{{current_date}} {{current_time}}`,
    variables: ['supplier_name', 'invoice_number', 'voyage_number', 'delivery_date', 'delivery_address', 'product_count', 'total_amount', 'contact_person', 'contact_email', 'current_date', 'current_time']
  },
  quotation_request: {
    name: '询价请求模板',
    description: '用于向供应商询价',
    subject: '询价请求 - {{delivery_date}}',
    content: `尊敬的{{supplier_name}}：

您好！我们需要以下产品的报价。

【交货要求】
期望交货日期：{{delivery_date}}
交货港口：{{delivery_port}}

【产品清单】
{{product_list}}

【其他要求】
预估金额：{{estimated_amount}}
特殊要求：{{additional_notes}}

请在{{quotation_deadline}}前提供详细报价，包括：
1. 各产品的单价和总价
2. 可供货数量
3. 交货时间安排
4. 付款条件：{{payment_terms}}

【联系方式】
联系人：{{contact_person}}
邮箱：{{contact_email}}

期待您的回复！

{{current_date}}`,
    variables: ['supplier_name', 'delivery_date', 'delivery_port', 'product_list', 'estimated_amount', 'additional_notes', 'quotation_deadline', 'payment_terms', 'contact_person', 'contact_email', 'current_date']
  }
};

// 常用变量推荐
const POPULAR_VARIABLES = [
  { key: '{{supplier_name}}', usage: '95%', description: '几乎所有邮件都需要' },
  { key: '{{contact_person}}', usage: '88%', description: '建立个人联系' },
  { key: '{{contact_email}}', usage: '85%', description: '提供联系方式' },
  { key: '{{current_date}}', usage: '78%', description: '显示发送日期' },
  { key: '{{delivery_date}}', usage: '72%', description: '明确交货时间' },
  { key: '{{product_list}}', usage: '68%', description: '详细产品信息' }
];

// 使用技巧
const USAGE_TIPS = [
  {
    title: '选择合适的模板类型',
    description: '不同类型的模板有不同的可用变量，选择正确的类型可以获得更多相关变量。',
    icon: <Target className="h-5 w-5" />
  },
  {
    title: '使用描述性主题',
    description: '在邮件主题中使用变量，如"订单通知 - {{invoice_number}}"，让收件人一目了然。',
    icon: <Mail className="h-5 w-5" />
  },
  {
    title: '保持内容结构化',
    description: '使用【】标记重要信息块，让邮件内容更清晰易读。',
    icon: <BookOpen className="h-5 w-5" />
  },
  {
    title: '提供完整联系信息',
    description: '始终包含联系人和邮箱变量，方便供应商回复。',
    icon: <Users className="h-5 w-5" />
  }
];

export default function TemplateGuide({ onTemplateSelect }: TemplateGuideProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<keyof typeof RECOMMENDED_TEMPLATES>('order_notification');

  // 复制变量到剪贴板
  const copyVariable = async (variable: string) => {
    try {
      await navigator.clipboard.writeText(variable);
      toast.success(`已复制：${variable}`);
    } catch (error) {
      toast.error('复制失败');
    }
  };

  // 使用推荐模板
  const useTemplate = (templateKey: keyof typeof RECOMMENDED_TEMPLATES) => {
    const template = RECOMMENDED_TEMPLATES[templateKey];
    onTemplateSelect?.(templateKey as TemplateType, template.content);
    toast.success(`已应用模板：${template.name}`);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4" />
          使用指南
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5" />
            邮件模板使用指南
          </DialogTitle>
          <DialogDescription>
            学习如何使用变量创建专业的邮件模板
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="quick-start" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="quick-start">快速开始</TabsTrigger>
            <TabsTrigger value="templates">推荐模板</TabsTrigger>
            <TabsTrigger value="variables">变量说明</TabsTrigger>
            <TabsTrigger value="tips">使用技巧</TabsTrigger>
          </TabsList>

          {/* 快速开始 */}
          <TabsContent value="quick-start" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  3步创建专业模板
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-xl font-bold text-blue-600">1</span>
                    </div>
                    <h3 className="font-medium mb-2">选择模板类型</h3>
                    <p className="text-sm text-gray-600">根据邮件用途选择合适的模板类型，获得相关变量</p>
                  </div>
                  
                  <div className="text-center p-4 border rounded-lg">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-xl font-bold text-green-600">2</span>
                    </div>
                    <h3 className="font-medium mb-2">点击插入变量</h3>
                    <p className="text-sm text-gray-600">从左侧变量面板点击需要的变量，自动插入到编辑器</p>
                  </div>
                  
                  <div className="text-center p-4 border rounded-lg">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-xl font-bold text-purple-600">3</span>
                    </div>
                    <h3 className="font-medium mb-2">实时预览效果</h3>
                    <p className="text-sm text-gray-600">右侧预览面板实时显示最终邮件效果</p>
                  </div>
                </div>

                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>新手提示：</strong>建议先从推荐模板开始，然后根据需要进行修改。
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            {/* 常用变量 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  最常用变量
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {POPULAR_VARIABLES.map((variable, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="font-mono text-xs">
                            {variable.key}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {variable.usage}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{variable.description}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyVariable(variable.key)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 推荐模板 */}
          <TabsContent value="templates" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* 模板列表 */}
              <div className="space-y-3">
                {Object.entries(RECOMMENDED_TEMPLATES).map(([key, template]) => (
                  <Card 
                    key={key}
                    className={`cursor-pointer transition-all ${
                      selectedTemplate === key ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedTemplate(key as keyof typeof RECOMMENDED_TEMPLATES)}
                  >
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{template.name}</CardTitle>
                      <p className="text-sm text-gray-600">{template.description}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-xs">
                          {template.variables.length} 个变量
                        </Badge>
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            useTemplate(key as keyof typeof RECOMMENDED_TEMPLATES);
                          }}
                        >
                          <Play className="h-4 w-4 mr-1" />
                          使用模板
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* 模板预览 */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">模板预览</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm font-medium">主题</Label>
                        <div className="p-2 bg-gray-50 rounded text-sm font-mono">
                          {RECOMMENDED_TEMPLATES[selectedTemplate].subject}
                        </div>
                      </div>
                      
                      <div>
                        <Label className="text-sm font-medium">内容</Label>
                        <div className="p-3 bg-gray-50 rounded text-sm font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">
                          {RECOMMENDED_TEMPLATES[selectedTemplate].content}
                        </div>
                      </div>

                      <div>
                        <Label className="text-sm font-medium">使用的变量</Label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {RECOMMENDED_TEMPLATES[selectedTemplate].variables.map((variable, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {`{{${variable}}}`}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* 变量说明 */}
          <TabsContent value="variables" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>变量使用说明</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <BookOpen className="h-4 w-4" />
                  <AlertDescription>
                    变量是用双大括号包围的占位符，如 <code>{'{{supplier_name}}'}</code>，在发送邮件时会被替换为实际数据。
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <h4 className="font-medium">变量格式规则：</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>使用双大括号包围：<code>{'{{variable_name}}'}</code></span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>变量名只能包含字母、数字和下划线</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>变量名区分大小写</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>不能有空格或特殊字符</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 使用技巧 */}
          <TabsContent value="tips" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {USAGE_TIPS.map((tip, index) => (
                <Card key={index}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      {tip.icon}
                      {tip.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">{tip.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Alert>
              <Lightbulb className="h-4 w-4" />
              <AlertDescription>
                <strong>专业提示：</strong>创建模板时，先确定邮件的目的和受众，然后选择相应的变量来个性化内容。
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
