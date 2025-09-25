"use client";

import React, { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Search, 
  ChevronDown, 
  ChevronRight, 
  Copy,
  Info,
  Building2,
  FileText,
  DollarSign,
  Phone,
  Calendar,
  Package
} from 'lucide-react';
import { toast } from 'sonner';
import type { TemplateType, TemplateVariable } from '../types/email-template';
import { TEMPLATE_VARIABLES } from '../types/email-template';

interface VariableSelectorProps {
  templateType: TemplateType;
  onVariableSelect: (variable: TemplateVariable) => void;
  className?: string;
}

// 变量分类定义
interface VariableCategory {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  variables: string[];
}

const VARIABLE_CATEGORIES: VariableCategory[] = [
  {
    id: 'basic',
    label: '基础信息',
    icon: <Building2 className="h-4 w-4" />,
    description: '供应商、联系人等基本信息',
    variables: ['supplier_name', 'contact_person', 'contact_email', 'current_date', 'current_time']
  },
  {
    id: 'order',
    label: '订单信息',
    icon: <FileText className="h-4 w-4" />,
    description: '订单号、产品清单、交货信息',
    variables: ['invoice_number', 'voyage_number', 'product_list', 'product_count', 'delivery_date', 'delivery_address', 'delivery_port']
  },
  {
    id: 'financial',
    label: '金额信息',
    icon: <DollarSign className="h-4 w-4" />,
    description: '价格、金额相关信息',
    variables: ['total_amount', 'estimated_amount']
  },
  {
    id: 'notification',
    label: '通知信息',
    icon: <Info className="h-4 w-4" />,
    description: '通知标题、内容等信息',
    variables: ['notification_title', 'notification_content', 'additional_notes']
  },
  {
    id: 'test',
    label: '测试信息',
    icon: <Package className="h-4 w-4" />,
    description: '测试邮件相关信息',
    variables: ['test_message', 'config_name', 'sender_name']
  },
  {
    id: 'custom',
    label: '自定义字段',
    icon: <Calendar className="h-4 w-4" />,
    description: '可自定义的字段',
    variables: ['custom_field_1', 'custom_field_2']
  }
];

export default function VariableSelector({ templateType, onVariableSelect, className = '' }: VariableSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['basic', 'order']));

  // 获取当前模板类型的可用变量
  const availableVariables = useMemo(() => {
    return TEMPLATE_VARIABLES[templateType] || [];
  }, [templateType]);

  // 创建变量映射表，便于快速查找
  const variableMap = useMemo(() => {
    const map = new Map<string, TemplateVariable>();
    availableVariables.forEach(variable => {
      // 移除 {{}} 包装，只保留变量名
      const key = variable.key.replace(/[{}]/g, '');
      map.set(key, variable);
    });
    return map;
  }, [availableVariables]);

  // 过滤和分组变量
  const filteredCategories = useMemo(() => {
    return VARIABLE_CATEGORIES.map(category => {
      // 过滤出属于当前分类且在当前模板类型中可用的变量
      const categoryVariables = category.variables
        .filter(varName => variableMap.has(varName))
        .map(varName => variableMap.get(varName)!)
        .filter(variable => {
          if (!searchQuery) return true;
          const query = searchQuery.toLowerCase();
          return (
            variable.label.toLowerCase().includes(query) ||
            variable.description.toLowerCase().includes(query) ||
            variable.key.toLowerCase().includes(query)
          );
        });

      return {
        ...category,
        variables: categoryVariables
      };
    }).filter(category => category.variables.length > 0);
  }, [variableMap, searchQuery]);

  // 切换分类展开状态
  const toggleCategory = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  // 处理变量选择
  const handleVariableSelect = (variable: TemplateVariable) => {
    onVariableSelect(variable);
    toast.success(`已插入变量：${variable.label}`);
  };

  // 复制变量到剪贴板
  const copyVariableToClipboard = async (variable: TemplateVariable, event: React.MouseEvent) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(variable.key);
      toast.success(`已复制：${variable.key}`);
    } catch (error) {
      toast.error('复制失败');
    }
  };

  return (
    <Card className={`h-full flex flex-col overflow-hidden ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Package className="h-5 w-5" />
          变量选择器
        </CardTitle>
        
        {/* 搜索框 */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="搜索变量..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-2 overflow-y-auto min-h-0">
        {filteredCategories.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>没有找到匹配的变量</p>
          </div>
        ) : (
          filteredCategories.map(category => (
            <div key={category.id} className="space-y-1">
              <Button
                variant="ghost"
                className="w-full justify-start p-2 h-auto hover:bg-gray-50"
                onClick={() => toggleCategory(category.id)}
              >
                <div className="flex items-center gap-2 flex-1">
                  {expandedCategories.has(category.id) ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  {category.icon}
                  <div className="text-left flex-1">
                    <div className="font-medium">{category.label}</div>
                    <div className="text-xs text-gray-500">{category.description}</div>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {category.variables.length}
                  </Badge>
                </div>
              </Button>

              {expandedCategories.has(category.id) && (
                <div className="space-y-1 ml-6 mt-1">
                {category.variables.map(variable => (
                  <div
                    key={variable.key}
                    className="group p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all duration-200"
                    onClick={() => handleVariableSelect(variable)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs font-mono">
                            {variable.key}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => copyVariableToClipboard(variable, e)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className="font-medium text-sm text-gray-900 mb-1">
                          {variable.label}
                        </div>
                        <div className="text-xs text-gray-600 mb-2">
                          {variable.description}
                        </div>
                        <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                          示例：{variable.example}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                </div>
              )}
            </div>
          ))
        )}

        {/* 使用提示 */}
        <div className="mt-6 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-800">
              <div className="font-medium mb-1">使用提示：</div>
              <ul className="space-y-1 text-xs">
                <li>• 点击变量卡片直接插入到编辑器</li>
                <li>• 点击复制按钮复制变量到剪贴板</li>
                <li>• 使用搜索框快速找到需要的变量</li>
                <li>• 变量会在发送时自动替换为实际数据</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
