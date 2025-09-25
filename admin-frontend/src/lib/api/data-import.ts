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
}