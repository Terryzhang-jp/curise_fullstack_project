'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { emailTemplatesApi } from '@/lib/api/email-templates';
import type { EmailTemplate } from '@/app/dashboard/settings/types/email-template';
import {
  Send,
  Save,
  Eye,
  FileText,
  Paperclip,
  X,
  Upload,
  Download,
  Mail,
  User,
  Package,
  DollarSign,
  Calendar,
  Ship
} from 'lucide-react';
import { toast } from 'sonner';

interface ProductSupplierAssignment {
  productIndex: number;
  supplierId: number;
  supplierName: string;
  productCode: string;
  productName: string;
  productNameJp?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currency: string;
  deliveryDate?: string;
  shipCode?: string;
  voyageNumber?: string;
  poNumber?: string;
}

interface SupplierEmailInfo {
  supplierId: number;
  supplierName: string;
  email: string;
  products: ProductSupplierAssignment[];
  totalValue: number;
  emailContent: string;
  sent: boolean;
}

interface EmailDraft {
  subject: string;
  content: string;
  attachments: File[];
}



export type SendStatus = 'pending' | 'sending' | 'sent' | 'failed';

interface EmailEditorPanelProps {
  supplier: SupplierEmailInfo | null;
  emailDraft: EmailDraft | null;
  sendStatus: SendStatus;
  onDraftChange: (draft: EmailDraft) => void;
  onSendEmail: () => void;
  onSaveDraft: () => void;
  onPreviewExcel: () => void;
  onDownloadExcel: () => void;
  isEmailSendLocked: boolean;
}

export function EmailEditorPanel({
  supplier,
  emailDraft,
  sendStatus,
  onDraftChange,
  onSendEmail,
  onSaveDraft,
  onPreviewExcel,
  onDownloadExcel,
  isEmailSendLocked
}: EmailEditorPanelProps) {
  const [localDraft, setLocalDraft] = useState<EmailDraft>({
    subject: '',
    content: '',
    attachments: []
  });

  // 邮件模板状态
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);

  // 加载邮件模板
  const loadEmailTemplates = async () => {
    try {
      setIsLoadingTemplates(true);
      const templates = await emailTemplatesApi.getTemplates();
      setEmailTemplates(templates);
    } catch (error) {
      console.error('加载邮件模板失败:', error);
      // 静默失败，不影响用户体验
    } finally {
      setIsLoadingTemplates(false);
    }
  };

  // 组件加载时获取邮件模板
  useEffect(() => {
    loadEmailTemplates();
  }, []);

  // 当供应商或草稿变化时更新本地状态
  useEffect(() => {
    if (emailDraft) {
      setLocalDraft(emailDraft);
    } else if (supplier) {
      // 生成默认邮件内容
      const defaultSubject = `询价单 - ${supplier.supplierName}`;
      const defaultContent = supplier.emailContent;

      setLocalDraft({
        subject: defaultSubject,
        content: defaultContent,
        attachments: []
      });
    }
  }, [supplier?.supplierId, emailDraft]); // 只依赖supplier的ID，避免supplier对象变化导致的重复渲染

  // 应用邮件模板
  const applyTemplate = (templateId: string) => {
    if (!supplier) return;

    const template = emailTemplates.find(t => t.id.toString() === templateId);
    if (!template) return;

    // 生成产品清单
    const productList = supplier.products
      .map(p => `• ${p.productName} (${p.productCode}): ${p.quantity}个 - 单价待询`)
      .join('\n');

    const deliveryDate = new Date().toLocaleDateString('zh-CN');
    const deliveryPort = '指定港口'; // 可以从订单信息中获取
    const contactPerson = '采购部'; // 可以从用户信息中获取
    const contactEmail = 'procurement@company.com'; // 可以从配置中获取

    // 替换模板变量
    let subject = template.subject
      .replace(/\{\{supplier_name\}\}/g, supplier.supplierName)
      .replace(/\{\{delivery_date\}\}/g, deliveryDate)
      .replace(/\{\{current_date\}\}/g, deliveryDate);

    let content = template.content
      .replace(/\{\{supplier_name\}\}/g, supplier.supplierName)
      .replace(/\{\{product_list\}\}/g, productList)
      .replace(/\{\{delivery_date\}\}/g, deliveryDate)
      .replace(/\{\{delivery_port\}\}/g, deliveryPort)
      .replace(/\{\{contact_person\}\}/g, contactPerson)
      .replace(/\{\{contact_email\}\}/g, contactEmail)
      .replace(/\{\{current_date\}\}/g, deliveryDate)
      .replace(/\{\{estimated_amount\}\}/g, `¥${supplier.totalValue.toLocaleString()}`)
      .replace(/\{\{additional_notes\}\}/g, '请确保产品新鲜度和质量');

    const newDraft = {
      ...localDraft,
      subject,
      content
    };

    setLocalDraft(newDraft);
    onDraftChange(newDraft);
  };

  // 手动保存草稿，避免无限循环
  const saveDraft = () => {
    if (supplier) {
      onDraftChange(localDraft);
    }
  };

  const formatCurrency = (amount: number, currency: string = 'JPY') => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const handleSubjectChange = (value: string) => {
    const newDraft = { ...localDraft, subject: value };
    setLocalDraft(newDraft);
    // 立即保存到父组件
    if (supplier) {
      onDraftChange(newDraft);
    }
  };

  const handleContentChange = (value: string) => {
    const newDraft = { ...localDraft, content: value };
    setLocalDraft(newDraft);
    // 立即保存到父组件
    if (supplier) {
      onDraftChange(newDraft);
    }
  };

  const handleAttachmentUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const newDraft = {
      ...localDraft,
      attachments: [...localDraft.attachments, ...files]
    };
    setLocalDraft(newDraft);
    // 立即保存到父组件
    if (supplier) {
      onDraftChange(newDraft);
    }
    toast.success(`已添加 ${files.length} 个附件`);
  };

  const handleRemoveAttachment = (index: number) => {
    const newDraft = {
      ...localDraft,
      attachments: localDraft.attachments.filter((_, i) => i !== index)
    };
    setLocalDraft(newDraft);
    // 立即保存到父组件
    if (supplier) {
      onDraftChange(newDraft);
    }
  };

  const getStatusColor = () => {
    switch (sendStatus) {
      case 'sent':
        return 'text-green-600 bg-green-50';
      case 'sending':
        return 'text-blue-600 bg-blue-50';
      case 'failed':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusText = () => {
    switch (sendStatus) {
      case 'sent':
        return '已发送';
      case 'sending':
        return '发送中...';
      case 'failed':
        return '发送失败';
      default:
        return '待发送';
    }
  };

  if (!supplier) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-500">
          <Mail className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium mb-2">选择供应商</h3>
          <p className="text-sm">请从左侧列表选择一个供应商开始编辑邮件</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white overflow-hidden">
      {/* 邮件头部信息 */}
      <div className="p-4 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Mail className="w-5 h-5" />
            撰写邮件
          </h2>
          <Badge className={getStatusColor()}>
            {getStatusText()}
          </Badge>
        </div>

        {/* 供应商信息卡片 */}
        <Card className="mb-4">
          <CardContent className="p-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-gray-500" />
                <span className="font-medium">{supplier.supplierName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-gray-500" />
                <span>{supplier.products.length} 个产品</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-gray-500" />
                <span>{formatCurrency(supplier.totalValue, supplier.products[0]?.currency)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span>{supplier.products[0]?.deliveryDate || '待确认'}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gmail风格的邮件编辑区域 */}
      <div className="flex-1 flex flex-col p-4 overflow-hidden">
        <div className="flex flex-col space-y-4 h-full">
          {/* 收件人字段 */}
          <div className="space-y-2 flex-shrink-0">
            <label className="text-sm font-medium text-gray-700">收件人</label>
            <Input
              value={supplier.email}
              readOnly
              className="bg-gray-50 cursor-not-allowed"
              icon={<Mail className="w-4 h-4" />}
            />
          </div>

          {/* 邮件模板选择 */}
          <div className="space-y-2 flex-shrink-0">
            <label className="text-sm font-medium text-gray-700">邮件模板</label>
            <Select onValueChange={applyTemplate} disabled={isLoadingTemplates || emailTemplates.length === 0}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={
                  isLoadingTemplates
                    ? "加载模板中..."
                    : emailTemplates.length === 0
                      ? "暂无可用模板"
                      : "选择邮件模板（可选）"
                } />
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 shadow-lg">
                {emailTemplates.map((template) => (
                  <SelectItem
                    key={template.id}
                    value={template.id.toString()}
                    className="hover:bg-gray-50"
                  >
                    📧 {template.name}
                  </SelectItem>
                ))}
                {emailTemplates.length === 0 && !isLoadingTemplates && (
                  <SelectItem value="no-templates" disabled className="text-gray-400">
                    请先在系统设置中创建邮件模板
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              {emailTemplates.length > 0
                ? "选择模板将自动填充主题和正文内容"
                : "请在系统设置 > 邮件模板中创建模板"
              }
            </p>
          </div>

          {/* 主题字段 */}
          <div className="space-y-2 flex-shrink-0">
            <label className="text-sm font-medium text-gray-700">主题</label>
            <Input
              value={localDraft.subject}
              onChange={(e) => handleSubjectChange(e.target.value)}
              placeholder="请输入邮件主题"
              disabled={sendStatus === 'sent'}
            />
          </div>

          {/* 邮件正文 - 使用flex-1占据剩余空间 */}
          <div className="space-y-2 flex-1 flex flex-col min-h-0">
            <label className="text-sm font-medium text-gray-700 flex-shrink-0">邮件正文</label>
            <Textarea
              value={localDraft.content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="请输入邮件内容..."
              className="flex-1 resize-none min-h-[300px] max-h-none"
              disabled={sendStatus === 'sent'}
            />
          </div>

          {/* 附件区域 - 固定高度，可滚动 */}
          <div className="space-y-2 flex-shrink-0 max-h-48 overflow-y-auto">
            <label className="text-sm font-medium text-gray-700">附件</label>
            
            {/* 系统自动附件 */}
            <div className="bg-blue-50 p-3 rounded-lg">
              <h4 className="text-sm font-medium text-blue-800 mb-2">系统自动附件</h4>
              <div className="space-y-1 text-sm text-blue-700">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">询价单_{supplier.supplierName}_{new Date().toISOString().slice(0, 10).replace(/-/g, '')}.xlsx</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">BOXラベル&Palletラベル(A4横).xlsx</span>
                </div>
              </div>
            </div>

            {/* 自定义附件上传 */}
            {sendStatus !== 'sent' && (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <input
                  type="file"
                  multiple
                  onChange={handleAttachmentUpload}
                  className="hidden"
                  id="attachment-upload"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png"
                />
                <label
                  htmlFor="attachment-upload"
                  className="flex flex-col items-center justify-center cursor-pointer"
                >
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">点击上传附件</span>
                  <span className="text-xs text-gray-500">支持 PDF, Word, Excel, 图片等格式</span>
                </label>
              </div>
            )}

            {/* 已上传的自定义附件 */}
            {localDraft.attachments.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-700">自定义附件</h4>
                {localDraft.attachments.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <Paperclip className="w-4 h-4 text-gray-500 flex-shrink-0" />
                      <span className="text-sm truncate">{file.name}</span>
                      <span className="text-xs text-gray-500 flex-shrink-0">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    {sendStatus !== 'sent' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveAttachment(index)}
                        className="flex-shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 底部操作按钮 */}
      <div className="p-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onPreviewExcel}
            >
              <Eye className="w-4 h-4 mr-2" />
              预览Excel
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDownloadExcel()}
            >
              <Download className="w-4 h-4 mr-2" />
              下载Excel
            </Button>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                saveDraft();
                onSaveDraft();
              }}
              disabled={sendStatus === 'sent'}
            >
              <Save className="w-4 h-4 mr-2" />
              保存草稿
            </Button>
            <Button
              onClick={onSendEmail}
              disabled={sendStatus === 'sent' || sendStatus === 'sending' || isEmailSendLocked}
              className={isEmailSendLocked ? 'opacity-50' : ''}
            >
              {sendStatus === 'sending' ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  发送中...
                </>
              ) : sendStatus === 'sent' ? (
                <>
                  <Eye className="w-4 h-4 mr-2" />
                  已发送
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  发送邮件
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
