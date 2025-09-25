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

// 表选择器组件
interface TableSelectorProps {
  value: string;
  onValueChange: (value: string) => void;
  tables: SystemTableStatus[];
  loading: boolean;
}

const TableSelector: React.FC<TableSelectorProps> = ({ value, onValueChange, tables, loading }) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">
        选择数据表 <span className="text-red-500">*</span>
      </label>
      <Select value={value} onValueChange={onValueChange} disabled={loading}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="请选择要查看的数据表..." />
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
                  {table.count} 条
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
  return (
    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
      <Database className="h-4 w-4" />
      <span className="text-sm font-medium">数据库连接状态:</span>
      {loading ? (
        <div className="flex items-center gap-1">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm text-gray-600">连接中...</span>
        </div>
      ) : isConnected ? (
        <div className="flex items-center gap-1">
          <CheckCircle className="h-4 w-4 text-green-500" />
          <span className="text-sm text-green-600">已连接</span>
          {tableName && (
            <Badge variant="outline" className="ml-1">
              {DataTableService.formatTableDisplayName(tableName)}
            </Badge>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <XCircle className="h-4 w-4 text-red-500" />
          <span className="text-sm text-red-600">未连接</span>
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
  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>正在获取表信息...</span>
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
            <p>请先选择一个数据表</p>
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
              <div className="text-sm text-blue-600">总记录数</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{tableInfo.column_count}</div>
              <div className="text-sm text-green-600">字段数量</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{requiredColumns.length}</div>
              <div className="text-sm text-orange-600">必填字段</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{tableInfo.foreign_keys.length}</div>
              <div className="text-sm text-purple-600">关联表</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 字段结构 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span>📋</span>
            表结构信息
          </CardTitle>
          <CardDescription>
            显示所有字段的名称、类型和约束信息
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* 必填字段 */}
            {requiredColumns.length > 0 && (
              <div>
                <h4 className="font-medium text-red-600 mb-2 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  必填字段 ({requiredColumns.length})
                </h4>
                <div className="grid gap-2">
                  {requiredColumns.map((column) => (
                    <div key={column.name} className="flex items-center justify-between p-2 bg-red-50 rounded border-l-2 border-red-200">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium">{column.name}</span>
                        {column.primary_key && <Badge variant="outline" className="text-xs">主键</Badge>}
                        {column.foreign_key && <Badge variant="outline" className="text-xs">外键</Badge>}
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
                  可选字段 ({optionalColumns.length})
                </h4>
                <div className="grid gap-2">
                  {optionalColumns.map((column) => (
                    <div key={column.name} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{column.name}</span>
                        {column.foreign_key && <Badge variant="outline" className="text-xs">外键</Badge>}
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
              数据预览 (前 {previewData.length} 行)
            </CardTitle>
            <CardDescription>
              当前表中的实际数据示例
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
                          <span className="text-red-500 ml-1">*</span>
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
                            : <span className="text-gray-400">null</span>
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
              外键关系
            </CardTitle>
            <CardDescription>
              此表与其他表的关联关系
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
      alert('请上传Excel文件 (.xlsx, .xls)');
    }
  }, [onFileUploaded]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && isExcelFile(file)) {
      onFileUploaded(file);
    } else {
      alert('请上传Excel文件 (.xlsx, .xls)');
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
            <p>请先选择数据表</p>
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
          上传Excel文件
        </CardTitle>
        <CardDescription>
          上传包含 {DataTableService.formatTableDisplayName(selectedTable)} 数据的Excel文件进行验证和导入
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
                拖拽Excel文件到这里，或点击选择文件
              </p>
              <p className="text-sm text-gray-500">
                支持格式：.xlsx、.xls、.csv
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
                      上传中...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      选择文件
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
                    {formatFileSize(uploadedFile.size)} • 上传成功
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
                下一步：数据验证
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
      setError('获取表列表失败，请检查网络连接');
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
      setError(err?.message || `获取表 ${tableName} 信息失败`);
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
      alert('请先选择数据表并上传Excel文件');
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
          <h1 className="text-3xl font-bold">数据上传中心</h1>
          <p className="text-gray-600 mt-1">选择数据表，查看结构信息，准备数据上传</p>
        </div>
        <div className="flex gap-2">
          <TemplateDownloadDialog
            trigger={
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                下载模板
              </Button>
            }
          />
          <Button variant="outline" onClick={handleRefresh} disabled={tablesLoading || loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${(tablesLoading || loading) ? 'animate-spin' : ''}`} />
            刷新
          </Button>
        </div>
      </div>

      {/* 表选择器 */}
      <Card>
        <CardHeader>
          <CardTitle>第一步：选择数据表</CardTitle>
          <CardDescription>
            从下拉列表中选择要查看或上传数据的表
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
        <h2 className="text-xl font-semibold mb-4">第二步：查看表信息</h2>
        <TableInfoDisplay
          tableInfo={tableInfo}
          previewData={previewData}
          loading={loading}
          error={error}
        />
      </div>

      {/* Excel文件上传 */}
      <div>
        <h2 className="text-xl font-semibold mb-4">第三步：上传Excel文件</h2>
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