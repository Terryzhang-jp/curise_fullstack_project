/**
 * 数据表信息API服务
 * 用于获取数据库表结构、数据统计和支持的表列表
 */

import axiosInstance from './axios';

// 类型定义
export interface TableColumn {
  name: string;
  type: string;
  nullable: boolean;
  primary_key: boolean;
  foreign_key: boolean;
}

export interface ForeignKey {
  column: string;
  referenced_table: string;
  referenced_column: string;
}

export interface TableIndex {
  name: string;
  columns: string[];
  unique: boolean;
}

export interface TableInfo {
  name: string;
  display_name: string;
  description: string;
  icon: string;
  row_count: number;
  columns: string[];
  column_count: number;
  accessible: boolean;
  status: 'active' | 'empty' | 'error';
  column_details: TableColumn[];
  foreign_keys: ForeignKey[];
  indexes: TableIndex[];
  latest_update?: string;
}

export interface SystemTableStatus {
  name: string;
  table: string;
  icon: string;
  description: string;
  count: number;
  status: 'empty' | 'has_data' | 'error';
  priority: number;
  error?: string;
}

export interface SystemStatus {
  system_health: 'excellent' | 'good' | 'needs_attention' | 'poor';
  total_records: number;
  empty_tables: number;
  total_tables: number;
  tables: SystemTableStatus[];
  recommendations: Array<{
    type: 'warning' | 'info' | 'urgent';
    message: string;
  }>;
  last_check: string;
}

export interface SupportedTable {
  table_name: string;
  display_name: string;
  icon: string;
  description: string;
  priority: number;
}

// 数据表API服务
export class DataTableService {
  
  /**
   * 获取指定表的详细信息
   */
  static async getTableInfo(tableName: string): Promise<{
    database: {
      connected: boolean;
      tables: [TableInfo];
    };
  }> {
    const response = await axiosInstance.get(`/api/v1/system/table-info/${tableName}`);
    return response.data;
  }
  
  /**
   * 获取系统所有表的状态概览
   */
  static async getSystemStatus(): Promise<SystemStatus> {
    const response = await axiosInstance.get('/api/v1/system/system-status');
    return response.data;
  }
  
  /**
   * 获取支持的表列表（V3 API）
   */
  static async getSupportedTables(): Promise<{
    success: boolean;
    supported_tables: string[];
    count: number;
  }> {
    const response = await axiosInstance.get('/api/v3/validation/supported-tables');
    return response.data;
  }
  
  /**
   * 检查指定表是否支持
   */
  static async checkTableSupport(tableName: string): Promise<{
    success: boolean;
    table_name: string;
    is_supported: boolean;
    normalized_name?: string;
  }> {
    const response = await axiosInstance.get(`/api/v3/validation/table/${tableName}/supported`);
    return response.data;
  }
  
  /**
   * 获取表模板信息
   */
  static async getTableTemplates(): Promise<{
    templates: Array<{
      table: string;
      name: string;
      icon: string;
      description: string;
      columns: string[];
      required_columns: string[];
      example_data: any[];
      dependencies: string[];
      priority: number;
    }>;
  }> {
    const response = await axiosInstance.get('/api/v1/system/table-templates');
    return response.data;
  }
  
  /**
   * 下载指定表的Excel模板
   */
  static async downloadTemplate(tableName: string): Promise<Blob> {
    const response = await axiosInstance.get(`/api/v1/system/download-template/${tableName}`, {
      responseType: 'blob'
    });
    return response.data;
  }
  
  /**
   * 获取表的前N行数据作为预览
   */
  static async getTablePreview(tableName: string, limit: number = 5): Promise<any[]> {
    try {
      // 这里我们可以调用现有的产品、供应商等API来获取前几条数据
      // 根据不同的表调用不同的API
      const endpoints: { [key: string]: string } = {
        'products': '/api/v1/products',
        'suppliers': '/api/v1/suppliers', 
        'categories': '/api/v1/categories',
        'countries': '/api/v1/countries',
        'ports': '/api/v1/ports',
        'companies': '/api/v1/companies',
        'ships': '/api/v1/ships',
        'users': '/api/v1/users',
        'cruise_orders': '/api/v1/cruise-orders'
      };
      
      const endpoint = endpoints[tableName];
      if (!endpoint) {
        return [];
      }
      
      const response = await axiosInstance.get(endpoint, {
        params: {
          limit: limit,
          offset: 0
        }
      });
      
      // 处理不同API响应格式
      if (response.data.items) {
        return response.data.items;
      } else if (Array.isArray(response.data.data)) {
        return response.data.data.slice(0, limit);
      } else if (Array.isArray(response.data)) {
        return response.data.slice(0, limit);
      }
      
      return [];
    } catch (error) {
      console.error(`Error fetching preview for table ${tableName}:`, error);
      return [];
    }
  }
  
  /**
   * 获取表的完整信息（包含预览数据）
   */
  static async getCompleteTableInfo(tableName: string): Promise<{
    info: TableInfo;
    preview_data: any[];
    system_status: SystemTableStatus | null;
  }> {
    try {
      // 并行获取表信息和预览数据
      const [tableInfoResponse, previewData, systemStatus] = await Promise.all([
        this.getTableInfo(tableName),
        this.getTablePreview(tableName, 5),
        this.getSystemStatus().catch(() => null)
      ]);
      
      const tableInfo = tableInfoResponse.database.tables[0];
      
      // 从系统状态中找到当前表的状态
      const currentTableStatus = systemStatus?.tables.find(t => t.table === tableName) || null;
      
      return {
        info: tableInfo,
        preview_data: previewData,
        system_status: currentTableStatus
      };
    } catch (error) {
      console.error(`Error getting complete table info for ${tableName}:`, error);
      throw error;
    }
  }
  
  /**
   * 格式化表名为显示名称
   */
  static formatTableDisplayName(tableName: string): string {
    const displayNames: { [key: string]: string } = {
      'users': '用户管理',
      'countries': '国家数据',
      'ports': '港口数据', 
      'companies': '公司数据',
      'ships': '船舶数据',
      'categories': '分类数据',
      'suppliers': '供应商数据',
      'products': '产品数据',
      'orders': '订单数据',
      'cruise_orders': '邮轮订单'
    };
    
    return displayNames[tableName] || tableName;
  }
  
  /**
   * 获取表图标
   */
  static getTableIcon(tableName: string): string {
    const icons: { [key: string]: string } = {
      'users': '👥',
      'countries': '🌍',
      'ports': '🚢',
      'companies': '🏢', 
      'ships': '⛵',
      'categories': '📂',
      'suppliers': '🏪',
      'products': '📦',
      'orders': '📋',
      'cruise_orders': '🛳️'
    };
    
    return icons[tableName] || '📊';
  }
}

export default DataTableService;