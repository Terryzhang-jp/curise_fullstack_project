'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DataTableService, type TableInfo, type SystemTableStatus } from '@/lib/api/data-table';
import { Loader2, Database, CheckCircle, XCircle, AlertCircle, Eye, RefreshCw, Upload, FileText, Trash2, Download } from 'lucide-react';
import TemplateDownloadDialog from './components/TemplateDownloadDialog';
import { usePageTranslation } from '@/lib/i18n/hooks';

// 表选择器组件
interface TableSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
  tables: SystemTableStatus[];
  loading: boolean;
}

const TableSelector: React.FC<TableSelectorProps> = ({ value, onValueChange, tables, loading }) => {
  const { tp } = usePageTranslation('data-upload');

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">
        {tp('table_selector.label')} <span className="text-red-500">{tp('table_selector.required')}</span>
      </label>
      <Select value={value} onValueChange={onValueChange} disabled={loading}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={tp('table_selector.placeholder')} />
        </SelectTrigger>
        <SelectContent>
          {tables.map((table) => (
            <SelectItem key={table.table} value={table.table}>
              <div className="flex items-center gap-2">
                <span className="text-lg">{table.icon}</span>
                <div className="flex flex-col">
                  <span className="font-medium">{table.name}</span>
                  <span className="text-xs text-gray-500">{table.description}</span>
                </div>
                <Badge
                  variant={table.status === 'has_data' ? 'default' :
                          table.status === 'empty' ? 'secondary' : 'destructive'}
                  className="ml-auto"
                >
                  {table.count} {tp('table_selector.count_suffix')}
                </Badge>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

// 连接状态组件
interface ConnectionStatusProps {
  isConnected: boolean;
  tableName?: string;
  loading: boolean;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({ isConnected, tableName, loading }) => {
  const { tp } = usePageTranslation('data-upload');

  return (
    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
      <Database className="h-4 w-4" />
      <span className="text-sm font-medium">{tp('connection_status.title')}</span>
      {loading ? (
        <div className="flex items-center gap-1">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm text-gray-600">{tp('connection_status.connecting')}</span>
        </div>
      ) : isConnected ? (
        <div className="flex items-center gap-1">
          <CheckCircle className="h-4 w-4 text-green-500" />
          <span className="text-sm text-green-600">{tp('connection_status.connected')}</span>
          {tableName && (
            <Badge variant="outline" className="ml-1">
              {DataTableService.formatTableDisplayName(tableName)}
            </Badge>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <XCircle className="h-4 w-4 text-red-500" />
          <span className="text-sm text-red-600">{tp('connection_status.disconnected')}</span>
        </div>
      )}
    </div>
  );
};

// 表信息展示组件
interface TableInfoDisplayProps {
  tableInfo: TableInfo | null;
  previewData: any[];
  loading: boolean;
  error: string | null;
}

const TableInfoDisplay: React.FC<TableInfoDisplayProps> = ({
  tableInfo,
  previewData,
  loading,
  error
}) => {
  const { tp } = usePageTranslation('data-upload');

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>{tp('table_info.loading')}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!tableInfo) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12 text-gray-500">
          <div className="text-center">
            <Eye className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>{tp('table_info.no_selection')}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // 区分必填和可选字段
  const requiredColumns = tableInfo.column_details.filter(col => !col.nullable || col.primary_key);
  const optionalColumns = tableInfo.column_details.filter(col => col.nullable && !col.primary_key);

  return (
    <div className="space-y-6">
      {/* 基本统计 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-2xl">{tableInfo.icon}</span>
            {tableInfo.display_name}
            <Badge variant={tableInfo.status === 'active' ? 'default' : 
                          tableInfo.status === 'empty' ? 'secondary' : 'destructive'}>
              {tableInfo.status}
            </Badge>
          </CardTitle>
          <CardDescription>{tableInfo.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{tableInfo.row_count}</div>
              <div className="text-sm text-blue-600">{tp('table_info.statistics.total_records')}</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{tableInfo.column_count}</div>
              <div className="text-sm text-green-600">{tp('table_info.statistics.field_count')}</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{requiredColumns.length}</div>
              <div className="text-sm text-orange-600">{tp('table_info.statistics.required_fields')}</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{tableInfo.foreign_keys.length}</div>
              <div className="text-sm text-purple-600">{tp('table_info.statistics.related_tables')}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 字段结构 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>📋</span>
            {tp('table_info.structure_title')}
          </CardTitle>
          <CardDescription>
            {tp('table_info.structure_description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* 必填字段 */}
            {requiredColumns.length > 0 && (
              <div>
                <h4 className="font-medium text-red-600 mb-2 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {tp('table_info.required_fields_title')} ({requiredColumns.length})
                </h4>
                <div className="grid gap-2">
                  {requiredColumns.map((column) => (
                    <div key={column.name} className="flex items-center justify-between p-2 bg-red-50 rounded border-l-2 border-red-200">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium">{column.name}</span>
                        {column.primary_key && <Badge variant="outline" className="text-xs">{tp('table_info.primary_key')}</Badge>}
                        {column.foreign_key && <Badge variant="outline" className="text-xs">{tp('table_info.foreign_key')}</Badge>}
                      </div>
                      <div className="text-sm text-gray-600">
                        {column.type}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 可选字段 */}
            {optionalColumns.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-600 mb-2">
                  {tp('table_info.optional_fields_title')} ({optionalColumns.length})
                </h4>
                <div className="grid gap-2">
                  {optionalColumns.map((column) => (
                    <div key={column.name} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{column.name}</span>
                        {column.foreign_key && <Badge variant="outline" className="text-xs">{tp('table_info.foreign_key')}</Badge>}
                      </div>
                      <div className="text-sm text-gray-600">
                        {column.type}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 数据预览 */}
      {previewData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>🔍</span>
              {tp('table_info.preview_title')} ({tp('table_info.preview_subtitle', { count: previewData.length })})
            </CardTitle>
            <CardDescription>
              {tp('table_info.preview_description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-200 text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    {tableInfo.columns.map((columnName) => (
                      <th key={columnName} className="border border-gray-200 px-3 py-2 text-left font-medium">
                        {columnName}
                        {requiredColumns.some(col => col.name === columnName) && (
                          <span className="text-red-500 ml-1">{tp('table_info.required_indicator')}</span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewData.map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      {tableInfo.columns.map((columnName) => (
                        <td key={columnName} className="border border-gray-200 px-3 py-2">
                          {row[columnName] !== null && row[columnName] !== undefined
                            ? String(row[columnName])
                            : <span className="text-gray-400">{tp('table_info.null_value')}</span>
                          }
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 外键关系 */}
      {tableInfo.foreign_keys.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span>🔗</span>
              {tp('table_info.foreign_relations_title')}
            </CardTitle>
            <CardDescription>
              {tp('table_info.foreign_relations_description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {tableInfo.foreign_keys.map((fk, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{fk.column}</Badge>
                    <span className="text-sm text-gray-600">→</span>
                    <Badge variant="outline">{fk.referenced_table}.{fk.referenced_column}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Excel文件上传组件
interface ExcelFileUploadProps {
  selectedTable: string;
  onFileUploaded: (file: File) => void;
  onNextStep: () => void;
  uploadedFile: File | null;
}

const ExcelFileUpload: React.FC<ExcelFileUploadProps> = ({
  selectedTable,
  onFileUploaded,
  onNextStep,
  uploadedFile
}) => {
  const { tp } = usePageTranslation('data-upload');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    const file = files[0];

    if (file && isExcelFile(file)) {
      onFileUploaded(file);
    } else {
      alert(tp('file_upload.invalid_file_format'));
    }
  }, [onFileUploaded]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && isExcelFile(file)) {
      onFileUploaded(file);
    } else {
      alert(tp('file_upload.invalid_file_format'));
    }
    // 重置input value以允许重复选择相同文件
    e.target.value = '';
  }, [onFileUploaded]);

  const isExcelFile = (file: File): boolean => {
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'text/csv' // .csv
    ];
    return validTypes.includes(file.type) || 
           file.name.endsWith('.xlsx') || 
           file.name.endsWith('.xls') || 
           file.name.endsWith('.csv');
  };

  const handleRemoveFile = useCallback(() => {
    onFileUploaded(null as any);
  }, [onFileUploaded]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (!selectedTable) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12 text-gray-500">
          <div className="text-center">
            <Upload className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>{tp('file_upload.no_table_selected')}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          {tp('file_upload.title')}
        </CardTitle>
        <CardDescription>
          {tp('file_upload.description', { table: DataTableService.formatTableDisplayName(selectedTable) })}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!uploadedFile ? (
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragOver 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <div className="space-y-2">
              <p className="text-lg font-medium text-gray-700">
                {tp('file_upload.drag_drop_text')}
              </p>
              <p className="text-sm text-gray-500">
                {tp('file_upload.supported_formats')}
              </p>
              <div className="mt-4">
                <input
                  type="file"
                  id="file-upload"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button 
                  variant="outline" 
                  onClick={() => document.getElementById('file-upload')?.click()}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {tp('actions.uploading')}
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      {tp('actions.upload_file')}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* 已上传文件信息 */}
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded">
                  <FileText className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-green-800">{uploadedFile.name}</p>
                  <p className="text-sm text-green-600">
                    {tp('file_upload.file_size_label', { size: formatFileSize(uploadedFile.size) })} • {tp('file_upload.file_uploaded_success')}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRemoveFile}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            {/* 下一步按钮 */}
            <div className="flex justify-end">
              <Button onClick={onNextStep} className="min-w-32">
                {tp('actions.next_step')}
                <CheckCircle className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// 主页面组件
export default function DataUploadPage() {
  const { tp } = usePageTranslation('data-upload');
  const router = useRouter();
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [tableInfo, setTableInfo] = useState<TableInfo | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [availableTables, setAvailableTables] = useState<SystemTableStatus[]>([]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  
  const [loading, setLoading] = useState(false);
  const [tablesLoading, setTablesLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 获取可用表列表
  const fetchAvailableTables = useCallback(async () => {
    try {
      setTablesLoading(true);
      const response = await DataTableService.getSystemStatus();
      const sortedTables = response.tables
        .filter(table => table.status !== 'error')
        .sort((a, b) => a.priority - b.priority);
      setAvailableTables(sortedTables);
    } catch (err) {
      console.error('Failed to fetch available tables:', err);
      setError(tp('messages.loading_tables'));
    } finally {
      setTablesLoading(false);
    }
  }, []);

  // 获取表详细信息
  const fetchTableInfo = useCallback(async (tableName: string) => {
    if (!tableName) return;
    
    try {
      setLoading(true);
      setError(null);
      
      console.log(`🔍 正在获取表 ${tableName} 的信息...`);
      
      const result = await DataTableService.getCompleteTableInfo(tableName);
      
      setTableInfo(result.info);
      setPreviewData(result.preview_data);
      
      console.log(`✅ 成功获取表 ${tableName} 信息:`, {
        行数: result.info.row_count,
        列数: result.info.column_count,
        预览数据: result.preview_data.length
      });
      
    } catch (err: any) {
      console.error(`❌ 获取表 ${tableName} 信息失败:`, err);
      setError(err?.message || tp('messages.table_info_error', { table: tableName }));
      setTableInfo(null);
      setPreviewData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // 处理表选择变化
  const handleTableChange = useCallback((tableName: string) => {
    setSelectedTable(tableName);
    setUploadedFile(null); // 清除已上传的文件
    if (tableName) {
      fetchTableInfo(tableName);
    } else {
      setTableInfo(null);
      setPreviewData([]);
      setError(null);
    }
  }, [fetchTableInfo]);

  // 处理文件上传
  const handleFileUpload = useCallback((file: File) => {
    setUploadedFile(file);
    console.log('文件已上传:', file.name, '大小:', file.size);
  }, []);

  // 处理下一步按钮
  const handleNextStep = useCallback(() => {
    if (!uploadedFile || !selectedTable) {
      alert(tp('messages.file_validation_error'));
      return;
    }
    
    console.log('准备进行数据验证:', {
      table: selectedTable,
      file: uploadedFile.name,
      size: uploadedFile.size
    });
    
    // 将文件数据存储到sessionStorage，以便验证页面使用
    // 实际项目中可以使用更好的状态管理方案
    if (uploadedFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const fileData = e.target?.result as ArrayBuffer;
        // 将ArrayBuffer转换为可存储的格式
        const uint8Array = new Uint8Array(fileData);
        const dataString = JSON.stringify(Array.from(uint8Array));
        
        sessionStorage.setItem('uploadedFileData', dataString);
        sessionStorage.setItem('uploadedFileName', uploadedFile.name);
        sessionStorage.setItem('selectedTable', selectedTable);
        
        // 跳转到验证页面
        const params = new URLSearchParams({
          table: selectedTable,
          fileName: uploadedFile.name
        });
        router.push(`/dashboard/data-upload/validation?${params.toString()}`);
      };
      reader.readAsArrayBuffer(uploadedFile);
    }
  }, [uploadedFile, selectedTable, router]);

  // 刷新功能
  const handleRefresh = useCallback(() => {
    fetchAvailableTables();
    if (selectedTable) {
      fetchTableInfo(selectedTable);
    }
  }, [fetchAvailableTables, fetchTableInfo, selectedTable]);

  // 初始化
  useEffect(() => {
    fetchAvailableTables();
  }, [fetchAvailableTables]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{tp('page_header.title')}</h1>
          <p className="text-gray-600 mt-1">{tp('page_header.description')}</p>
        </div>
        <div className="flex gap-2">
          <TemplateDownloadDialog
            trigger={
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                {tp('actions.download_template')}
              </Button>
            }
          />
          <Button variant="outline" onClick={handleRefresh} disabled={tablesLoading || loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${(tablesLoading || loading) ? 'animate-spin' : ''}`} />
            {tp('actions.refresh')}
          </Button>
        </div>
      </div>

      {/* 表选择器 */}
      <Card>
        <CardHeader>
          <CardTitle>{tp('steps.step1_title')}</CardTitle>
          <CardDescription>
            {tp('steps.step1_description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <TableSelector
            value={selectedTable}
            onValueChange={handleTableChange}
            tables={availableTables}
            loading={tablesLoading}
          />
          <ConnectionStatus
            isConnected={!!tableInfo}
            tableName={selectedTable}
            loading={loading}
          />
        </CardContent>
      </Card>

      {/* 表信息展示 */}
      <div>
        <h2 className="text-xl font-semibold mb-4">{tp('steps.step2_title')}</h2>
        <TableInfoDisplay
          tableInfo={tableInfo}
          previewData={previewData}
          loading={loading}
          error={error}
        />
      </div>

      {/* Excel文件上传 */}
      <div>
        <h2 className="text-xl font-semibold mb-4">{tp('steps.step3_title')}</h2>
        <ExcelFileUpload
          selectedTable={selectedTable}
          onFileUploaded={handleFileUpload}
          onNextStep={handleNextStep}
          uploadedFile={uploadedFile}
        />
      </div>
    </div>
  );
}