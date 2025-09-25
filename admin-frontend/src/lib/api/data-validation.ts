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
      console.log(`🔍 开始第二步验证: ${tableName}表，${excelData.length}行数据`);
      
      const response = await axiosInstance.post('/data-validation/compare-with-database', {
        table_name: tableName,
        excel_data: excelData,
        validation_options: options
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
}