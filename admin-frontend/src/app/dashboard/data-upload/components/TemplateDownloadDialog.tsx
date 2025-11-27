'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Download, FileSpreadsheet, Info, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import axiosInstance from '@/lib/api/axios';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { usePageTranslation } from '@/lib/i18n/hooks';

interface TemplateInfo {
  table: string;
  name: string;
  icon: string;
  description: string;
  columns: string[];
  required_columns: string[];
  dependencies: string[];
  priority: number;
}

interface TemplateDownloadDialogProps {
  trigger: React.ReactNode;
}

const TemplateDownloadDialog: React.FC<TemplateDownloadDialogProps> = ({ trigger }) => {
  const { tp } = usePageTranslation('data-upload');
  const [open, setOpen] = useState(false);
  const [templates, setTemplates] = useState<TemplateInfo[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 获取可用模板列表
  const fetchTemplates = async () => {
    if (!open) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await axiosInstance.get(`${API_ENDPOINTS.SYSTEM}/table-templates`);
      const templatesData = response.data.templates || [];
      
      // 按优先级排序
      const sortedTemplates = templatesData.sort((a: TemplateInfo, b: TemplateInfo) => 
        a.priority - b.priority
      );
      
      setTemplates(sortedTemplates);
    } catch (error) {
      console.error('获取模板列表失败:', error);
      setError(tp('template_download.loading_error'));
      toast.error(tp('template_download.loading_error'));
    } finally {
      setLoading(false);
    }
  };

  // 下载模板
  const handleDownload = async () => {
    if (!selectedTemplate) {
      toast.error(tp('template_download.select_template_error'));
      return;
    }

    setDownloading(true);
    
    try {
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.SYSTEM}/download-template/${selectedTemplate}`,
        {
          responseType: 'blob',
          headers: {
            'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          },
        }
      );

      // 从响应头获取文件名，如果没有则使用默认名
      const contentDisposition = response.headers['content-disposition'];
      let filename = `${selectedTemplate}_template.xlsx`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename\*?=['"]*(?:UTF-\d+['"]*)?([^;\r\n"']*)['"]*;?/);
        if (filenameMatch && filenameMatch[1]) {
          filename = decodeURIComponent(filenameMatch[1]);
        }
      }

      // 创建下载链接
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success(tp('template_download.download_success', { name: getTemplateName(selectedTemplate) }));
      setOpen(false);
    } catch (error) {
      console.error('下载模板失败:', error);
      toast.error(tp('template_download.download_error'));
    } finally {
      setDownloading(false);
    }
  };

  // 获取模板显示名称
  const getTemplateName = (tableKey: string): string => {
    const template = templates.find(t => t.table === tableKey);
    return template ? template.name : tableKey;
  };

  // 获取选中的模板信息
  const getSelectedTemplateInfo = (): TemplateInfo | null => {
    return templates.find(t => t.table === selectedTemplate) || null;
  };

  useEffect(() => {
    if (open) {
      fetchTemplates();
      setSelectedTemplate(''); // 重置选择
    }
  }, [open]);

  const selectedTemplateInfo = getSelectedTemplateInfo();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            {tp('template_download.dialog_title')}
          </DialogTitle>
          <DialogDescription>
            {tp('template_download.dialog_description')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* 错误提示 */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* 加载状态 */}
          {loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">{tp('template_download.loading')}</span>
            </div>
          )}

          {/* 模板选择 */}
          {!loading && templates.length > 0 && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {tp('template_download.select_template')} <span className="text-red-500">{tp('template_download.required')}</span>
                </label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger>
                    <SelectValue placeholder={tp('template_download.placeholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((template) => (
                      <SelectItem key={template.table} value={template.table}>
                        <div className="flex items-center gap-3 py-1">
                          <span className="text-lg">{template.icon}</span>
                          <div className="flex flex-col">
                            <span className="font-medium">{template.name}</span>
                            <span className="text-xs text-gray-500">
                              {template.description}
                            </span>
                          </div>
                          <div className="ml-auto flex gap-1">
                            <Badge variant="outline" className="text-xs">
                              {tp('template_download.field_count', { count: template.columns.length })}
                            </Badge>
                            {template.dependencies.length > 0 && (
                              <Badge variant="secondary" className="text-xs">
                                {tp('template_download.has_dependencies')}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 选中模板的详细信息 */}
              {selectedTemplateInfo && (
                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{selectedTemplateInfo.icon}</span>
                    <div className="flex-1">
                      <h4 className="font-medium text-lg">{selectedTemplateInfo.name}</h4>
                      <p className="text-sm text-gray-600">{selectedTemplateInfo.description}</p>
                    </div>
                  </div>

                  {/* 字段信息 */}
                  <div>
                    <h5 className="font-medium text-sm mb-2">{tp('template_download.includes_fields', { count: selectedTemplateInfo.columns.length })}:</h5>
                    <div className="flex flex-wrap gap-1">
                      {selectedTemplateInfo.columns.map((column) => (
                        <Badge 
                          key={column} 
                          variant={selectedTemplateInfo.required_columns.includes(column) ? "default" : "outline"}
                          className="text-xs"
                        >
                          {column}
                          {selectedTemplateInfo.required_columns.includes(column) && (
                            <span className="ml-1 text-red-500">*</span>
                          )}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {tp('template_download.required_fields_note')}
                    </p>
                  </div>

                  {/* 依赖关系 */}
                  {selectedTemplateInfo.dependencies.length > 0 && (
                    <div>
                      <h5 className="font-medium text-sm mb-2 flex items-center gap-1">
                        <Info className="h-4 w-4" />
                        {tp('template_download.dependencies_title')}
                      </h5>
                      <Alert>
                        <AlertDescription>
                          {tp('template_download.dependencies_description', { tables: selectedTemplateInfo.dependencies.join(', ') })}
                          <br />
                          {tp('template_download.dependencies_note')}
                        </AlertDescription>
                      </Alert>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 空状态 */}
          {!loading && templates.length === 0 && !error && (
            <div className="text-center py-8">
              <FileSpreadsheet className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500">{tp('template_download.no_templates')}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {tp('actions.cancel')}
          </Button>
          <Button 
            onClick={handleDownload} 
            disabled={!selectedTemplate || downloading}
            className="min-w-[100px]"
          >
            {downloading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {tp('template_download.downloading')}
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                {tp('actions.download')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TemplateDownloadDialog;