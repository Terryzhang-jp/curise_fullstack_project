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
import { usePageTranslation } from '@/lib/i18n/hooks';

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
  tp: (key: string) => string;
}

const StepProgress: React.FC<StepProgressProps> = ({ steps, currentStep, tp }) => {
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
                {tp('step_status.completed')}
              </Badge>
            )}
            {step.status === 'error' && (
              <Badge variant="destructive">{tp('step_status.failed')}</Badge>
            )}
            {step.status === 'running' && (
              <Badge variant="outline" className="border-blue-500 text-blue-600">
                {tp('step_status.in_progress')}
              </Badge>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};


// 翻译后端验证消息的函数
const translateBackendMessage = (message: string, tp: (key: string, params?: any) => string): string => {
  // 检查是否是后端翻译键格式
  if (message.includes('VALIDATION_')) {
    const parts = message.split('|');
    const key = parts[0];

    if (key === 'VALIDATION_DUPLICATE_FIELDS_ERROR' && parts.length >= 4) {
      return tp('validation_messages_backend.VALIDATION_DUPLICATE_FIELDS_ERROR', {
        row: parts[1],
        fields: parts[2],
        id: parts[3]
      });
    }
    if (key === 'VALIDATION_DUPLICATE_FIELDS_SUGGESTION' && parts.length >= 2) {
      return tp('validation_messages_backend.VALIDATION_DUPLICATE_FIELDS_SUGGESTION', {
        fields: parts[1]
      });
    }
    if (key === 'VALIDATION_DUPLICATE_FIELDS_ACTION') {
      return tp('validation_messages_backend.VALIDATION_DUPLICATE_FIELDS_ACTION');
    }
    if (key === 'VALIDATION_FOREIGN_KEY_ERROR' && parts.length >= 5) {
      return tp('validation_messages_backend.VALIDATION_FOREIGN_KEY_ERROR', {
        row: parts[1],
        field: parts[2],
        value: parts[3],
        table: parts[4]
      });
    }
    if (key === 'VALIDATION_FOREIGN_KEY_SUGGESTION' && parts.length >= 4) {
      return tp('validation_messages_backend.VALIDATION_FOREIGN_KEY_SUGGESTION', {
        field: parts[1],
        value: parts[2],
        table: parts[3]
      });
    }
    if (key === 'VALIDATION_FOREIGN_KEY_ACTION' && parts.length >= 3) {
      return tp('validation_messages_backend.VALIDATION_FOREIGN_KEY_ACTION', {
        field: parts[1],
        table: parts[2]
      });
    }
    if (key === 'VALIDATION_DUPLICATE_ROW_ERROR' && parts.length >= 3) {
      return tp('validation_messages_backend.VALIDATION_DUPLICATE_ROW_ERROR', {
        row: parts[1],
        id: parts[2]
      });
    }
    if (key === 'VALIDATION_DUPLICATE_ROW_SUGGESTION') {
      return tp('validation_messages_backend.VALIDATION_DUPLICATE_ROW_SUGGESTION');
    }
    if (key === 'VALIDATION_DUPLICATE_ROW_ACTION') {
      return tp('validation_messages_backend.VALIDATION_DUPLICATE_ROW_ACTION');
    }
  }

  // 如果不是翻译键格式，返回原消息
  return message;
};

// 主验证页面
export default function ValidationPage() {
  const { tp } = usePageTranslation('data-upload-validation');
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

  // 行级进度状态
  const [currentRow, setCurrentRow] = useState(0);
  const [totalRows, setTotalRows] = useState(0);
  const [currentStepKey, setCurrentStepKey] = useState<string>('');
  const [currentStepName, setCurrentStepName] = useState<string>('');
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [cancelValidation, setCancelValidation] = useState<(() => void) | null>(null);
  
  // 第二阶段验证步骤定义
  const [step2ValidationSteps, setStep2ValidationSteps] = useState<ValidationStep[]>([
    {
      id: 'uniqueness-check',
      title: tp('validation_steps.uniqueness_check.title'),
      description: tp('validation_steps.uniqueness_check.description'),
      status: 'pending'
    },
    {
      id: 'foreign-key-check',
      title: tp('validation_steps.foreign_key_check.title'),
      description: tp('validation_steps.foreign_key_check.description'),
      status: 'pending'
    },
    {
      id: 'duplicate-full-row-check',
      title: tp('validation_steps.duplicate_full_row_check.title'),
      description: tp('validation_steps.duplicate_full_row_check.description'),
      status: 'pending'
    },
    {
      id: 'business-rules-check',
      title: tp('validation_steps.business_rules_check.title'),
      description: tp('validation_steps.business_rules_check.description'),
      status: 'pending'
    }
  ]);
  
  // 验证步骤定义
  const [validationSteps, setValidationSteps] = useState<ValidationStep[]>([
    {
      id: 'column-completeness',
      title: tp('validation_steps.column_completeness.title'),
      description: tp('validation_steps.column_completeness.description'),
      status: 'pending'
    },
    {
      id: 'required-fields',
      title: tp('validation_steps.required_fields.title'),
      description: tp('validation_steps.required_fields.description'),
      status: 'pending'
    },
    {
      id: 'duplicate-rows',
      title: tp('validation_steps.duplicate_rows.title'),
      description: tp('validation_steps.duplicate_rows.description'),
      status: 'pending'
    },
    {
      id: 'empty-required',
      title: tp('validation_steps.empty_required.title'),
      description: tp('validation_steps.empty_required.description'),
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
      alert(tp('alerts.excel_not_loaded'));
      return;
    }
    
    if (!tableInfo) {
      alert(tp('alerts.table_info_not_loaded'));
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

  // 开始第二步验证（使用流式API）
  const startStep2Validation = useCallback(async () => {
    if (!excelData || !selectedTable) {
      alert(tp('alerts.data_not_ready'));
      return;
    }

    // 防止重复调用
    if (step2Validating) {
      console.log('⚠️ 第二步验证已在进行中，跳过重复调用');
      return;
    }

    console.log('🚀 开始第二步流式验证：与数据库对比');
    setStep2Validating(true);
    setStep2Results(null);
    setStep2CurrentStep(-1);
    setCurrentRow(0);
    setTotalRows(excelData.data.length);

    // 重置第二步验证状态
    setStep2ValidationSteps(steps => steps.map(step => ({ ...step, status: 'pending', error: undefined })));

    // 启动流式验证
    const cancel = DataValidationService.streamValidation(
      selectedTable,
      excelData.data,
      {
        check_uniqueness: true,
        check_foreign_keys: true,
        strict_mode: false
      },
      {
        // 进度事件处理
        onProgress: (event) => {
          console.log('📊 进度更新:', event);
          setCurrentRow(event.current);
          setTotalRows(event.total);
          setCurrentStepKey(event.step);
          setCurrentStepName(event.step_name);
          setProgressMessage(event.message);

          // 更新对应步骤为运行状态
          setStep2ValidationSteps(steps =>
            steps.map(step =>
              step.id === `${event.step}-check` || step.id === event.step.replace('_', '-') + '-check'
                ? { ...step, status: 'running' }
                : step
            )
          );
        },

        // 步骤完成处理
        onStepComplete: (event) => {
          console.log('✅ 步骤完成:', event);

          // 根据步骤类型更新对应的验证步骤状态
          const stepId = `${event.step.replace('_', '-')}-check`;
          setStep2ValidationSteps(steps =>
            steps.map(step =>
              step.id === stepId
                ? {
                    ...step,
                    status: event.conflicts_found > 0 ? 'error' : 'success',
                    error: event.conflicts_found > 0 ? tp('validation_messages.conflicts_found_step', { count: event.conflicts_found }) : undefined
                  }
                : step
            )
          );
        },

        // 完成事件处理
        onComplete: (event) => {
          console.log('🎉 验证完成:', event.report);
          setStep2Results(event.report);
          setStep2Validating(false);
          setCancelValidation(null);

          // 最终更新所有步骤状态
          setStep2ValidationSteps(steps => steps.map((step) => {
            let hasError = false;
            let errorMessage = '';

            switch (step.id) {
              case 'uniqueness-check':
                hasError = event.report.summary.uniqueness_conflicts > 0;
                errorMessage = hasError ? tp('validation_messages.uniqueness_conflicts', { count: event.report.summary.uniqueness_conflicts }) : '';
                break;
              case 'foreign-key-check':
                hasError = event.report.summary.foreign_key_conflicts > 0;
                errorMessage = hasError ? tp('validation_messages.foreign_key_conflicts', { count: event.report.summary.foreign_key_conflicts }) : '';
                break;
              case 'duplicate-full-row-check':
                hasError = (event.report.summary.duplicate_full_row_conflicts || 0) > 0;
                errorMessage = hasError ? tp('validation_messages.duplicate_full_rows', { count: event.report.summary.duplicate_full_row_conflicts }) : '';
                break;
              case 'business-rules-check':
                hasError = event.report.summary.business_rule_conflicts > 0;
                errorMessage = hasError ? tp('validation_messages.business_rule_conflicts', { count: event.report.summary.business_rule_conflicts }) : '';
                break;
            }

            return {
              ...step,
              status: hasError ? 'error' : 'success',
              error: errorMessage
            };
          }));
        },

        // 错误事件处理
        onError: (event) => {
          console.error('❌ 验证错误:', event);
          alert(tp('validation_messages.validation_failed_message', { message: event.message }));
          setStep2Validating(false);
          setCancelValidation(null);

          // 标记当前步骤为失败
          if (currentStepKey) {
            const stepId = `${currentStepKey.replace('_', '-')}-check`;
            setStep2ValidationSteps(steps =>
              steps.map(step =>
                step.id === stepId
                  ? { ...step, status: 'error', error: event.message }
                  : step
              )
            );
          }
        }
      }
    );

    // 保存取消函数
    setCancelValidation(() => cancel);
  }, [excelData, selectedTable, currentStepKey]);

  // 取消验证
  const handleCancelValidation = useCallback(() => {
    if (cancelValidation) {
      cancelValidation();
      setStep2Validating(false);
      setCancelValidation(null);
      setCurrentRow(0);
      setTotalRows(0);
      setProgressMessage('');
      console.log('🛑 用户取消验证');
    }
  }, [cancelValidation]);

  // 处理冲突解决
  const handleConflictResolution = useCallback((action: 'skip' | 'update' | 'cancel') => {
    console.log('用户选择的冲突处理方式:', action);

    switch (action) {
      case 'cancel':
        router.push('/dashboard/data-upload');
        break;
      case 'skip':
        // 跳过冲突数据 - 使用skip_duplicates模式导入
        router.push(`/dashboard/data-upload/import?table=${selectedTable}&fileName=${fileName}&conflictMode=skip_duplicates`);
        break;
      case 'update':
        // 更新现有数据 - 使用upsert模式导入
        router.push(`/dashboard/data-upload/import?table=${selectedTable}&fileName=${fileName}&conflictMode=upsert`);
        break;
    }
  }, [router, selectedTable, fileName]);

  // 执行具体的验证步骤
  const executeValidationStep = async (stepId: string, data: ExcelData | null): Promise<ValidationResult> => {
    if (!data || !tableInfo) {
      return { isValid: false, message: tp('validation_messages.excel_or_table_not_loaded') };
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
            message: tp('validation_messages.missing_required_columns', { columns: missingRequired.join(', ') }),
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
          message: tp('validation_messages.columns_valid', { count: data.headers.length }),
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
            message: tp('validation_messages.missing_excel_fields', { fields: missingRequired.join(', ') }),
            details: { 
              missingRequired,
              note: tp('validation_messages.auto_increment_note')
            }
          };
        }
        
        return { 
          isValid: true, 
          message: tp('validation_messages.all_required_present', { count: requiredColumns.length })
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
            message: tp('validation_messages.duplicate_rows_found', { count: duplicateRows.length }),
            details: {
              duplicateRows,
              duplicateRowNumbers: duplicateRows.map(i => i + 2)
            }
          };
        }

        return {
          isValid: true,
          message: tp('validation_messages.no_duplicates_found', { count: data.rows.length })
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
            message: tp('validation_messages.empty_required_fields', { count: emptyFields.length }),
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
          message: tp('validation_messages.all_required_filled', { count: requiredColumns.length })
        };
      }

      default:
        return { isValid: false, message: tp('validation_messages.unknown_step') };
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
            {tp('page_header.back_button')}
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{tp('page_header.title')}</h1>
            <p className="text-gray-600 mt-1">
              {tp('page_header.description')}
            </p>
          </div>
        </div>
      </div>

      {/* 文件信息 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {tp('file_info.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <span className="text-sm font-medium text-gray-700">{tp('file_info.target_table')}</span>
              <p className="text-lg font-semibold mb-2">{selectedTable}</p>
              {loadingTableInfo ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-gray-600">{tp('file_info.loading_structure')}</span>
                </div>
              ) : tableInfo ? (
                <div className="text-sm text-gray-600">
                  <p>{tp('file_info.total_fields', { count: tableInfo.column_count })}</p>
                  <p>{tp('file_info.required_fields', { count: tableInfo.column_details.filter(col => !col.nullable || col.primary_key).length })}</p>
                  <p>{tp('file_info.data_rows', { count: tableInfo.row_count })}</p>
                </div>
              ) : (
                <p className="text-sm text-red-600">{tp('file_info.structure_load_failed')}</p>
              )}
            </div>
            <div>
              <span className="text-sm font-medium text-gray-700">{tp('file_info.uploaded_file')}</span>
              <p className="text-lg font-semibold mb-2">{fileName}</p>
              {excelData ? (
                <div className="text-sm text-gray-600">
                  <p>{tp('file_info.excel_columns', { count: excelData.headers.length })}</p>
                  <p>{tp('file_info.data_rows', { count: excelData.rows.length })}</p>
                  <p>{tp('file_info.column_names', {
                    names: excelData.headers.slice(0, 3).join(', '),
                    more: excelData.headers.length > 3 ? '...' : ''
                  })}</p>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm text-gray-600">{tp('file_info.parsing_file')}</span>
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
            {tp('step1.title')}
          </CardTitle>
          <CardDescription>
            {tp('step1.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <StepProgress steps={validationSteps} currentStep={currentStep} tp={tp} />
          
          <div className="flex justify-center">
            <Button 
              onClick={startValidation}
              disabled={isValidating || !excelData || !tableInfo || loadingTableInfo}
              className="min-w-32"
            >
              {isValidating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {tp('step1.validating')}
                </>
              ) : !excelData ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {tp('step1.loading_file')}
                </>
              ) : !tableInfo ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {tp('step1.loading_table_info')}
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  {tp('step1.start_validation')}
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
              {tp('step2.title')}
            </CardTitle>
            <CardDescription>
              {tp('step2.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!step2Validating && !step2Results && (
              <div className="text-center py-8">
                <Database className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600 mb-4">{tp('step2.prepare_message')}</p>
                <Button 
                  onClick={startStep2Validation} 
                  disabled={step2Validating}
                  className="min-w-32"
                >
                  {step2Validating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {tp('step2.validating_database')}
                    </>
                  ) : (
                    <>
                      <Database className="h-4 w-4 mr-2" />
                      {tp('step2.start_database_validation')}
                    </>
                  )}
                </Button>
              </div>
            )}

            {step2Validating && (
              <div className="space-y-6">
                {/* 行级进度显示 */}
                <div className="bg-white rounded-lg border p-6">
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">
                        {currentStepName || tp('progress.preparing')}
                      </span>
                      <span className="text-sm text-gray-500">
                        {tp('progress.row_count', { current: currentRow, total: totalRows })}
                      </span>
                    </div>

                    {/* 进度条 */}
                    <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                      <div
                        className="bg-blue-600 h-full transition-all duration-300 ease-out flex items-center justify-center text-xs text-white font-medium"
                        style={{ width: `${totalRows > 0 ? Math.round((currentRow / totalRows) * 100) : 0}%` }}
                      >
                        {totalRows > 0 && Math.round((currentRow / totalRows) * 100) > 10 && `${Math.round((currentRow / totalRows) * 100)}%`}
                      </div>
                    </div>
                  </div>

                  {/* 详细信息 */}
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>{progressMessage}</p>

                    {totalRows > 0 && currentRow > 0 && currentRow < totalRows && (
                      <p className="text-gray-500">
                        {tp('progress.estimated_time', { minutes: Math.floor((totalRows - currentRow) * 1.0 / 60), seconds: Math.floor((totalRows - currentRow) * 1.0) % 60 })}
                      </p>
                    )}
                  </div>

                  {/* 取消按钮 */}
                  <div className="mt-4">
                    <button
                      onClick={handleCancelValidation}
                      className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
                    >
                      {tp('progress.cancel_validation')}
                    </button>
                  </div>
                </div>

                {/* 验证步骤进度 */}
                <StepProgress steps={step2ValidationSteps} currentStep={step2CurrentStep} tp={tp} />
              </div>
            )}

            {step2Results && !step2Validating && (
              <div className="space-y-6">
                <StepProgress steps={step2ValidationSteps} currentStep={-1} tp={tp} />
                
                {/* 验证结果展示 */}
                <div className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex items-center gap-2 mb-3">
                    {step2Results.is_valid ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-amber-600" />
                    )}
                    <h3 className="font-medium text-gray-900">{tp('results.title')}</h3>
                  </div>
                  <div className="grid grid-cols-4 gap-4 text-center text-sm">
                    <div>
                      <div className="text-xl font-semibold text-gray-700">{step2Results.total_rows}</div>
                      <div className="text-gray-600">{tp('results.total_rows')}</div>
                    </div>
                    <div>
                      <div className="text-xl font-semibold text-green-600">{step2Results.valid_rows}</div>
                      <div className="text-gray-600">{tp('results.valid_rows')}</div>
                    </div>
                    <div>
                      <div className="text-xl font-semibold text-amber-600">{step2Results.conflict_rows}</div>
                      <div className="text-gray-600">{tp('results.conflict_rows')}</div>
                    </div>
                    <div>
                      <div className="text-xl font-semibold text-red-600">
                        {step2Results.summary.uniqueness_conflicts + step2Results.summary.foreign_key_conflicts +
                         step2Results.summary.business_rule_conflicts + (step2Results.summary.duplicate_full_row_conflicts || 0)}
                      </div>
                      <div className="text-gray-600">{tp('results.total_conflicts')}</div>
                    </div>
                  </div>
                </div>

                {/* 冲突详情 */}
                {step2Results.conflicts.length > 0 && (
                  <div className="border rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-3">
                      {tp('results.conflicts_found', { count: step2Results.conflicts.length })}
                    </h3>
                    <div className="space-y-3">
                      {step2Results.conflicts.map((conflict: any, index: number) => (
                        <div key={index} className="border rounded p-3 bg-gray-50">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2 text-sm">
                              <span className="font-medium">{tp('results.row_number', { number: conflict.row_index + 2 })}</span>
                              <span className="px-2 py-1 bg-white border rounded text-xs">
                                {conflict.conflict_type === 'duplicate' ? tp('conflict_types.duplicate') :
                                 conflict.conflict_type === 'reference_error' ? tp('conflict_types.reference_error') :
                                 conflict.conflict_type === 'duplicate_full_row' ? tp('conflict_types.duplicate_full_row') : tp('conflict_types.business_rules')}
                              </span>
                              {conflict.severity_level === 'high' && (
                                <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">{tp('conflict_types.high_severity')}</span>
                              )}
                            </div>
                          </div>

                          <div className="text-sm text-gray-700 space-y-1">
                            {conflict.specific_error_message && (
                              <div><strong>{tp('results.error_label')}</strong> {translateBackendMessage(conflict.specific_error_message, tp)}</div>
                            )}
                            <div><strong>{tp('results.suggestion_label')}</strong> {translateBackendMessage(conflict.suggestion, tp)}</div>
                            {conflict.suggested_action && (
                              <div><strong>{tp('results.action_label')}</strong> {translateBackendMessage(conflict.suggested_action, tp)}</div>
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
                      <h3 className="text-lg font-medium mb-2">{tp('import_actions.validation_passed')}</h3>
                      <p className="text-gray-600 mb-4">{tp('import_actions.ready_to_import')}</p>
                      <Button
                        onClick={() => router.push(`/dashboard/data-upload/import?table=${selectedTable}&fileName=${fileName}`)}
                        size="lg"
                        className="w-full max-w-md"
                      >
                        {tp('import_actions.start_import')}
                      </Button>
                    </div>
                  </div>
                )}
                
                {!step2Results.is_valid && (
                  <div className="pt-6 border-t">
                    <div className="text-center">
                      <h3 className="text-lg font-medium text-orange-600 mb-2">{tp('import_actions.validation_issues')}</h3>
                      <p className="text-gray-600 mb-4">{tp('import_actions.resolve_or_skip')}</p>
                      <div className="flex space-x-4 justify-center">
                        <Button
                          variant="outline"
                          onClick={() => handleConflictResolution('skip')}
                        >
                          {tp('import_actions.skip_conflicts')}
                        </Button>
                        <Button
                          onClick={() => router.push(`/dashboard/data-upload/import?table=${selectedTable}&fileName=${fileName}`)}
                          className="bg-orange-600 hover:bg-orange-700"
                        >
                          {tp('import_actions.ignore_warnings')}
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