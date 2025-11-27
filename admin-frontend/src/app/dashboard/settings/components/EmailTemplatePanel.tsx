"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Copy,
  FileText,
  Save,
  X,
  AlertCircle,
  CheckCircle,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import type { 
  EmailTemplate, 
  EmailTemplateCreate, 
  EmailTemplateUpdate,
  TemplateType,
  TemplateVariable
} from '../types/email-template';
import { 
  DEFAULT_TEMPLATES, 
  TEMPLATE_VARIABLES 
} from '../types/email-template';
import { emailTemplatesApi, emailTemplateUtils } from '@/lib/api/email-templates';
import { usePageTranslation } from '@/lib/i18n/hooks';
import EnhancedTemplateEditor from './EnhancedTemplateEditor';
import TemplateGuide from './TemplateGuide';

interface EmailTemplatePanelProps {
  refreshTrigger?: number;
}

export default function EmailTemplatePanel({ refreshTrigger }: EmailTemplatePanelProps) {
  const { tp } = usePageTranslation('settings');
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [useEnhancedEditor, setUseEnhancedEditor] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [previewContent, setPreviewContent] = useState<{ subject: string; content: string } | null>(null);
  
  // 表单状态
  const [formData, setFormData] = useState<EmailTemplateCreate>({
    name: '',
    subject: '',
    content: ''
  });
  const [selectedTemplateType, setSelectedTemplateType] = useState<TemplateType>('custom');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 加载模板列表
  const loadTemplates = async () => {
    try {
      setIsLoading(true);
      const data = await emailTemplatesApi.getTemplates();
      setTemplates(data);
    } catch (error: any) {
      console.error('加载邮件模板失败:', error);
      toast.error(tp('email_template_panel.load_templates_failed'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, [refreshTrigger]);

  // 重置表单
  const resetForm = () => {
    setFormData({ name: '', subject: '', content: '' });
    setSelectedTemplateType('custom');
  };

  // 使用预定义模板
  const useDefaultTemplate = (templateType: TemplateType) => {
    const defaultTemplate = DEFAULT_TEMPLATES[templateType];
    if (defaultTemplate) {
      setFormData({
        name: defaultTemplate.name || '',
        subject: defaultTemplate.subject || '',
        content: defaultTemplate.content || ''
      });
    }
  };

  // 创建模板
  const handleCreate = async (templateData?: EmailTemplateCreate) => {
    const dataToValidate = templateData || formData;
    const validation = emailTemplateUtils.validateTemplate(dataToValidate);
    if (!validation.valid) {
      toast.error(validation.errors[0]);
      return;
    }

    setIsSubmitting(true);
    try {
      await emailTemplatesApi.createTemplate(dataToValidate);
      toast.success(tp('email_template_panel.template_created'));
      setShowCreateDialog(false);
      resetForm();
      loadTemplates();
    } catch (error: any) {
      console.error('创建模板失败:', error);
      toast.error(tp('email_template_panel.create_template_failed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // 更新模板
  const handleUpdate = async (templateData?: EmailTemplateUpdate) => {
    if (!selectedTemplate) return;

    const dataToValidate = templateData || formData;
    const validation = emailTemplateUtils.validateTemplate(dataToValidate);
    if (!validation.valid) {
      toast.error(validation.errors[0]);
      return;
    }

    setIsSubmitting(true);
    try {
      await emailTemplatesApi.updateTemplate(selectedTemplate.id, dataToValidate);
      toast.success(tp('email_template_panel.template_updated'));
      setShowEditDialog(false);
      resetForm();
      setSelectedTemplate(null);
      loadTemplates();
    } catch (error: any) {
      console.error('更新模板失败:', error);
      toast.error(tp('email_template_panel.update_template_failed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // 删除模板
  const handleDelete = async () => {
    if (!selectedTemplate) return;

    setIsSubmitting(true);
    try {
      await emailTemplatesApi.deleteTemplate(selectedTemplate.id);
      toast.success(tp('email_template_panel.template_deleted'));
      setShowDeleteDialog(false);
      setSelectedTemplate(null);
      loadTemplates();
    } catch (error: any) {
      console.error('删除模板失败:', error);
      toast.error(tp('email_template_panel.delete_template_failed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // 预览模板
  const handlePreview = (template: EmailTemplate) => {
    const defaultVars = emailTemplateUtils.generateDefaultVariables();
    const previewSubject = emailTemplateUtils.replaceVariables(template.subject, defaultVars);
    const previewContent = emailTemplateUtils.replaceVariables(template.content, defaultVars);
    
    setPreviewContent({
      subject: previewSubject,
      content: previewContent
    });
    setShowPreviewDialog(true);
  };

  // 复制模板
  const handleCopy = (template: EmailTemplate) => {
    setFormData({
      name: `${template.name}${tp('email_template_panel.copy_suffix')}`,
      subject: template.subject,
      content: template.content
    });
    setShowCreateDialog(true);
  };

  // 编辑模板
  const handleEdit = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setFormData({
      name: template.name,
      subject: template.subject,
      content: template.content
    });
    setShowEditDialog(true);
  };

  // 获取模板中的变量
  const getTemplateVariables = (content: string): string[] => {
    return emailTemplateUtils.extractVariables(content);
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {tp('email_template_panel.title')}
          </CardTitle>
          <CardDescription>
            {tp('email_template_panel.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Button onClick={() => setShowCreateDialog(true)} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              {tp('email_template_panel.create_template')}
            </Button>
            <TemplateGuide
              onTemplateSelect={(templateType, content) => {
                setFormData(prev => ({ ...prev, content }));
                setSelectedTemplateType(templateType);
                setShowCreateDialog(true);
              }}
            />
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-sm text-gray-600">{tp('email_template_panel.editor_mode')}</span>
              <Button
                variant={useEnhancedEditor ? "default" : "outline"}
                size="sm"
                onClick={() => setUseEnhancedEditor(!useEnhancedEditor)}
              >
                {useEnhancedEditor ? tp('email_template_panel.enhanced_editor') : tp('email_template_panel.classic_editor')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 模板列表 */}
      <Card>
        <CardHeader>
          <CardTitle>{tp('email_template_panel.template_list_title')}</CardTitle>
          <CardDescription>
            {tp('email_template_panel.template_list_description')} ({templates.length})
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              {tp('email_template_panel.loading_templates')}
            </div>
          ) : templates.length === 0 ? (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                {tp('email_template_panel.create_first_template')}
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              {templates.map((template) => {
                const variables = getTemplateVariables(template.content);
                
                return (
                  <Card key={template.id} className="border-l-4 border-l-blue-500">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{template.name}</CardTitle>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePreview(template)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            {tp('email_template_panel.preview')}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCopy(template)}
                          >
                            <Copy className="h-4 w-4 mr-1" />
                            {tp('email_template_panel.copy')}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(template)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            {tp('email_template_panel.edit_template')}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedTemplate(template);
                              setShowDeleteDialog(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            {tp('email_template_panel.delete_template')}
                          </Button>
                        </div>
                      </div>
                      <CardDescription>
                        {tp('email_template_panel.subject_label')}{template.subject}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-gray-600 line-clamp-3">
                            {template.content}
                          </p>
                        </div>
                        
                        {variables.length > 0 && (
                          <div>
                            <p className="text-sm font-medium mb-2">{tp('email_template_panel.variables_used')}</p>
                            <div className="flex flex-wrap gap-1">
                              {variables.map((variable) => (
                                <Badge key={variable} variant="secondary" className="text-xs">
                                  {`{{${variable}}}`}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{tp('email_template_panel.created_at')}：{emailTemplateUtils.formatDateTime(template.created_at)}</span>
                          <span>{tp('email_template_panel.updated_at')}：{emailTemplateUtils.formatDateTime(template.updated_at)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 增强版模板编辑器 */}
      {useEnhancedEditor && (
        <>
          <EnhancedTemplateEditor
            isOpen={showCreateDialog}
            onClose={() => setShowCreateDialog(false)}
            mode="create"
            initialData={formData}
            onSave={handleCreate}
            isSubmitting={isSubmitting}
          />

          <EnhancedTemplateEditor
            isOpen={showEditDialog}
            onClose={() => setShowEditDialog(false)}
            mode="edit"
            initialData={formData}
            onSave={handleUpdate}
            isSubmitting={isSubmitting}
          />
        </>
      )}

      {/* 经典版创建模板对话框 */}
      {!useEnhancedEditor && (
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{tp('email_template_panel.create_dialog_title')}</DialogTitle>
            <DialogDescription>
              {tp('email_template_panel.create_dialog_description')}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* 模板类型选择 */}
            <div className="space-y-2">
              <Label>{tp('email_template_panel.template_type')}</Label>
              <Select 
                value={selectedTemplateType} 
                onValueChange={(value: TemplateType) => {
                  setSelectedTemplateType(value);
                  useDefaultTemplate(value);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder={tp('email_template_panel.select_template_type')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="order_notification">{tp('email_template_panel.order_notification')}</SelectItem>
                  <SelectItem value="quotation_request">{tp('email_template_panel.quotation_request')}</SelectItem>
                  <SelectItem value="supplier_notification">{tp('email_template_panel.supplier_notification')}</SelectItem>
                  <SelectItem value="test_email">{tp('email_template_panel.test_email')}</SelectItem>
                  <SelectItem value="custom">{tp('email_template_panel.custom')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 基本信息 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">{tp('email_template_panel.template_name_required_field')}</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder={tp('email_template_panel.template_name_placeholder')}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="subject">{tp('email_template_panel.template_subject_required_field')}</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder={tp('email_template_panel.template_subject_placeholder')}
                />
              </div>
            </div>

            {/* 邮件内容 */}
            <div className="space-y-2">
              <Label htmlFor="content">{tp('email_template_panel.template_content_required_field')}</Label>
              <Textarea
                id="content"
                rows={12}
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder={tp('email_template_panel.template_content_placeholder')}
                className="resize-none font-mono text-sm"
              />
            </div>

            {/* 可用变量提示 */}
            {selectedTemplateType !== 'custom' && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">{tp('email_template_panel.available_variables')}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  {TEMPLATE_VARIABLES[selectedTemplateType].map((variable) => (
                    <div key={variable.key} className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {variable.key}
                      </Badge>
                      <span className="text-gray-600">{variable.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              {tp('email_template_panel.cancel')}
            </Button>
            <Button onClick={handleCreate} disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {tp('email_template_panel.create_template_action')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      )}

      {/* 经典版编辑模板对话框 */}
      {!useEnhancedEditor && (
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{tp('email_template_panel.edit_dialog_title')}</DialogTitle>
            <DialogDescription>
              {tp('email_template_panel.edit_dialog_description')}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* 基本信息 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">{tp('email_template_panel.template_name_required_field')}</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder={tp('email_template_panel.template_name_placeholder')}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-subject">{tp('email_template_panel.template_subject_required_field')}</Label>
                <Input
                  id="edit-subject"
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder={tp('email_template_panel.template_subject_placeholder')}
                />
              </div>
            </div>

            {/* 邮件内容 */}
            <div className="space-y-2">
              <Label htmlFor="edit-content">{tp('email_template_panel.template_content_required_field')}</Label>
              <Textarea
                id="edit-content"
                rows={12}
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                placeholder={tp('email_template_panel.template_content_placeholder')}
                className="resize-none font-mono text-sm"
              />
            </div>

            {/* 当前使用的变量 */}
            {formData.content && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">{tp('email_template_panel.current_variables')}</h4>
                <div className="flex flex-wrap gap-1">
                  {getTemplateVariables(formData.content).map((variable) => (
                    <Badge key={variable} variant="secondary" className="text-xs">
                      {`{{${variable}}}`}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              {tp('email_template_panel.cancel')}
            </Button>
            <Button onClick={handleUpdate} disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {tp('email_template_panel.save_changes')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      )}

      {/* 预览模板对话框 */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{tp('email_template_panel.preview_dialog_title')}</DialogTitle>
            <DialogDescription>
              {tp('email_template_panel.preview_dialog_description')}
            </DialogDescription>
          </DialogHeader>

          {previewContent && (
            <div className="space-y-4">
              {/* 邮件主题预览 */}
              <div className="space-y-2">
                <Label>{tp('email_template_panel.email_subject_label')}</Label>
                <div className="p-3 bg-gray-50 rounded-lg border">
                  <p className="font-medium">{previewContent.subject}</p>
                </div>
              </div>

              {/* 邮件内容预览 */}
              <div className="space-y-2">
                <Label>{tp('email_template_panel.email_content_label')}</Label>
                <div className="p-4 bg-white border rounded-lg max-h-96 overflow-y-auto">
                  <div
                    className="whitespace-pre-wrap text-sm leading-relaxed"
                    style={{ fontFamily: 'Arial, sans-serif' }}
                  >
                    {previewContent.content}
                  </div>
                </div>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  {tp('email_template_panel.preview_notice')}
                </AlertDescription>
              </Alert>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setShowPreviewDialog(false)}>
              {tp('email_template_panel.close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{tp('email_template_panel.delete_dialog_title')}</DialogTitle>
            <DialogDescription>
              {tp('email_template_panel.delete_dialog_description', { name: selectedTemplate?.name || '' })}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              {tp('email_template_panel.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {tp('email_template_panel.confirm_delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 使用说明 */}
      <Card>
        <CardHeader>
          <CardTitle>{tp('email_template_panel.usage_guide_title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <span className="font-medium text-blue-600">1.</span>
              <span>{tp('email_template_panel.usage_guide_1')}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-medium text-blue-600">2.</span>
              <span>{tp('email_template_panel.usage_guide_2')}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-medium text-blue-600">3.</span>
              <span>{tp('email_template_panel.usage_guide_3')}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-medium text-blue-600">4.</span>
              <span>{tp('email_template_panel.usage_guide_4')}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-medium text-blue-600">5.</span>
              <span>{tp('email_template_panel.usage_guide_5')}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
