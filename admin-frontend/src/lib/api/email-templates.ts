/**
 * 邮件模板API调用
 */

import axiosInstance from './axios';
import type {
  EmailTemplate,
  EmailTemplateCreate,
  EmailTemplateUpdate,
  EmailTemplateList,
} from '@/app/dashboard/settings/types/email-template';

const BASE_URL = '/email-templates';

export const emailTemplatesApi = {
  // 获取邮件模板列表
  getTemplates: async (params?: {
    skip?: number;
    limit?: number;
  }): Promise<EmailTemplate[]> => {
    console.log("🔍 [邮件模板API] getTemplates 开始调用:", {
      params,
      BASE_URL,
      axiosInstance: axiosInstance.defaults.baseURL
    });

    const searchParams = new URLSearchParams();

    if (params?.skip !== undefined) {
      searchParams.append('skip', params.skip.toString());
    }
    if (params?.limit !== undefined) {
      searchParams.append('limit', params.limit.toString());
    }

    const url = `${BASE_URL}/${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    console.log("🔍 [邮件模板API] 构造的URL:", {
      BASE_URL,
      searchParams: searchParams.toString(),
      finalUrl: url,
      axiosBaseURL: axiosInstance.defaults.baseURL,
      fullRequestUrl: axiosInstance.defaults.baseURL + url
    });

    try {
      const response = await axiosInstance.get(url);
      console.log("✅ [邮件模板API] getTemplates 成功:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("❌ [邮件模板API] getTemplates 失败:", {
        error,
        url,
        axiosBaseURL: axiosInstance.defaults.baseURL,
        fullRequestUrl: axiosInstance.defaults.baseURL + url,
        errorMessage: error.message,
        errorCode: error.code,
        errorConfig: error.config
      });
      throw error;
    }
  },

  // 获取单个邮件模板
  getTemplate: async (templateId: number): Promise<EmailTemplate> => {
    const response = await axiosInstance.get(`${BASE_URL}/${templateId}`);
    return response.data;
  },

  // 创建邮件模板
  createTemplate: async (data: EmailTemplateCreate): Promise<EmailTemplate> => {
    const response = await axiosInstance.post(`${BASE_URL}`, data);
    return response.data;
  },

  // 更新邮件模板
  updateTemplate: async (templateId: number, data: EmailTemplateUpdate): Promise<EmailTemplate> => {
    const response = await axiosInstance.put(`${BASE_URL}/${templateId}`, data);
    return response.data;
  },

  // 删除邮件模板
  deleteTemplate: async (templateId: number): Promise<{ message: string }> => {
    const response = await axiosInstance.delete(`${BASE_URL}/${templateId}`);
    return response.data;
  },

  // 预览模板（替换变量）
  previewTemplate: async (templateId: number, variables: Record<string, string>): Promise<{ subject: string; content: string }> => {
    const response = await axiosInstance.post(`${BASE_URL}/${templateId}/preview`, { variables });
    return response.data;
  },
};

// 邮件模板工具函数
export const emailTemplateUtils = {
  // 替换模板变量
  replaceVariables: (template: string, variables: Record<string, string>): string => {
    let result = template;
    
    Object.entries(variables).forEach(([key, value]) => {
      // 支持 {{key}} 和 {key} 两种格式
      const regex1 = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      const regex2 = new RegExp(`\\{${key}\\}`, 'g');
      
      result = result.replace(regex1, value);
      result = result.replace(regex2, value);
    });
    
    return result;
  },

  // 提取模板中的变量
  extractVariables: (template: string): string[] => {
    const regex = /\{\{([^}]+)\}\}/g;
    const variables: string[] = [];
    let match;
    
    while ((match = regex.exec(template)) !== null) {
      const variable = match[1].trim();
      if (!variables.includes(variable)) {
        variables.push(variable);
      }
    }
    
    return variables;
  },

  // 验证模板格式
  validateTemplate: (template: EmailTemplateCreate): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (!template.name || template.name.trim().length === 0) {
      errors.push('模板名称不能为空');
    }
    
    if (template.name && template.name.length > 100) {
      errors.push('模板名称不能超过100个字符');
    }
    
    if (!template.subject || template.subject.trim().length === 0) {
      errors.push('邮件主题不能为空');
    }
    
    if (template.subject && template.subject.length > 200) {
      errors.push('邮件主题不能超过200个字符');
    }
    
    if (!template.content || template.content.trim().length === 0) {
      errors.push('邮件内容不能为空');
    }
    
    if (template.content && template.content.length > 10000) {
      errors.push('邮件内容不能超过10000个字符');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  },

  // 格式化日期时间
  formatDateTime: (dateString?: string): string => {
    if (!dateString) return '从未';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return '无效日期';
    }
  },

  // 生成默认变量值（用于预览）
  generateDefaultVariables: (): Record<string, string> => {
    const now = new Date();
    
    return {
      supplier_name: '示例供应商',
      invoice_number: 'INV-2025-001',
      voyage_number: 'VOY-2025-001',
      delivery_date: '2025-08-15',
      delivery_address: '东京港码头A区',
      delivery_port: '东京港',
      product_count: '15',
      total_amount: '¥125,000',
      estimated_amount: '¥50,000',
      contact_person: '张三',
      contact_email: 'zhang@company.com',
      notification_title: '重要通知',
      notification_content: '这是一个示例通知内容',
      product_list: '• 苹果 x100个 - ¥5,000\n• 香蕉 x200个 - ¥3,000\n• 橙子 x150个 - ¥4,500',
      additional_notes: '请确保产品新鲜度',
      test_message: '这是一封测试邮件，用于验证邮件配置是否正常工作。',
      config_name: 'Gmail配置',
      sender_name: '邮轮系统',
      custom_field_1: '自定义内容1',
      custom_field_2: '自定义内容2',
      current_date: now.toLocaleDateString('zh-CN'),
      current_time: now.toLocaleTimeString('zh-CN'),
    };
  },

  // 获取模板类型的显示名称
  getTemplateTypeLabel: (templateType: string): string => {
    const labels: Record<string, string> = {
      order_notification: '订单通知',
      quotation_request: '询价请求',
      supplier_notification: '供应商通知',
      test_email: '测试邮件',
      custom: '自定义'
    };
    
    return labels[templateType] || '未知类型';
  },

  // 检查模板是否包含必要变量
  checkRequiredVariables: (content: string, requiredVars: string[]): { missing: string[]; present: string[] } => {
    const extractedVars = emailTemplateUtils.extractVariables(content);
    const missing = requiredVars.filter(varName => !extractedVars.includes(varName));
    const present = requiredVars.filter(varName => extractedVars.includes(varName));
    
    return { missing, present };
  },

  // 生成模板预览HTML
  generatePreviewHtml: (subject: string, content: string): string => {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <div style="background-color: #f5f5f5; padding: 10px; margin-bottom: 20px; border-radius: 4px;">
          <strong>主题：</strong> ${subject}
        </div>
        <div style="line-height: 1.6; white-space: pre-wrap;">
          ${content}
        </div>
      </div>
    `;
  },

  // 高级变量验证
  validateVariables: (template: string, availableVariables: string[] = []): {
    isValid: boolean;
    errors: Array<{ type: string; message: string; position?: number; suggestion?: string }>;
    warnings: Array<{ type: string; message: string; position?: number; suggestion?: string }>;
  } => {
    const errors: Array<{ type: string; message: string; position?: number; suggestion?: string }> = [];
    const warnings: Array<{ type: string; message: string; position?: number; suggestion?: string }> = [];

    // 检查未闭合的变量
    const unclosedRegex = /\{\{[^}]*$/g;
    let match;
    while ((match = unclosedRegex.exec(template)) !== null) {
      errors.push({
        type: 'unclosed_variable',
        message: '存在未闭合的变量语法',
        position: match.index,
        suggestion: '请添加闭合的 }}'
      });
    }

    // 检查多余的闭合括号
    const extraClosingRegex = /(?<!\{)\}\}/g;
    while ((match = extraClosingRegex.exec(template)) !== null) {
      warnings.push({
        type: 'extra_closing',
        message: '存在多余的闭合括号',
        position: match.index,
        suggestion: '请移除多余的 }}'
      });
    }

    // 检查空变量
    const emptyVariableRegex = /\{\{\s*\}\}/g;
    while ((match = emptyVariableRegex.exec(template)) !== null) {
      errors.push({
        type: 'empty_variable',
        message: '存在空变量',
        position: match.index,
        suggestion: '请在 {{}} 中添加变量名'
      });
    }

    // 检查变量名格式
    const invalidVariableRegex = /\{\{([^a-zA-Z_][^}]*)\}\}/g;
    while ((match = invalidVariableRegex.exec(template)) !== null) {
      warnings.push({
        type: 'invalid_variable_name',
        message: `变量名 "${match[1]}" 格式不正确`,
        position: match.index,
        suggestion: '变量名应以字母或下划线开头，只包含字母、数字和下划线'
      });
    }

    // 检查不存在的变量（如果提供了可用变量列表）
    if (availableVariables.length > 0) {
      const usedVariables = emailTemplateUtils.extractVariables(template);
      usedVariables.forEach(varName => {
        if (!availableVariables.includes(varName)) {
          const suggestion = emailTemplateUtils.findSimilarVariable(varName, availableVariables);
          errors.push({
            type: 'unknown_variable',
            message: `变量 "${varName}" 在当前模板类型中不可用`,
            suggestion: suggestion ? `您是否想使用 "${suggestion}"？` : '请检查变量名拼写或选择正确的模板类型'
          });
        }
      });
    }

    // 检查嵌套变量
    const nestedVariableRegex = /\{\{[^}]*\{\{[^}]*\}\}[^}]*\}\}/g;
    while ((match = nestedVariableRegex.exec(template)) !== null) {
      errors.push({
        type: 'nested_variable',
        message: '不支持嵌套变量',
        position: match.index,
        suggestion: '请将嵌套的变量分开使用'
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  },

  // 查找相似变量（用于拼写建议）
  findSimilarVariable: (target: string, availableVariables: string[]): string | null => {
    const calculateDistance = (str1: string, str2: string): number => {
      const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));

      for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
      for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

      for (let j = 1; j <= str2.length; j++) {
        for (let i = 1; i <= str1.length; i++) {
          const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
          matrix[j][i] = Math.min(
            matrix[j][i - 1] + 1,
            matrix[j - 1][i] + 1,
            matrix[j - 1][i - 1] + indicator
          );
        }
      }

      return matrix[str2.length][str1.length];
    };

    let bestMatch = null;
    let minDistance = Infinity;

    availableVariables.forEach(variable => {
      const distance = calculateDistance(target.toLowerCase(), variable.toLowerCase());
      if (distance < minDistance && distance <= 3) {
        minDistance = distance;
        bestMatch = variable;
      }
    });

    return bestMatch;
  },

  // 自动修复常见错误
  autoFixTemplate: (template: string): { fixed: string; changes: string[] } => {
    let fixed = template;
    const changes: string[] = [];

    // 修复多余的空格
    const spaceFix = fixed.replace(/\{\{\s+([^}]+)\s+\}\}/g, '{{$1}}');
    if (spaceFix !== fixed) {
      changes.push('移除了变量中的多余空格');
      fixed = spaceFix;
    }

    // 修复单个大括号
    const bracketFix = fixed.replace(/\{([^{][^}]*[^}])\}/g, '{{$1}}');
    if (bracketFix !== fixed) {
      changes.push('修复了单个大括号为双大括号');
      fixed = bracketFix;
    }

    // 修复空变量
    const emptyFix = fixed.replace(/\{\{\s*\}\}/g, '{{variable_name}}');
    if (emptyFix !== fixed) {
      changes.push('为空变量添加了占位符名称');
      fixed = emptyFix;
    }

    return { fixed, changes };
  },

  // 获取变量使用统计
  getVariableStats: (template: string, availableVariables: string[]): {
    total: number;
    used: number;
    unused: number;
    invalid: number;
    usageRate: number;
    details: {
      used: string[];
      unused: string[];
      invalid: string[];
    };
  } => {
    const usedVariables = emailTemplateUtils.extractVariables(template);
    const unusedVariables = availableVariables.filter(v => !usedVariables.includes(v));
    const invalidVariables = usedVariables.filter(v => !availableVariables.includes(v));

    const total = availableVariables.length;
    const used = usedVariables.filter(v => availableVariables.includes(v)).length;
    const unused = unusedVariables.length;
    const invalid = invalidVariables.length;
    const usageRate = total > 0 ? Math.round((used / total) * 100) : 0;

    return {
      total,
      used,
      unused,
      invalid,
      usageRate,
      details: {
        used: usedVariables.filter(v => availableVariables.includes(v)),
        unused: unusedVariables,
        invalid: invalidVariables
      }
    };
  }
};
