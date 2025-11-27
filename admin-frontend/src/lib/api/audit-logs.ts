/**
 * 审计日志API
 */
import axiosInstance from './axios';

export interface AuditLog {
  id: number;
  user_id?: number;
  action: string;
  resource_type?: string;
  resource_id?: number;
  details?: any;
  ip_address?: string;
  created_at: string;
  user_email?: string;
}

export interface AuditLogStats {
  period_days: number;
  action_stats: Array<{ action: string; count: number }>;
  top_users: Array<{ email: string; count: number }>;
}

const auditLogsApi = {
  /**
   * 获取审计日志列表
   */
  getLogs: async (params?: {
    skip?: number;
    limit?: number;
    action?: string;
    user_id?: number;
    days?: number;
  }): Promise<AuditLog[]> => {
    const response = await axiosInstance.get('/audit-logs/', { params });
    return response.data;
  },

  /**
   * 获取审计日志统计
   */
  getStats: async (days: number = 7): Promise<AuditLogStats> => {
    const response = await axiosInstance.get('/audit-logs/stats', {
      params: { days }
    });
    return response.data;
  },
};

export default auditLogsApi;
