/**
 * 数据验证API服务
 * 用于Excel数据与数据库数据的对比验证
 */

import axiosInstance from './axios';

// 验证选项接口
export interface ValidationOptions {
  check_uniqueness: boolean;
  check_foreign_keys: boolean;
  strict_mode: boolean;
}

// SSE事件接口
export interface ProgressEvent {
  type: 'progress';
  current: number;
  total: number;
  step: string;
  step_name: string;
  message: string;
  timestamp: string;
}

export interface StepCompleteEvent {
  type: 'step_complete';
  step: string;
  step_name: string;
  conflicts_found: number;
  message: string;
  timestamp: string;
}

export interface CompleteEvent {
  type: 'complete';
  report: ValidationReport;
  timestamp: string;
}

export interface ErrorEvent {
  type: 'error';
  error_code: string;
  message: string;
  details?: string;
  timestamp: string;
}

export type ValidationEvent = ProgressEvent | StepCompleteEvent | CompleteEvent | ErrorEvent;

export interface ValidationEventHandlers {
  onProgress?: (event: ProgressEvent) => void;
  onStepComplete?: (event: StepCompleteEvent) => void;
  onComplete?: (event: CompleteEvent) => void;
  onError?: (event: ErrorEvent) => void;
}

// 冲突数据接口
export interface ConflictData {
  row_index: number;
  excel_row: Record<string, any>;
  database_row: Record<string, any>;
  conflict_fields: string[];
  conflict_type: 'duplicate' | 'reference_error' | 'business_rule' | 'duplicate_full_row';
  suggestion: string;
  specific_error_message: string;
  affected_columns: string[];
  suggested_action: string;
  severity_level: 'low' | 'medium' | 'high';
}

// 验证报告接口
export interface ValidationReport {
  is_valid: boolean;
  total_rows: number;
  valid_rows: number;
  conflict_rows: number;
  conflicts: ConflictData[];
  summary: {
    uniqueness_conflicts: number;
    foreign_key_conflicts: number;
    business_rule_conflicts: number;
    duplicate_full_row_conflicts: number;
  };
  recommendations: string[];
}

// 数据验证服务
export class DataValidationService {
  /**
   * 根据数据行数计算动态超时时间
   *
   * 公式说明：
   * - 基础时间：30秒（处理网络延迟、服务器启动等）
   * - 每行验证时间：
   *   - 唯一性检查：约 0.2 秒/行（1-2 次 SQL 查询）
   *   - 外键检查：约 0.5 秒/行（3-5 次 SQL 查询）
   *   - 完全重复检查：约 0.1 秒/行（1 次 SQL 查询）
   *   - 业务规则检查：约 0.2 秒/行
   *   - 合计：约 1 秒/行
   * - 安全系数：1.5倍（考虑数据库负载、网络波动）
   *
   * 最终公式：timeout = 30000 + (rowCount * 1000 * 1.5)
   *
   * 示例：
   * - 3 行：30 + 3 * 1.5 = 34.5 秒
   * - 10 行：30 + 10 * 1.5 = 45 秒
   * - 50 行：30 + 50 * 1.5 = 105 秒
   * - 100 行：30 + 100 * 1.5 = 180 秒（3 分钟）
   * - 500 行：30 + 500 * 1.5 = 780 秒（13 分钟）
   *
   * @param rowCount 数据行数
   * @returns 超时时间（毫秒）
   */
  static calculateTimeout(rowCount: number): number {
    const BASE_TIMEOUT = 30000; // 基础超时 30 秒
    const TIME_PER_ROW = 1000;  // 每行预估 1 秒
    const SAFETY_FACTOR = 1.5;  // 安全系数 1.5 倍
    const MAX_TIMEOUT = 600000; // 最大超时 10 分钟

    const calculatedTimeout = BASE_TIMEOUT + (rowCount * TIME_PER_ROW * SAFETY_FACTOR);
    const finalTimeout = Math.min(calculatedTimeout, MAX_TIMEOUT);

    console.log(`📊 动态超时计算: ${rowCount}行数据 → ${Math.round(finalTimeout / 1000)}秒 (${Math.round(finalTimeout)}ms)`);

    return finalTimeout;
  }

  /**
   * 与数据库对比验证Excel数据
   */
  static async compareWithDatabase(
    tableName: string,
    excelData: Record<string, any>[],
    options: ValidationOptions = {
      check_uniqueness: true,
      check_foreign_keys: true,
      strict_mode: false
    }
  ): Promise<ValidationReport> {
    try {
      const rowCount = excelData.length;
      const dynamicTimeout = this.calculateTimeout(rowCount);

      console.log(`🔍 开始第二步验证: ${tableName}表，${rowCount}行数据，超时设置: ${Math.round(dynamicTimeout / 1000)}秒`);

      const response = await axiosInstance.post('/data-validation/compare-with-database', {
        table_name: tableName,
        excel_data: excelData,
        validation_options: options
      }, {
        timeout: dynamicTimeout // 使用动态超时
      });

      console.log('✅ 第二步验证完成:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ 第二步验证失败:', error);
      throw error;
    }
  }


  /**
   * 获取表的唯一性规则
   */
  static getUniqueFields(tableName: string): string[][] {
    const uniqueRules: Record<string, string[][]> = {
      'categories': [['name'], ['code']],
      'products': [['product_name_en', 'country_id'], ['sku']],
      'suppliers': [['name', 'country_id'], ['email']],
      'countries': [['name'], ['code']],
      'ports': [['name', 'country_id']],
      'companies': [['name']],
      'ships': [['name', 'company_id']]
    };
    
    return uniqueRules[tableName] || [['name']];
  }

  /**
   * 获取表的外键字段
   */
  static getForeignKeys(tableName: string): Record<string, string> {
    const foreignKeys: Record<string, Record<string, string>> = {
      'products': {
        'category_id': 'categories',
        'supplier_id': 'suppliers',
        'country_id': 'countries'
      },
      'suppliers': {
        'country_id': 'countries'
      },
      'ports': {
        'country_id': 'countries'
      },
      'ships': {
        'company_id': 'companies'
      }
    };

    return foreignKeys[tableName] || {};
  }

  /**
   * 流式验证 - 使用 Server-Sent Events 实时接收进度
   *
   * @param tableName 表名
   * @param excelData Excel数据
   * @param options 验证选项
   * @param handlers 事件处理器
   * @returns 取消函数
   */
  static streamValidation(
    tableName: string,
    excelData: Record<string, any>[],
    options: ValidationOptions,
    handlers: ValidationEventHandlers
  ): () => void {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
    const apiVersion = process.env.NEXT_PUBLIC_API_VERSION || '/api/v1';

    // 使用 AbortController 支持取消
    const abortController = new AbortController();

    // 启动 fetch 请求
    fetch(`${baseUrl}${apiVersion}/data-validation/compare-with-database-stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      },
      body: JSON.stringify({
        table_name: tableName,
        excel_data: excelData,
        validation_options: options
      }),
      signal: abortController.signal
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) {
          throw new Error('Failed to get response reader');
        }

        let buffer = '';

        // 持续读取流
        while (true) {
          const { value, done } = await reader.read();

          if (done) {
            console.log('✅ SSE stream closed');
            break;
          }

          // 解码数据块
          buffer += decoder.decode(value, { stream: true });

          // 处理完整的SSE消息（以\n\n分隔）
          const messages = buffer.split('\n\n');
          buffer = messages.pop() || ''; // 保留不完整的消息

          for (const message of messages) {
            if (!message.trim()) continue;

            // 跳过心跳消息
            if (message.trim().startsWith(':')) continue;

            // 解析SSE格式: event: xxx\ndata: {...}
            const lines = message.split('\n');
            let eventType = 'message'; // 默认事件类型
            let eventData = '';

            for (const line of lines) {
              if (line.startsWith('event: ')) {
                eventType = line.substring(7).trim();
              } else if (line.startsWith('data: ')) {
                eventData = line.substring(6).trim();
              }
            }

            if (!eventData) continue;

            try {
              const data = JSON.parse(eventData);

              // 根据事件类型调用对应的处理函数
              switch (data.type) {
                case 'progress':
                  handlers.onProgress?.(data as ProgressEvent);
                  break;
                case 'step_complete':
                  handlers.onStepComplete?.(data as StepCompleteEvent);
                  break;
                case 'complete':
                  handlers.onComplete?.(data as CompleteEvent);
                  break;
                case 'error':
                  handlers.onError?.(data as ErrorEvent);
                  break;
              }
            } catch (error) {
              console.error('❌ Failed to parse SSE data:', error);
            }
          }
        }
      })
      .catch((error) => {
        if (error.name === 'AbortError') {
          console.log('🛑 Validation cancelled by user');
        } else {
          console.error('❌ SSE connection error:', error);
          handlers.onError?.({
            type: 'error',
            error_code: 'CONNECTION_ERROR',
            message: error.message,
            timestamp: new Date().toISOString()
          });
        }
      });

    // 返回取消函数
    return () => {
      console.log('🛑 Cancelling validation...');
      abortController.abort();
    };
  }
}