'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, AlertTriangle, Loader2, ArrowLeft, Database, CheckCircle } from 'lucide-react';
import { DataImportService, ImportResult, ImportValidationResult } from '@/lib/api/data-import';
import * as XLSX from 'xlsx';
import { usePageTranslation } from '@/lib/i18n/hooks';

interface ImportStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'success' | 'error';
  error?: string;
}

export default function DataImportPage() {
  const { tp } = usePageTranslation('data-upload-import');
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedTable = searchParams.get('table');
  const fileName = searchParams.get('fileName');
  const conflictMode = searchParams.get('conflictMode') || 'insert_only'; // 默认为insert_only

  // 状态管理
  const [excelData, setExcelData] = useState<any>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [validationResult, setValidationResult] = useState<ImportValidationResult | null>(null);
  const [currentStep, setCurrentStep] = useState<'import' | 'validate' | 'complete'>('import');

  // 行级进度状态
  const [currentRow, setCurrentRow] = useState(0);
  const [totalRows, setTotalRows] = useState(0);
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [cancelImport, setCancelImport] = useState<(() => void) | null>(null);

  // 导入步骤
  const [importSteps, setImportSteps] = useState<ImportStep[]>([
    {
      id: 'start',
      title: tp('import_steps.start.title'),
      description: tp('import_steps.start.description'),
      status: 'pending'
    },
    {
      id: 'process',
      title: tp('import_steps.process.title'),
      description: tp('import_steps.process.description'),
      status: 'pending'
    },
    {
      id: 'commit',
      title: tp('import_steps.commit.title'),
      description: tp('import_steps.commit.description'),
      status: 'pending'
    }
  ]);

  // 验证步骤
  const [validationSteps, setValidationSteps] = useState<ImportStep[]>([
    {
      id: 'count-check',
      title: tp('validation_steps.count_check.title'),
      description: tp('validation_steps.count_check.description'),
      status: 'pending'
    },
    {
      id: 'content-check',
      title: tp('validation_steps.content_check.title'),
      description: tp('validation_steps.content_check.description'),
      status: 'pending'
    }
  ]);

  // 加载Excel数据
  useEffect(() => {
    console.log('🔄 开始加载Excel数据...');
    console.log('- selectedTable:', selectedTable);
    console.log('- fileName:', fileName);
    console.log('- useEffect触发了');
    
    const loadExcelFile = async () => {
      try {
        // 使用和验证页面相同的数据源
        const fileData = sessionStorage.getItem('uploadedFileData');
        console.log('- sessionStorage中的文件:', fileData ? 'exists' : 'not found');
        
        if (fileData) {
          console.log('✅ 找到sessionStorage中的文件数据');
          
          // 将ArrayBuffer数据转换为Uint8Array
          const buffer = new Uint8Array(JSON.parse(fileData));
          
          // 使用xlsx解析文件
          const workbook = XLSX.read(buffer, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          
          // 转换为JSON数据
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
          
          if (jsonData.length > 0) {
            const rawHeaders = jsonData[0] as string[];
            const rows = jsonData.slice(1) as any[][];
            
            // 清理Excel表头，去掉星号、空格等标记
            const cleanHeaders = rawHeaders.map(header => 
              String(header || '').trim().replace(/\s*\*\s*$/, '').trim()
            );
            
            // 转换为对象数组
            const data = rows.map(row => {
              const obj: Record<string, any> = {};
              cleanHeaders.forEach((header, index) => {
                obj[header] = row[index] || null;
              });
              return obj;
            });
            
            setExcelData({
              headers: cleanHeaders,
              rows,
              data
            });
            
            console.log('✅ Excel文件解析成功:', {
              headers: cleanHeaders,
              rowCount: rows.length,
              dataCount: data.length
            });
          }
        } else {
          console.warn('❌ sessionStorage中未找到uploadedFileData');
        }
      } catch (error) {
        console.error('❌ 加载Excel文件失败:', error);
      }
    };

    if (selectedTable && fileName) {
      loadExcelFile();
    } else {
      console.warn('❌ 缺少必要参数:', { selectedTable, fileName });
    }
  }, [selectedTable, fileName]);

  // 开始导入数据（使用流式导入）
  const startImport = useCallback(async () => {
    console.log('🔍 导入前检查:');
    console.log('- selectedTable:', selectedTable);
    console.log('- fileName:', fileName);
    console.log('- excelData:', excelData);

    if (!excelData || !selectedTable) {
      console.error('❌ 数据检查失败:');
      console.error('- excelData存在:', !!excelData);
      console.error('- selectedTable存在:', !!selectedTable);
      alert(`${tp('alerts.data_not_ready')}\n- ${tp('file_info.target_table')} ${selectedTable || tp('alerts.data_not_ready')}\n- ${tp('file_info.source_file')} ${excelData ? tp('console_messages.excel_parsed') : tp('console_messages.no_excel_data')}`)
      return;
    }

    setIsImporting(true);
    setImportResult(null);

    // 重置步骤状态和进度
    setImportSteps(steps => steps.map(step => ({ ...step, status: 'pending', error: undefined })));
    setCurrentRow(0);
    setTotalRows(excelData.data.length);
    setProgressMessage('');

    try {
      console.log('🚀 开始数据导入流程（流式）');

      // 步骤1: 开始导入
      setImportSteps(steps =>
        steps.map(step =>
          step.id === 'start' ? { ...step, status: 'running' } : step
        )
      );
      await new Promise(resolve => setTimeout(resolve, 500));

      setImportSteps(steps =>
        steps.map(step =>
          step.id === 'start' ? { ...step, status: 'success' } : step
        )
      );

      // 步骤2 & 3: 使用流式导入
      setImportSteps(steps =>
        steps.map(step =>
          step.id === 'process' || step.id === 'commit' ? { ...step, status: 'running' } : step
        )
      );

      // 执行流式导入
      console.log(`🔄 使用导入模式: ${conflictMode}`);
      const cancel = DataImportService.streamImport(
        selectedTable,
        excelData.data,
        conflictMode, // 传递冲突处理模式
        {
          onProgress: (event) => {
            console.log('📊 导入进度:', event);
            setCurrentRow(event.row_index);
            setTotalRows(event.total_rows);
            setProgressMessage(event.message);

            // 如果有错误，更新步骤状态
            if (event.status === 'error' && event.error) {
              console.error('❌ 行导入错误:', event.error);
            }
          },
          onComplete: (event) => {
            console.log('✅ 导入完成:', event.result);
            setImportResult(event.result);

            if (event.result.is_success) {
              setImportSteps(steps =>
                steps.map(step =>
                  step.id === 'process' || step.id === 'commit'
                    ? { ...step, status: 'success' }
                    : step
                )
              );

              // 自动进入验证阶段
              setCurrentStep('validate');
            } else {
              setImportSteps(steps =>
                steps.map(step =>
                  step.id === 'commit'
                    ? {
                        ...step,
                        status: 'error',
                        error: tp('alerts.import_failed', { count: event.result.error_rows })
                      }
                    : step
                )
              );
            }

            setIsImporting(false);
            setCancelImport(null);
          },
          onError: (event) => {
            console.error('❌ 导入错误:', event);
            alert(tp('alerts.import_failed_message', { message: event.message }));
            setImportSteps(steps =>
              steps.map(step =>
                step.status === 'running'
                  ? { ...step, status: 'error', error: event.message }
                  : step
              )
            );
            setIsImporting(false);
            setCancelImport(null);
          }
        }
      );

      setCancelImport(() => cancel);

    } catch (error: any) {
      console.error('❌ 导入过程发生错误:', error);
      setImportSteps(steps =>
        steps.map(step =>
          step.status === 'running'
            ? { ...step, status: 'error', error: error.message || tp('alerts.import_error') }
            : step
        )
      );
      setIsImporting(false);
      setCancelImport(null);
    }
  }, [excelData, selectedTable]);

  // 取消导入
  const handleCancelImport = useCallback(() => {
    if (cancelImport) {
      cancelImport();
      setIsImporting(false);
      setCancelImport(null);
      setImportSteps(steps =>
        steps.map(step =>
          step.status === 'running'
            ? { ...step, status: 'error', error: tp('alerts.user_cancelled') }
            : step
        )
      );
      alert(tp('alerts.import_cancelled'));
    }
  }, [cancelImport]);

  // 开始验证
  const startValidation = useCallback(async () => {
    if (!excelData || !selectedTable) {
      alert(tp('alerts.data_not_ready'));
      return;
    }

    setIsValidating(true);
    setValidationResult(null);
    
    // 重置验证步骤状态
    setValidationSteps(steps => steps.map(step => ({ ...step, status: 'pending', error: undefined })));

    try {
      console.log('🔍 开始导入验证流程');

      // 步骤1: 数量检查
      setValidationSteps(steps => 
        steps.map(step => 
          step.id === 'count-check' ? { ...step, status: 'running' } : step
        )
      );
      await new Promise(resolve => setTimeout(resolve, 800));

      // 步骤2: 内容检查
      setValidationSteps(steps => 
        steps.map(step => 
          step.id === 'content-check' ? { ...step, status: 'running' } : step
        )
      );
      await new Promise(resolve => setTimeout(resolve, 800));

      // 执行实际验证
      const result = await DataImportService.validateImport(selectedTable, excelData.data);
      setValidationResult(result);

      // 更新步骤状态
      setValidationSteps(steps => 
        steps.map(step => {
          if (step.id === 'count-check') {
            const countOk = result.total_count >= result.imported_count;
            return {
              ...step,
              status: countOk ? 'success' : 'error',
              error: countOk ? undefined : tp('alerts.count_mismatch', { expected: result.imported_count, actual: result.total_count })
            };
          }
          if (step.id === 'content-check') {
            const contentOk = result.missing_records.length === 0;
            return {
              ...step,
              status: contentOk ? 'success' : 'error',
              error: contentOk ? undefined : tp('alerts.missing_records', { count: result.missing_records.length })
            };
          }
          return step;
        })
      );

      if (result.is_valid) {
        setCurrentStep('complete');
      }

    } catch (error: any) {
      console.error('❌ 验证过程发生错误:', error);
      setValidationSteps(steps => 
        steps.map(step => 
          step.status === 'running' 
            ? { ...step, status: 'error', error: error.message || tp('alerts.validation_failed') }
            : step
        )
      );
    } finally {
      setIsValidating(false);
    }
  }, [excelData, selectedTable]);

  // 获取总体进度
  const getOverallProgress = () => {
    if (currentStep === 'complete') return 100;
    if (currentStep === 'validate') return 50;
    
    const completedImportSteps = importSteps.filter(step => step.status === 'success').length;
    return (completedImportSteps / importSteps.length) * 50;
  };

  const renderStepIcon = (step: ImportStep) => {
    switch (step.status) {
      case 'success':
        return <Check className="h-4 w-4 text-green-600" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'running':
        return <Loader2 className="h-4 w-4 animate-spin text-blue-600" />;
      default:
        return <div className="h-4 w-4 rounded-full border-2 border-gray-300" />;
    }
  };

  if (!selectedTable || !fileName) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>{tp('alerts.data_not_ready')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{tp('alerts.data_not_ready')}</p>
            <Button onClick={() => router.push('/dashboard/data-upload')} className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {tp('page_header.back_button')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* 顶部导航 */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push(`/dashboard/data-upload/validation?table=${selectedTable}&fileName=${fileName}`)}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {tp('page_header.back_button')}
          </Button>

          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">{tp('page_header.title')}</h1>
            <p className="text-gray-600">
              {tp('file_info.target_table')} <span className="font-medium">{selectedTable}</span> |
              {tp('file_info.source_file')} <span className="font-medium">{fileName}</span>
            </p>
          </div>
        </div>

        {/* 总体进度 */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">{tp('overall_progress.title')}</span>
              <span className="text-sm text-gray-500">{Math.round(getOverallProgress())}%</span>
            </div>
            <Progress value={getOverallProgress()} className="h-2" />
          </CardContent>
        </Card>

        {/* 阶段1: 数据导入 */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="h-5 w-5 mr-2" />
              {tp('stage1.title')}
            </CardTitle>
            <CardDescription>
              {tp('stage1.description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {importSteps.map((step, index) => (
                <div key={step.id} className="flex items-center space-x-3">
                  {renderStepIcon(step)}
                  <div className="flex-1">
                    <p className="font-medium">{step.title}</p>
                    <p className="text-sm text-gray-500">{step.description}</p>
                    {step.error && <p className="text-sm text-red-600">{step.error}</p>}
                  </div>
                  <Badge variant={
                    step.status === 'success' ? 'default' :
                    step.status === 'error' ? 'destructive' :
                    step.status === 'running' ? 'secondary' : 'outline'
                  }>
                    {step.status === 'success' ? tp('step_status.completed') :
                     step.status === 'error' ? tp('step_status.failed') :
                     step.status === 'running' ? tp('step_status.in_progress') : tp('step_status.waiting')}
                  </Badge>
                </div>
              ))}

              {/* 行级进度显示 */}
              {isImporting && totalRows > 0 && (
                <div className="mt-6 space-y-4">
                  <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-blue-900">
                          {progressMessage || tp('progress.importing_data')}
                        </span>
                        <span className="text-sm text-blue-700 font-semibold">
                          {tp('progress.row_count', { current: currentRow, total: totalRows })}
                        </span>
                      </div>
                      <div className="w-full bg-blue-200 rounded-full h-4 overflow-hidden">
                        <div
                          className="bg-blue-600 h-full transition-all duration-300 flex items-center justify-center"
                          style={{ width: `${totalRows > 0 ? Math.round((currentRow / totalRows) * 100) : 0}%` }}
                        >
                          <span className="text-xs font-bold text-white px-2">
                            {totalRows > 0 ? Math.round((currentRow / totalRows) * 100) : 0}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-blue-700 space-y-1">
                      <p>• {tp('progress.writing_database')}</p>
                      <p>• {tp('progress.please_wait')}</p>
                    </div>

                    {/* 取消按钮 */}
                    <div className="mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCancelImport}
                        className="w-full border-blue-300 text-blue-700 hover:bg-blue-100"
                      >
                        {tp('progress.cancel_import')}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4">
                <Button
                  onClick={startImport}
                  disabled={isImporting || currentStep !== 'import'}
                  className="w-full"
                >
                  {isImporting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {tp('stage1.importing')}
                    </>
                  ) : currentStep !== 'import' ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      {tp('stage1.import_completed')}
                    </>
                  ) : (
                    <>
                      <Database className="h-4 w-4 mr-2" />
                      {tp('stage1.start_import')}
                    </>
                  )}
                </Button>
              </div>

              {/* 导入结果 */}
              {importResult && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2">{tp('import_results.title')}</h4>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>{tp('import_results.total_rows', { count: importResult.total_rows })}</div>
                    <div className="text-green-600">{tp('import_results.success_rows', { count: importResult.success_rows })}</div>
                    <div className="text-red-600">{tp('import_results.error_rows', { count: importResult.error_rows })}</div>
                  </div>
                  {importResult.errors.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm text-red-600">{tp('import_results.partial_failure')}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 阶段2: 验证导入 */}
        {currentStep !== 'import' && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="h-5 w-5 mr-2" />
                {tp('stage2.title')}
              </CardTitle>
              <CardDescription>
                {tp('stage2.description')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {validationSteps.map((step) => (
                  <div key={step.id} className="flex items-center space-x-3">
                    {renderStepIcon(step)}
                    <div className="flex-1">
                      <p className="font-medium">{step.title}</p>
                      <p className="text-sm text-gray-500">{step.description}</p>
                      {step.error && <p className="text-sm text-red-600">{step.error}</p>}
                    </div>
                    <Badge variant={
                      step.status === 'success' ? 'default' :
                      step.status === 'error' ? 'destructive' :
                      step.status === 'running' ? 'secondary' : 'outline'
                    }>
                      {step.status === 'success' ? tp('step_status.completed') :
                       step.status === 'error' ? tp('step_status.failed') :
                       step.status === 'running' ? tp('step_status.in_progress') : tp('step_status.waiting')}
                    </Badge>
                  </div>
                ))}
                
                <div className="pt-4">
                  <Button 
                    onClick={startValidation}
                    disabled={isValidating || currentStep === 'complete'}
                    className="w-full"
                  >
                    {isValidating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {tp('stage2.validating')}
                      </>
                    ) : currentStep === 'complete' ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        {tp('stage2.validation_completed')}
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {tp('stage2.start_validation')}
                      </>
                    )}
                  </Button>
                </div>

                {/* 验证结果 */}
                {validationResult && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">{tp('validation_results.title')}</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>{tp('validation_results.imported_count', { count: validationResult.imported_count })}</div>
                      <div>{tp('validation_results.total_count', { count: validationResult.total_count })}</div>
                    </div>
                    {validationResult.missing_records.length > 0 ? (
                      <div className="mt-2">
                        <p className="text-sm text-red-600">{tp('validation_results.validation_issues', { count: validationResult.missing_records.length })}</p>
                      </div>
                    ) : (
                      <div className="mt-2">
                        <p className="text-sm text-green-600">{tp('validation_results.validation_passed')}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 完成状态 */}
        {currentStep === 'complete' && (
          <Card className="mb-6">
            <CardContent className="pt-6 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{tp('completion.title')}</h3>
              <p className="text-gray-600 mb-4">{tp('completion.description')}</p>

              <div className="flex space-x-4 justify-center">
                <Button onClick={() => router.push('/dashboard/data-upload')}>
                  {tp('completion.continue_upload')}
                </Button>
                <Button variant="outline" onClick={() => router.push(`/dashboard/${selectedTable}`)}>
                  {tp('completion.view_imported_data')}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}