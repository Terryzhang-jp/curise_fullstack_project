'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Loader2, 
  FileText, 
  Database,
  ArrowLeft,
  Play,
  CheckSquare
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { DataTableService, type TableInfo } from '@/lib/api/data-table';
import { DataValidationService, type ValidationReport, type ConflictData } from '@/lib/api/data-validation';

// 验证步骤状态
type ValidationStatus = 'pending' | 'running' | 'success' | 'error';

// 验证步骤接口
interface ValidationStep {
  id: string;
  title: string;
  description: string;
  status: ValidationStatus;
  result?: any;
  error?: string;
}

// 验证结果接口
interface ValidationResult {
  isValid: boolean;
  message: string;
  details?: any;
}

// Excel数据接口
interface ExcelData {
  headers: string[];
  rows: any[][];
  data: Record<string, any>[];
}

// 步骤进度组件
interface StepProgressProps {
  steps: ValidationStep[];
  currentStep: number;
}

const StepProgress: React.FC<StepProgressProps> = ({ steps, currentStep }) => {
  return (
    <div className="space-y-4">
      {steps.map((step, index) => (
        <div key={step.id} className="flex items-center gap-3 p-3 rounded-lg border">
          <div className="flex-shrink-0">
            {step.status === 'pending' && index > currentStep && (
              <div className="w-8 h-8 rounded-full border-2 border-gray-300 flex items-center justify-center">
                <span className="text-sm text-gray-500">{index + 1}</span>
              </div>
            )}
            {step.status === 'pending' && index === currentStep && (
              <div className="w-8 h-8 rounded-full border-2 border-blue-500 flex items-center justify-center">
                <span className="text-sm text-blue-600">{index + 1}</span>
              </div>
            )}
            {step.status === 'running' && (
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                <Loader2 className="h-4 w-4 text-white animate-spin" />
              </div>
            )}
            {step.status === 'success' && (
              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                <CheckCircle className="h-4 w-4 text-white" />
              </div>
            )}
            {step.status === 'error' && (
              <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
                <XCircle className="h-4 w-4 text-white" />
              </div>
            )}
          </div>
          
          <div className="flex-1">
            <h4 className="font-medium text-gray-900">{step.title}</h4>
            <p className="text-sm text-gray-600">{step.description}</p>
            {step.error && (
              <p className="text-sm text-red-600 mt-1">{step.error}</p>
            )}
          </div>

          <div className="flex-shrink-0">
            {step.status === 'success' && (
              <Badge variant="default" className="bg-green-100 text-green-800">
                完成
              </Badge>
            )}
            {step.status === 'error' && (
              <Badge variant="destructive">失败</Badge>
            )}
            {step.status === 'running' && (
              <Badge variant="outline" className="border-blue-500 text-blue-600">
                进行中
              </Badge>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};


// 主验证页面
export default function ValidationPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // 从URL参数获取数据
  const selectedTable = searchParams.get('table') || '';
  const fileName = searchParams.get('fileName') || '';

  // 调试：追踪组件渲染
  console.log('🔄 ValidationPage 渲染:', {
    selectedTable,
    fileName,
    timestamp: new Date().toISOString()
  });
  
  // 状态管理
  const [excelData, setExcelData] = useState<ExcelData | null>(null);
  const [tableInfo, setTableInfo] = useState<TableInfo | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [loadingTableInfo, setLoadingTableInfo] = useState(true);
  const [step1Complete, setStep1Complete] = useState(false);
  const [step2Validating, setStep2Validating] = useState(false);
  const [step2Results, setStep2Results] = useState<any>(null);
  const [step2CurrentStep, setStep2CurrentStep] = useState(-1);
  
  // 第二阶段验证步骤定义
  const [step2ValidationSteps, setStep2ValidationSteps] = useState<ValidationStep[]>([
    {
      id: 'uniqueness-check',
      title: '唯一性验证',
      description: '检查数据是否与现有记录重复',
      status: 'pending'
    },
    {
      id: 'foreign-key-check', 
      title: '外键引用验证',
      description: '验证外键ID在引用表中是否存在',
      status: 'pending'
    },
    {
      id: 'duplicate-full-row-check',
      title: '完全相同数据行验证', 
      description: '检查是否存在完全相同的数据记录',
      status: 'pending'
    },
    {
      id: 'business-rules-check',
      title: '业务规则验证',
      description: '验证数据是否符合业务规则要求',
      status: 'pending'
    }
  ]);
  
  // 验证步骤定义
  const [validationSteps, setValidationSteps] = useState<ValidationStep[]>([
    {
      id: 'column-completeness',
      title: '列名完整性验证',
      description: '检查Excel的列名是否包含所有必填字段和可选字段',
      status: 'pending'
    },
    {
      id: 'required-fields',
      title: '必填字段完整性验证', 
      description: '检查必填字段的列是否存在',
      status: 'pending'
    },
    {
      id: 'duplicate-rows',
      title: '数据重复性检验',
      description: '检查Excel内是否有完全相同的行（重复数据）',
      status: 'pending'
    },
    {
      id: 'empty-required',
      title: '必填字段空值检验',
      description: '检查必填字段的所有行是否都有值（无空值）',
      status: 'pending'
    }
  ]);

  // 如果没有必要参数，返回上级页面
  useEffect(() => {
    if (!selectedTable || !fileName) {
      router.push('/dashboard/data-upload');
    }
  }, [selectedTable, fileName, router]);

  // 获取表结构信息
  useEffect(() => {
    const fetchTableInfo = async () => {
      if (selectedTable) {
        try {
          setLoadingTableInfo(true);
          const result = await DataTableService.getCompleteTableInfo(selectedTable);
          setTableInfo(result.info);
          console.log('表结构信息获取成功:', result.info);
        } catch (error) {
          console.error('获取表结构信息失败:', error);
        } finally {
          setLoadingTableInfo(false);
        }
      }
    };

    fetchTableInfo();
  }, [selectedTable]);

  // 从sessionStorage获取文件并解析
  useEffect(() => {
    const loadExcelFile = async () => {
      try {
        const fileData = sessionStorage.getItem('uploadedFileData');
        if (fileData) {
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
              headers: cleanHeaders, // 使用清理后的表头
              rows,
              data
            });
            
            console.log('Excel文件解析成功:', {
              rawHeaders,
              cleanHeaders,
              rowCount: rows.length,
              dataPreview: data.slice(0, 3)
            });
          }
        } else {
          console.warn('未找到上传的文件数据');
        }
      } catch (error) {
        console.error('加载Excel文件失败:', error);
      }
    };

    if (selectedTable && fileName) {
      loadExcelFile();
    }
  }, [selectedTable, fileName]);

  // 调试：追踪step2Results变化
  useEffect(() => {
    console.log('🐛 step2Results 状态变化:', {
      step2Results,
      hasResults: !!step2Results,
      conflictsCount: step2Results?.conflicts?.length || 0,
      timestamp: new Date().toISOString()
    });
  }, [step2Results]);

  // 开始验证
  const startValidation = useCallback(async () => {
    if (!excelData) {
      alert('Excel文件未加载，请返回重新上传文件');
      return;
    }
    
    if (!tableInfo) {
      alert('表结构信息未加载，请稍后再试');
      return;
    }

    setIsValidating(true);
    setCurrentStep(0);

    // 重置所有步骤状态
    setValidationSteps(steps => steps.map(step => ({ ...step, status: 'pending', error: undefined })));

    let allStepsSuccessful = true;
    
    // 依次执行验证步骤
    for (let i = 0; i < validationSteps.length; i++) {
      setCurrentStep(i);
      
      // 更新当前步骤为运行状态
      setValidationSteps(steps => 
        steps.map((step, index) => 
          index === i ? { ...step, status: 'running' } : step
        )
      );

      // 模拟验证延迟
      await new Promise(resolve => setTimeout(resolve, 1500));

      // 执行具体验证逻辑
      const result = await executeValidationStep(validationSteps[i].id, excelData);
      
      // 更新步骤结果
      setValidationSteps(steps => 
        steps.map((step, index) => 
          index === i 
            ? { 
                ...step, 
                status: result.isValid ? 'success' : 'error',
                result: result.details,
                error: result.isValid ? undefined : result.message
              } 
            : step
        )
      );

      // 如果验证失败，记录并停止后续步骤
      if (!result.isValid) {
        allStepsSuccessful = false;
        break;
      }
    }

    setIsValidating(false);
    setCurrentStep(-1);
    
    // 如果所有步骤都成功完成，启用第二步验证
    if (allStepsSuccessful) {
      setStep1Complete(true);
      console.log('✅ 第一步验证完成，启用第二步验证');
    } else {
      console.log('❌ 第一步验证有错误，不启用第二步验证');
    }
  }, [excelData, tableInfo, validationSteps]);

  // 开始第二步验证
  const startStep2Validation = useCallback(async () => {
    if (!excelData || !selectedTable) {
      alert('数据未准备就绪');
      return;
    }

    // 防止重复调用
    if (step2Validating) {
      console.log('⚠️ 第二步验证已在进行中，跳过重复调用');
      return;
    }

    console.log('🚀 开始第二步验证：与数据库对比');
    setStep2Validating(true);
    setStep2Results(null);
    setStep2CurrentStep(0);

    // 重置第二步验证状态
    setStep2ValidationSteps(steps => steps.map(step => ({ ...step, status: 'pending', error: undefined })));

    console.log('🚀 开始第二步验证：与数据库对比');

    try {
      // 依次显示验证步骤（模拟步骤进度）
      for (let i = 0; i < step2ValidationSteps.length; i++) {
        setStep2CurrentStep(i);
        
        // 更新当前步骤为运行状态
        setStep2ValidationSteps(steps => 
          steps.map((step, index) => 
            index === i ? { ...step, status: 'running' } : step
          )
        );

        // 模拟验证延迟
        await new Promise(resolve => setTimeout(resolve, 800));
      }

      // 执行实际的API调用
      const report = await DataValidationService.compareWithDatabase(
        selectedTable,
        excelData.data,
        {
          check_uniqueness: true,
          check_foreign_keys: true,
          strict_mode: false
        }
      );

      // 根据验证结果更新步骤状态
      setStep2ValidationSteps(steps => steps.map((step) => {
        let hasError = false;
        let errorMessage = '';
        
        switch (step.id) {
          case 'uniqueness-check':
            hasError = report.summary.uniqueness_conflicts > 0;
            errorMessage = hasError ? `发现 ${report.summary.uniqueness_conflicts} 个唯一性冲突` : '';
            break;
          case 'foreign-key-check':
            hasError = report.summary.foreign_key_conflicts > 0;
            errorMessage = hasError ? `发现 ${report.summary.foreign_key_conflicts} 个外键错误` : '';
            break;
          case 'duplicate-full-row-check':
            hasError = (report.summary.duplicate_full_row_conflicts || 0) > 0;
            errorMessage = hasError ? `发现 ${report.summary.duplicate_full_row_conflicts} 个完全重复行` : '';
            break;
          case 'business-rules-check':
            hasError = report.summary.business_rule_conflicts > 0;
            errorMessage = hasError ? `发现 ${report.summary.business_rule_conflicts} 个业务规则违反` : '';
            break;
        }

        return {
          ...step,
          status: hasError ? 'error' : 'success',
          error: errorMessage
        };
      }));

      console.log('📊 设置第二步验证结果:', report);
      setStep2Results(report);
      console.log('✅ 第二步验证完成:', report);

    } catch (error) {
      console.error('❌ 第二步验证失败:', error);
      
      // 标记当前步骤为失败
      setStep2ValidationSteps(steps => 
        steps.map((step, index) => 
          index === step2CurrentStep 
            ? { ...step, status: 'error', error: '验证失败，请检查网络连接' }
            : step
        )
      );
      
      alert('第二步验证失败，请检查网络连接或联系技术支持');
    } finally {
      setStep2Validating(false);
      setStep2CurrentStep(-1);
    }
  }, [excelData, selectedTable, step2ValidationSteps.length]);

  // 处理冲突解决
  const handleConflictResolution = useCallback((action: 'skip' | 'update' | 'cancel') => {
    console.log('用户选择的冲突处理方式:', action);
    
    switch (action) {
      case 'cancel':
        alert('导入已取消');
        router.push('/dashboard/data-upload');
        break;
      case 'skip':
        alert('将跳过冲突数据，继续导入有效数据');
        // TODO: 实现跳过冲突数据的导入逻辑
        break;
      case 'update':
        alert('将更新现有数据');
        // TODO: 实现更新现有数据的导入逻辑
        break;
    }
  }, [router]);

  // 执行具体的验证步骤
  const executeValidationStep = async (stepId: string, data: ExcelData | null): Promise<ValidationResult> => {
    if (!data || !tableInfo) {
      return { isValid: false, message: 'Excel数据或表结构信息未加载' };
    }

    switch (stepId) {
      case 'column-completeness': {
        // 获取表的所有字段（必填+可选）
        const allTableColumns = tableInfo.columns;
        
        // 获取用户需要提供的必填字段（排除自增主键）
        const requiredColumns = tableInfo.column_details
          .filter(col => {
            // 排除自增主键字段（通常名为 'id'，不管primary_key标记是否正确）
            if (col.name === 'id') {
              return false;
            }
            // 排除时间戳字段，这些通常由系统自动生成
            if (col.name === 'created_at' || col.name === 'updated_at') {
              return false;
            }
            // 只包含不可为空的字段
            return !col.nullable;
          })
          .map(col => col.name);
        
        // 检查缺少的必填字段
        const missingRequired = requiredColumns.filter(col => !data.headers.includes(col));
        
        if (missingRequired.length > 0) {
          return { 
            isValid: false, 
            message: `缺少必需列: ${missingRequired.join(', ')}`,
            details: { 
              missingRequired,
              excelColumns: data.headers,
              tableColumns: allTableColumns,
              excludedAutoIncrement: tableInfo.column_details
                .filter(col => col.primary_key && col.name === 'id')
                .map(col => col.name)
            }
          };
        }
        
        return { 
          isValid: true, 
          message: `列名验证通过 (${data.headers.length} 列包含所有必需字段)`,
          details: {
            foundColumns: data.headers.length,
            requiredColumnsFound: requiredColumns.length
          }
        };
      }

      case 'required-fields': {
        // 获取用户需要提供的必填字段（排除自增主键）
        const requiredColumns = tableInfo.column_details
          .filter(col => {
            // 排除自增主键字段（通常名为 'id'，不管primary_key标记是否正确）
            if (col.name === 'id') {
              return false;
            }
            // 排除时间戳字段，这些通常由系统自动生成
            if (col.name === 'created_at' || col.name === 'updated_at') {
              return false;
            }
            // 只包含不可为空的字段
            return !col.nullable;
          })
          .map(col => col.name);
        
        const missingRequired = requiredColumns.filter(col => !data.headers.includes(col));
        
        if (missingRequired.length > 0) {
          return {
            isValid: false,
            message: `Excel中缺少必填字段: ${missingRequired.join(', ')}`,
            details: { 
              missingRequired,
              note: "自增主键字段(如id)无需在Excel中提供"
            }
          };
        }
        
        return { 
          isValid: true, 
          message: `所有 ${requiredColumns.length} 个必填字段都存在`
        };
      }

      case 'duplicate-rows': {
        // 检测完全重复的行
        const duplicateRows: number[] = [];
        const seenRows = new Set<string>();
        
        data.rows.forEach((row, index) => {
          const rowString = JSON.stringify(row);
          if (seenRows.has(rowString)) {
            duplicateRows.push(index);
          } else {
            seenRows.add(rowString);
          }
        });
        
        if (duplicateRows.length > 0) {
          return {
            isValid: false,
            message: `发现 ${duplicateRows.length} 行重复数据`,
            details: { 
              duplicateRows,
              duplicateRowNumbers: duplicateRows.map(i => i + 2) // +2因为Excel从1开始且有表头
            }
          };
        }
        
        return { 
          isValid: true, 
          message: `未发现重复数据 (检查了 ${data.rows.length} 行)`
        };
      }

      case 'empty-required': {
        // 获取用户需要提供的必填字段（排除自增主键）
        const requiredColumns = tableInfo.column_details
          .filter(col => {
            // 排除自增主键字段（通常名为 'id'，不管primary_key标记是否正确）
            if (col.name === 'id') {
              return false;
            }
            // 排除时间戳字段，这些通常由系统自动生成
            if (col.name === 'created_at' || col.name === 'updated_at') {
              return false;
            }
            // 只包含不可为空的字段
            return !col.nullable;
          })
          .map(col => col.name);
        
        const emptyFields: Array<{row: number, column: string}> = [];
        
        data.data.forEach((row, rowIndex) => {
          requiredColumns.forEach(colName => {
            if (!data.headers.includes(colName)) return; // 跳过不存在的列
            
            const value = row[colName];
            if (value === null || value === undefined || value === '' || (typeof value === 'string' && value.trim() === '')) {
              emptyFields.push({
                row: rowIndex + 2, // +2因为Excel从1开始且有表头
                column: colName
              });
            }
          });
        });
        
        if (emptyFields.length > 0) {
          return {
            isValid: false,
            message: `发现 ${emptyFields.length} 个必填字段为空`,
            details: { 
              emptyFields,
              summary: emptyFields.reduce((acc, field) => {
                acc[field.column] = (acc[field.column] || 0) + 1;
                return acc;
              }, {} as Record<string, number>)
            }
          };
        }
        
        return { 
          isValid: true, 
          message: `所有必填字段都有值 (检查了 ${requiredColumns.length} 个字段)`
        };
      }

      default:
        return { isValid: false, message: '未知的验证步骤' };
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* 页面头部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => router.push('/dashboard/data-upload')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
          <div>
            <h1 className="text-3xl font-bold">数据验证</h1>
            <p className="text-gray-600 mt-1">
              验证上传的Excel文件数据完整性和正确性
            </p>
          </div>
        </div>
      </div>

      {/* 文件信息 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            文件信息
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <span className="text-sm font-medium text-gray-700">目标数据表:</span>
              <p className="text-lg font-semibold mb-2">{selectedTable}</p>
              {loadingTableInfo ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-gray-600">加载表结构...</span>
                </div>
              ) : tableInfo ? (
                <div className="text-sm text-gray-600">
                  <p>总字段: {tableInfo.column_count}</p>
                  <p>必填字段: {tableInfo.column_details.filter(col => !col.nullable || col.primary_key).length}</p>
                  <p>数据行数: {tableInfo.row_count}</p>
                </div>
              ) : (
                <p className="text-sm text-red-600">表结构加载失败</p>
              )}
            </div>
            <div>
              <span className="text-sm font-medium text-gray-700">上传文件:</span>
              <p className="text-lg font-semibold mb-2">{fileName}</p>
              {excelData ? (
                <div className="text-sm text-gray-600">
                  <p>Excel列数: {excelData.headers.length}</p>
                  <p>数据行数: {excelData.rows.length}</p>
                  <p>列名: {excelData.headers.slice(0, 3).join(', ')}{excelData.headers.length > 3 ? '...' : ''}</p>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-gray-600">解析文件中...</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 验证步骤 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            步骤1: Excel内部验证
          </CardTitle>
          <CardDescription>
            验证Excel文件的数据完整性和格式正确性
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <StepProgress steps={validationSteps} currentStep={currentStep} />
          
          <div className="flex justify-center">
            <Button 
              onClick={startValidation}
              disabled={isValidating || !excelData || !tableInfo || loadingTableInfo}
              className="min-w-32"
            >
              {isValidating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  验证中...
                </>
              ) : !excelData ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  加载文件中...
                </>
              ) : !tableInfo ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  加载表信息中...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  开始验证
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 第二步验证 */}
      {step1Complete && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              步骤2: 数据库对比验证
            </CardTitle>
            <CardDescription>
              验证Excel数据与数据库现有数据的冲突情况
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!step2Validating && !step2Results && (
              <div className="text-center py-8">
                <Database className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600 mb-4">准备与数据库进行数据对比验证</p>
                <Button 
                  onClick={startStep2Validation} 
                  disabled={step2Validating}
                  className="min-w-32"
                >
                  {step2Validating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      验证中...
                    </>
                  ) : (
                    <>
                      <Database className="h-4 w-4 mr-2" />
                      开始数据库验证
                    </>
                  )}
                </Button>
              </div>
            )}

            {step2Validating && (
              <div className="space-y-4">
                <StepProgress steps={step2ValidationSteps} currentStep={step2CurrentStep} />
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500">正在进行数据库对比验证...</p>
                </div>
              </div>
            )}

            {step2Results && !step2Validating && (
              <div className="space-y-6">
                <StepProgress steps={step2ValidationSteps} currentStep={-1} />
                
                {/* 验证结果展示 */}
                <div className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center gap-2 mb-3">
                    {step2Results.is_valid ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-amber-600" />
                    )}
                    <h3 className="font-medium text-gray-900">验证结果</h3>
                  </div>
                  <div className="grid grid-cols-4 gap-4 text-center text-sm">
                    <div>
                      <div className="text-xl font-semibold text-gray-700">{step2Results.total_rows}</div>
                      <div className="text-gray-600">总行数</div>
                    </div>
                    <div>
                      <div className="text-xl font-semibold text-green-600">{step2Results.valid_rows}</div>
                      <div className="text-gray-600">有效行数</div>
                    </div>
                    <div>
                      <div className="text-xl font-semibold text-amber-600">{step2Results.conflict_rows}</div>
                      <div className="text-gray-600">冲突行数</div>
                    </div>
                    <div>
                      <div className="text-xl font-semibold text-red-600">
                        {step2Results.summary.uniqueness_conflicts + step2Results.summary.foreign_key_conflicts + 
                         step2Results.summary.business_rule_conflicts + (step2Results.summary.duplicate_full_row_conflicts || 0)}
                      </div>
                      <div className="text-gray-600">冲突总数</div>
                    </div>
                  </div>
                </div>

                {/* 冲突详情 */}
                {step2Results.conflicts.length > 0 && (
                  <div className="border rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-3">
                      发现 {step2Results.conflicts.length} 个数据冲突
                    </h3>
                    <div className="space-y-3">
                      {step2Results.conflicts.map((conflict: any, index: number) => (
                        <div key={index} className="border rounded p-3 bg-gray-50">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2 text-sm">
                              <span className="font-medium">第 {conflict.row_index + 2} 行</span>
                              <span className="px-2 py-1 bg-white border rounded text-xs">
                                {conflict.conflict_type === 'duplicate' ? '重复数据' :
                                 conflict.conflict_type === 'reference_error' ? '引用错误' :
                                 conflict.conflict_type === 'duplicate_full_row' ? '完全重复' : '业务规则'}
                              </span>
                              {conflict.severity_level === 'high' && (
                                <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">高危</span>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-sm text-gray-700 space-y-1">
                            {conflict.specific_error_message && (
                              <div><strong>错误:</strong> {conflict.specific_error_message}</div>
                            )}
                            <div><strong>建议:</strong> {conflict.suggestion}</div>
                            {conflict.suggested_action && (
                              <div><strong>操作:</strong> {conflict.suggested_action}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 导入数据按钮 */}
                {step2Results.is_valid && (
                  <div className="pt-6 border-t">
                    <div className="text-center">
                      <h3 className="text-lg font-medium mb-2">验证通过！</h3>
                      <p className="text-gray-600 mb-4">数据已通过所有验证，现在可以导入到数据库。</p>
                      <Button 
                        onClick={() => router.push(`/dashboard/data-upload/import?table=${selectedTable}&fileName=${fileName}`)}
                        size="lg"
                        className="w-full max-w-md"
                      >
                        开始导入数据
                      </Button>
                    </div>
                  </div>
                )}
                
                {!step2Results.is_valid && (
                  <div className="pt-6 border-t">
                    <div className="text-center">
                      <h3 className="text-lg font-medium text-orange-600 mb-2">存在验证问题</h3>
                      <p className="text-gray-600 mb-4">请先解决上述验证问题，或选择跳过冲突数据继续导入。</p>
                      <div className="flex space-x-4 justify-center">
                        <Button 
                          variant="outline"
                          onClick={() => handleConflictResolution('skip')}
                        >
                          跳过冲突数据导入
                        </Button>
                        <Button 
                          onClick={() => router.push(`/dashboard/data-upload/import?table=${selectedTable}&fileName=${fileName}`)}
                          className="bg-orange-600 hover:bg-orange-700"
                        >
                          忽略警告继续导入
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}