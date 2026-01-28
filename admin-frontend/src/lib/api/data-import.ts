/**
 * 数据导入API服务
 * 用于将验证过的Excel数据导入到数据库
 */

import axiosInstance from './axios';

// 导入请求接口
export interface ImportRequest {
  table_name: string;
  excel_data: Record<string, any>[];
}

// SSE事件接口
export interface ProgressEvent {
  type: 'progress';
  row_index: number;
  total_rows: number;
  status: 'processing' | 'success' | 'error';
  progress_percent: number;
  message: string;
  error?: string;
  timestamp: string;
}

export interface CompleteEvent {
  type: 'complete';
  result: ImportResult;
  timestamp: string;
}

export interface ErrorEvent {
  type: 'error';
  error_code: string;
  message: string;
  timestamp: string;
}

export type ImportEvent = ProgressEvent | CompleteEvent | ErrorEvent;

export interface ImportEventHandlers {
  onProgress?: (event: ProgressEvent) => void;
  onComplete?: (event: CompleteEvent) => void;
  onError?: (event: ErrorEvent) => void;
}

// 导入结果接口
export interface ImportResult {
  is_success: boolean;
  total_rows: number;
  success_rows: number;
  error_rows: number;
  errors: {
    row_index: number;
    data: Record<string, any>;
    error: string;
  }[];
}

// 验证结果接口
export interface ImportValidationResult {
  is_valid: boolean;
  imported_count: number;  // 本次导入的数量
  total_count: number;     // 数据库总记录数
  missing_records: {
    index: number;
    data: Record<string, any>;
  }[];
}

// 数据导入服务
export class DataImportService {
  /**
   * 根据数据行数计算动态超时时间
   *
   * 公式说明：
   * - 基础时间：30秒（处理网络延迟、服务器启动等）
   * - 每行导入时间：
   *   - 数据清理：约 0.1 秒/行
   *   - 数据库插入：约 0.3 秒/行
   *   - 事务提交：约 0.6 秒/行
   *   - 合计：约 1.5 秒/行（比验证慢，因为有写入操作）
   * - 安全系数：1.5倍（考虑数据库负载、网络波动）
   *
   * 最终公式：timeout = 30000 + (rowCount * 1500 * 1.5)
   *
   * 示例：
   * - 3 行：30 + 3 * 2.25 = 36.75 秒
   * - 10 行：30 + 10 * 2.25 = 52.5 秒
   * - 50 行：30 + 50 * 2.25 = 142.5 秒（~2.4 分钟）
   * - 100 行：30 + 100 * 2.25 = 255 秒（~4.3 分钟）
   * - 200 行：30 + 200 * 2.25 = 480 秒（8 分钟）
   *
   * @param rowCount 数据行数
   * @returns 超时时间（毫秒）
   */
  static calculateTimeout(rowCount: number): number {
    const BASE_TIMEOUT = 30000; // 基础超时 30 秒
    const TIME_PER_ROW = 1500;  // 每行预估 1.5 秒（导入比验证慢）
    const SAFETY_FACTOR = 1.5;  // 安全系数 1.5 倍
    const MAX_TIMEOUT = 600000; // 最大超时 10 分钟

    const calculatedTimeout = BASE_TIMEOUT + (rowCount * TIME_PER_ROW * SAFETY_FACTOR);
    const finalTimeout = Math.min(calculatedTimeout, MAX_TIMEOUT);

    console.log(`📊 动态超时计算（导入）: ${rowCount}行数据 → ${Math.round(finalTimeout / 1000)}秒 (${Math.round(finalTimeout)}ms)`);

    return finalTimeout;
  }

  /**
   * 导入数据到数据库
   */
  static async importData(
    tableName: string,
    excelData: Record<string, any>[]
  ): Promise<ImportResult> {
    try {
      console.log(`🚀 开始导入数据到表 ${tableName}，共 ${excelData.length} 行`);
      
      const response = await axiosInstance.post('/data-import/import', {
        table_name: tableName,
        excel_data: excelData
      });

      console.log('✅ 数据导入完成:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ 数据导入失败:', error);
      throw error;
    }
  }

  /**
   * 验证导入的数据
   */
  static async validateImport(
    tableName: string,
    expectedData: Record<string, any>[]
  ): Promise<ImportValidationResult> {
    try {
      console.log(`🔍 开始验证导入结果，表 ${tableName}，期望 ${expectedData.length} 行`);
      
      const response = await axiosInstance.post('/data-import/validate-import', {
        table_name: tableName,
        excel_data: expectedData
      });

      console.log('✅ 导入验证完成:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ 导入验证失败:', error);
      throw error;
    }
  }

  /**
   * 获取支持的数据表列表
   */
  static async getSupportedTables(): Promise<string[]> {
    try {
      const response = await axiosInstance.get('/data-import/supported-tables');
      return response.data.supported_tables;
    } catch (error: any) {
      console.error('❌ 获取支持表列表失败:', error);
      throw error;
    }
  }

  /**
   * 流式导入 - 使用 Server-Sent Events 实时接收进度
   *
   * @param tableName 表名
   * @param excelData Excel数据
   * @param importMode 导入模式 (insert_only, skip_duplicates, upsert, update_only, replace)
   * @param handlers 事件处理器
   * @returns 取消函数
   */
  static streamImport(
    tableName: string,
    excelData: Record<string, any>[],
    importMode: string = 'insert_only',
    handlers: ImportEventHandlers
  ): () => void {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
    const apiVersion = process.env.NEXT_PUBLIC_API_VERSION || '/api/v1';

    console.log(`📤 发起流式导入请求: table=${tableName}, mode=${importMode}, rows=${excelData.length}`);

    // 使用 AbortController 支持取消
    const abortController = new AbortController();

    // 启动 fetch 请求
    fetch(`${baseUrl}${apiVersion}/data-import/import-stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      },
      body: JSON.stringify({
        table_name: tableName,
        excel_data: excelData,
        import_mode: importMode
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

          // 处理完整的SSE消息（以\\n\\n分隔）
          const messages = buffer.split('\\n\\n');
          buffer = messages.pop() || ''; // 保留不完整的消息

          for (const message of messages) {
            if (!message.trim()) continue;

            // 跳过心跳消息
            if (message.trim().startsWith(':')) continue;

            // 解析SSE格式: event: xxx\\ndata: {...}
            const lines = message.split('\\n');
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
          console.log('🛑 Import cancelled by user');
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
      console.log('🛑 Cancelling import...');
      abortController.abort();
    };
  }
}