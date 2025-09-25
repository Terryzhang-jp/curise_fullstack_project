"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, 
  Lightbulb, 
  Zap,
  CheckCircle,
  ArrowRight,
  Keyboard,
  MousePointer,
  Eye,
  Settings,
  HelpCircle,
  Star,
  Target,
  Workflow
} from 'lucide-react';

export default function UserGuide() {
  const [activeSection, setActiveSection] = useState('overview');

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 标题 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <BookOpen className="h-6 w-6" />
            邮件模板变量选择器 - 用户指南
          </CardTitle>
          <p className="text-gray-600">
            全新的可视化邮件模板编辑体验，让创建专业邮件模板变得简单直观
          </p>
        </CardHeader>
      </Card>

      <Tabs value={activeSection} onValueChange={setActiveSection}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">功能概览</TabsTrigger>
          <TabsTrigger value="getting-started">快速开始</TabsTrigger>
          <TabsTrigger value="features">核心功能</TabsTrigger>
          <TabsTrigger value="shortcuts">快捷操作</TabsTrigger>
          <TabsTrigger value="tips">使用技巧</TabsTrigger>
        </TabsList>

        {/* 功能概览 */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                新功能亮点
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <MousePointer className="h-5 w-5 text-blue-600" />
                    <h3 className="font-medium">可视化变量选择</h3>
                  </div>
                  <p className="text-sm text-gray-600">
                    点击即可插入变量，无需记忆复杂的语法格式
                  </p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Eye className="h-5 w-5 text-green-600" />
                    <h3 className="font-medium">实时预览</h3>
                  </div>
                  <p className="text-sm text-gray-600">
                    编辑时即时看到最终邮件效果，所见即所得
                  </p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-5 w-5 text-purple-600" />
                    <h3 className="font-medium">智能验证</h3>
                  </div>
                  <p className="text-sm text-gray-600">
                    自动检测语法错误，提供修复建议
                  </p>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Workflow className="h-5 w-5 text-orange-600" />
                    <h3 className="font-medium">三栏式布局</h3>
                  </div>
                  <p className="text-sm text-gray-600">
                    变量选择、编辑器、预览一体化设计
                  </p>
                </div>
              </div>

              <Alert>
                <Star className="h-4 w-4" />
                <AlertDescription>
                  <strong>升级提示：</strong>新版编辑器完全兼容旧版模板，您可以随时在经典版和增强版之间切换。
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 快速开始 */}
        <TabsContent value="getting-started" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                3分钟上手指南
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 步骤1 */}
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-blue-600">1</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium mb-2">启用增强版编辑器</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    在邮件模板管理页面，点击右上角的"增强版"按钮切换到新编辑器
                  </p>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <code className="text-sm">邮件模板管理 → 编辑器模式 → 增强版</code>
                  </div>
                </div>
              </div>

              {/* 步骤2 */}
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-green-600">2</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium mb-2">选择模板类型</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    根据邮件用途选择合适的模板类型，系统会提供相应的变量
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">订单通知</Badge>
                    <Badge variant="outline">询价请求</Badge>
                    <Badge variant="outline">供应商通知</Badge>
                    <Badge variant="outline">测试邮件</Badge>
                  </div>
                </div>
              </div>

              {/* 步骤3 */}
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-purple-600">3</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium mb-2">点击插入变量</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    从左侧变量面板点击需要的变量，自动插入到编辑器光标位置
                  </p>
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-800">
                      💡 提示：变量会按类别分组显示，支持搜索快速定位
                    </p>
                  </div>
                </div>
              </div>

              {/* 步骤4 */}
              <div className="flex gap-4">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-orange-600">4</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium mb-2">实时预览和保存</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    右侧预览面板实时显示最终效果，确认无误后保存模板
                  </p>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-1" />
                      预览
                    </Button>
                    <ArrowRight className="h-4 w-4 text-gray-400" />
                    <Button size="sm">
                      保存模板
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 核心功能 */}
        <TabsContent value="features" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 变量选择器 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">🎯 变量选择器</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">主要功能：</h4>
                  <ul className="text-sm space-y-1 text-gray-600">
                    <li>• 按类别分组显示变量</li>
                    <li>• 搜索过滤变量</li>
                    <li>• 显示变量说明和示例</li>
                    <li>• 一键复制变量</li>
                  </ul>
                </div>
                <div className="p-2 bg-gray-50 rounded text-xs">
                  支持的变量类别：基础信息、订单信息、金额信息、通知信息等
                </div>
              </CardContent>
            </Card>

            {/* 智能编辑器 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">✏️ 智能编辑器</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">主要功能：</h4>
                  <ul className="text-sm space-y-1 text-gray-600">
                    <li>• 光标位置检测</li>
                    <li>• 变量语法高亮</li>
                    <li>• 实时语法验证</li>
                    <li>• 自动错误提示</li>
                  </ul>
                </div>
                <div className="p-2 bg-gray-50 rounded text-xs">
                  支持撤销重做、自动保存草稿等高级功能
                </div>
              </CardContent>
            </Card>

            {/* 实时预览 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">👁️ 实时预览</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">主要功能：</h4>
                  <ul className="text-sm space-y-1 text-gray-600">
                    <li>• 即时变量替换</li>
                    <li>• 变量使用统计</li>
                    <li>• 语法错误检测</li>
                    <li>• 邮件格式预览</li>
                  </ul>
                </div>
                <div className="p-2 bg-gray-50 rounded text-xs">
                  使用示例数据预览，实际发送时替换为真实数据
                </div>
              </CardContent>
            </Card>

            {/* 变量验证 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">🔍 变量验证</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">主要功能：</h4>
                  <ul className="text-sm space-y-1 text-gray-600">
                    <li>• 语法错误检测</li>
                    <li>• 拼写建议</li>
                    <li>• 自动修复</li>
                    <li>• 使用率分析</li>
                  </ul>
                </div>
                <div className="p-2 bg-gray-50 rounded text-xs">
                  智能识别常见错误并提供修复建议
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 快捷操作 */}
        <TabsContent value="shortcuts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Keyboard className="h-5 w-5" />
                键盘快捷键
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-medium">编辑操作</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>保存模板</span>
                      <Badge variant="outline">Ctrl + S</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>预览模板</span>
                      <Badge variant="outline">Ctrl + P</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>撤销</span>
                      <Badge variant="outline">Ctrl + Z</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>重做</span>
                      <Badge variant="outline">Ctrl + Y</Badge>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium">其他操作</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>查找</span>
                      <Badge variant="outline">Ctrl + F</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>全选</span>
                      <Badge variant="outline">Ctrl + A</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>帮助</span>
                      <Badge variant="outline">F1</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>复制</span>
                      <Badge variant="outline">Ctrl + C</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MousePointer className="h-5 w-5" />
                鼠标操作
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 border rounded-lg">
                  <h4 className="font-medium mb-2">拖拽插入变量</h4>
                  <p className="text-sm text-gray-600">
                    从变量面板拖拽变量到编辑器中的任意位置，自动插入变量
                  </p>
                </div>
                
                <div className="p-3 border rounded-lg">
                  <h4 className="font-medium mb-2">右键复制变量</h4>
                  <p className="text-sm text-gray-600">
                    右键点击变量可快速复制到剪贴板，然后在任意位置粘贴
                  </p>
                </div>
                
                <div className="p-3 border rounded-lg">
                  <h4 className="font-medium mb-2">双击选择变量</h4>
                  <p className="text-sm text-gray-600">
                    在编辑器中双击变量可快速选中整个变量，便于修改或删除
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 使用技巧 */}
        <TabsContent value="tips" className="space-y-4">
          <div className="space-y-4">
            {[
              {
                title: "选择合适的模板类型",
                description: "不同类型的模板提供不同的变量集合，选择正确的类型可以获得更多相关变量。",
                tip: "如果不确定选择哪种类型，可以先选择'自定义'，然后根据需要添加变量。"
              },
              {
                title: "利用搜索功能",
                description: "当变量较多时，使用搜索框快速定位需要的变量。",
                tip: "搜索支持变量名、标签和描述，输入关键词即可快速过滤。"
              },
              {
                title: "关注变量使用统计",
                description: "预览面板会显示变量使用率，帮助您优化模板内容。",
                tip: "使用率低于50%时，考虑添加更多变量来丰富邮件内容。"
              },
              {
                title: "利用自动修复功能",
                description: "当检测到语法错误时，点击'自动修复'按钮快速解决常见问题。",
                tip: "自动修复可以处理空格、括号、空变量等常见格式问题。"
              },
              {
                title: "使用推荐模板",
                description: "点击'使用指南'查看推荐模板，快速开始创建专业邮件。",
                tip: "推荐模板包含了最佳实践，可以作为创建新模板的起点。"
              }
            ].map((tip, index) => (
              <Card key={index}>
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Lightbulb className="h-3 w-3 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium mb-2">{tip.title}</h3>
                      <p className="text-sm text-gray-600 mb-2">{tip.description}</p>
                      <div className="p-2 bg-blue-50 rounded text-xs text-blue-800">
                        💡 {tip.tip}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
