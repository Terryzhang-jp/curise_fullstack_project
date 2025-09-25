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

interface ImportStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'running' | 'success' | 'error';
  error?: string;
}

export default function DataImportPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedTable = searchParams.get('table');
  const fileName = searchParams.get('fileName');

  // 状态管理
  const [excelData, setExcelData] = useState<any>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [validationResult, setValidationResult] = useState<ImportValidationResult | null>(null);
  const [currentStep, setCurrentStep] = useState<'import' | 'validate' | 'complete'>('import');

  // 导入步骤
  const [importSteps, setImportSteps] = useState<ImportStep[]>([
    {
      id: 'start',
      title: '开始导入',
      description: '初始化数据导入过程',
      status: 'pending'
    },
    {
      id: 'process',
      title: '处理数据',
      description: '逐行处理并导入Excel数据',
      status: 'pending'
    },
    {
      id: 'commit',
      title: '提交到数据库',
      description: '将所有数据提交到数据库',
      status: 'pending'
    }
  ]);

  // 验证步骤
  const [validationSteps, setValidationSteps] = useState<ImportStep[]>([
    {
      id: 'count-check',
      title: '数量检查',
      description: '验证导入的记录数量是否正确',
      status: 'pending'
    },
    {
      id: 'content-check',
      title: '内容检查',
      description: '抽样检查数据内容是否正确存储',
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

  // 开始导入数据
  const startImport = useCallback(async () => {
    console.log('🔍 导入前检查:');
    console.log('- selectedTable:', selectedTable);
    console.log('- fileName:', fileName);
    console.log('- excelData:', excelData);
    
    if (!excelData || !selectedTable) {
      console.error('❌ 数据检查失败:');
      console.error('- excelData存在:', !!excelData);
      console.error('- selectedTable存在:', !!selectedTable);
      alert(`数据未准备就绪！\n- 表格: ${selectedTable || '未选择'}\n- 数据: ${excelData ? '已加载' : '未加载'}`);
      return;
    }

    setIsImporting(true);
    setImportResult(null);
    
    // 重置步骤状态
    setImportSteps(steps => steps.map(step => ({ ...step, status: 'pending', error: undefined })));

    try {
      console.log('🚀 开始数据导入流程');

      // 步骤1: 开始导入
      setImportSteps(steps => 
        steps.map(step => 
          step.id === 'start' ? { ...step, status: 'running' } : step
        )
      );
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setImportSteps(steps => 
        steps.map(step => 
          step.id === 'start' ? { ...step, status: 'success' } : step
        )
      );

      // 步骤2: 处理数据
      setImportSteps(steps => 
        steps.map(step => 
          step.id === 'process' ? { ...step, status: 'running' } : step
        )
      );
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 步骤3: 提交到数据库
      setImportSteps(steps => 
        steps.map(step => 
          step.id === 'commit' ? { ...step, status: 'running' } : step
        )
      );

      // 执行实际导入
      const result = await DataImportService.importData(selectedTable, excelData.data);
      setImportResult(result);

      if (result.is_success) {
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
                  error: `导入失败: ${result.error_rows}行出错` 
                } 
              : step
          )
        );
      }

    } catch (error: any) {
      console.error('❌ 导入过程发生错误:', error);
      setImportSteps(steps => 
        steps.map(step => 
          step.status === 'running' 
            ? { ...step, status: 'error', error: error.message || '导入失败' }
            : step
        )
      );
    } finally {
      setIsImporting(false);
    }
  }, [excelData, selectedTable]);

  // 开始验证
  const startValidation = useCallback(async () => {
    if (!excelData || !selectedTable) {
      alert('数据未准备就绪');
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
              error: countOk ? undefined : `数量不匹配: 期望${result.imported_count}, 实际${result.total_count}`
            };
          }
          if (step.id === 'content-check') {
            const contentOk = result.missing_records.length === 0;
            return {
              ...step,
              status: contentOk ? 'success' : 'error',
              error: contentOk ? undefined : `有${result.missing_records.length}条记录缺失`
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
            ? { ...step, status: 'error', error: error.message || '验证失败' }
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
            <CardTitle>参数错误</CardTitle>
          </CardHeader>
          <CardContent>
            <p>缺少必要的参数，请重新开始导入流程。</p>
            <Button onClick={() => router.push('/dashboard/data-upload')} className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回上传页面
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
            返回验证页面
          </Button>
          
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">数据导入</h1>
            <p className="text-gray-600">
              表格: <span className="font-medium">{selectedTable}</span> | 
              文件: <span className="font-medium">{fileName}</span>
            </p>
          </div>
        </div>

        {/* 总体进度 */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">总体进度</span>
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
              阶段1: 数据导入
            </CardTitle>
            <CardDescription>
              将Excel数据写入数据库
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
                    {step.status === 'success' ? '完成' :
                     step.status === 'error' ? '失败' :
                     step.status === 'running' ? '进行中' : '等待'}
                  </Badge>
                </div>
              ))}
              
              <div className="pt-4">
                <Button 
                  onClick={startImport}
                  disabled={isImporting || currentStep !== 'import'}
                  className="w-full"
                >
                  {isImporting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      导入中...
                    </>
                  ) : currentStep !== 'import' ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      导入已完成
                    </>
                  ) : (
                    <>
                      <Database className="h-4 w-4 mr-2" />
                      开始导入
                    </>
                  )}
                </Button>
              </div>

              {/* 导入结果 */}
              {importResult && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2">导入结果</h4>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>总行数: <span className="font-medium">{importResult.total_rows}</span></div>
                    <div className="text-green-600">成功: <span className="font-medium">{importResult.success_rows}</span></div>
                    <div className="text-red-600">失败: <span className="font-medium">{importResult.error_rows}</span></div>
                  </div>
                  {importResult.errors.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm text-red-600">部分行导入失败，请检查数据格式</p>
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
                阶段2: 验证导入
              </CardTitle>
              <CardDescription>
                验证数据是否正确写入数据库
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
                      {step.status === 'success' ? '完成' :
                       step.status === 'error' ? '失败' :
                       step.status === 'running' ? '进行中' : '等待'}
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
                        验证中...
                      </>
                    ) : currentStep === 'complete' ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        验证已完成
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        开始验证
                      </>
                    )}
                  </Button>
                </div>

                {/* 验证结果 */}
                {validationResult && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">验证结果</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>本次导入: <span className="font-medium text-green-600">{validationResult.imported_count}</span> 条</div>
                      <div>数据库总计: <span className="font-medium">{validationResult.total_count}</span> 条</div>
                    </div>
                    {validationResult.missing_records.length > 0 ? (
                      <div className="mt-2">
                        <p className="text-sm text-red-600">验证发现问题: {validationResult.missing_records.length} 个</p>
                      </div>
                    ) : (
                      <div className="mt-2">
                        <p className="text-sm text-green-600">✅ 数据导入验证通过</p>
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
              <h3 className="text-lg font-semibold mb-2">导入完成！</h3>
              <p className="text-gray-600 mb-4">数据已成功导入到数据库并通过验证。</p>
              
              <div className="flex space-x-4 justify-center">
                <Button onClick={() => router.push('/dashboard/data-upload')}>
                  继续上传其他文件
                </Button>
                <Button variant="outline" onClick={() => router.push(`/dashboard/${selectedTable}`)}>
                  查看导入的数据
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}