import axiosInstance from "./axios";
import { API_ENDPOINTS } from "./endpoints";

const BASE_URL = API_ENDPOINTS.SYSTEM;

export interface TableStatus {
  name: string;
  table: string;
  icon: string;
  description: string;
  count: number;
  status: string;
  priority: number;
  error?: string;
}

export interface SystemStatusResponse {
  system_health: string;
  total_records: number;
  empty_tables: number;
  total_tables: number;
  tables: TableStatus[];
  recommendations: Array<{
    type: string;
    message: string;
  }>;
  last_check: string;
  database?: {
    connected: boolean;
    tables: Array<{
      name: string;
      display_name: string;
      row_count: number;
      columns: string[];
      accessible: boolean;
    }>;
  };
}

export interface TableInfoResponse {
  database: {
    connected: boolean;
    tables: Array<{
      name: string;
      display_name: string;
      description: string;
      icon: string;
      row_count: number;
      columns: string[];
      column_count: number;
      accessible: boolean;
      status: string;
      column_details?: Array<{
        name: string;
        type: string;
        nullable: boolean;
        primary_key: boolean;
        foreign_key: boolean;
      }>;
      foreign_keys?: Array<{
        column: string;
        referenced_table: string;
        referenced_column: string;
      }>;
      indexes?: Array<{
        name: string;
        columns: string[];
        unique: boolean;
      }>;
      latest_update?: string;
    }>;
  };
}

// 系统状态服务
export const systemStatusService = {
  // 获取系统状态
  getSystemStatus: async (): Promise<SystemStatusResponse> => {
    const response = await axiosInstance.get<SystemStatusResponse>(`${BASE_URL}/system-status`);
    return response.data;
  },

  // 获取指定表的详细信息
  getTableInfo: async (tableName: string): Promise<TableInfoResponse> => {
    const response = await axiosInstance.get<TableInfoResponse>(`${BASE_URL}/table-info/${tableName}`);
    return response.data;
  },

  // 获取数据质量分析
  getDataQualityAnalysis: async () => {
    const response = await axiosInstance.get(`${BASE_URL}/data-quality-analysis`);
    return response.data;
  },

  // 获取表模板
  getTableTemplates: async () => {
    const response = await axiosInstance.get(`${BASE_URL}/table-templates`);
    return response.data;
  },

  // 下载模板
  downloadTemplate: async (tableName: string) => {
    const response = await axiosInstance.get(`${BASE_URL}/download-template/${tableName}`, {
      responseType: 'blob'
    });
    return response.data;
  }
};

export default systemStatusService;