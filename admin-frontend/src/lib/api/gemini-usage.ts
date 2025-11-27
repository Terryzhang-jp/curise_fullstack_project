/**
 * Gemini API使用量统计和配额检查API客户端
 */

import axiosInstance from './axios';

export interface GeminiUsageStats {
  month_year: string;
  total_calls: number;
  total_tokens: number;
  total_cost: number;
  successful_calls: number;
  failed_calls: number;
  avg_processing_time: number;
  quota_limit: number;
  remaining_calls: number;
  usage_percentage: number;
  is_quota_exceeded: boolean;
}

export interface QuotaCheckResponse {
  quota_available: boolean;
  current_usage: number;
  quota_limit: number;
  remaining: number;
  month_year: string;
}

export interface GeminiAPIUsageRecord {
  id: number;
  user_id?: number;
  upload_id?: number;
  file_name?: string;
  request_type: string;
  model_name: string;
  total_tokens: number;
  total_cost: number;
  processing_time?: number;
  pdf_pages?: number;
  products_extracted?: number;
  status: string;
  created_at: string;
  month_year: string;
}

export interface MonthlyTrendData {
  month_year: string;
  total_calls: number;
  total_tokens: number;
  total_cost: number;
  successful_calls: number;
  failed_calls: number;
  quota_limit: number;
  usage_percentage: number;
}

export const geminiUsageApi = {
  /**
   * 获取当月使用统计
   */
  getCurrentMonthStats: async (): Promise<GeminiUsageStats> => {
    const response = await axiosInstance.get('/gemini-usage/stats/current-month');
    return response.data;
  },

  /**
   * 检查配额是否可用
   */
  checkQuota: async (): Promise<QuotaCheckResponse> => {
    const response = await axiosInstance.get('/gemini-usage/check-quota');
    return response.data;
  },

  /**
   * 获取使用历史记录
   * @param limit 返回记录数量限制（默认50）
   */
  getUsageHistory: async (limit: number = 50): Promise<GeminiAPIUsageRecord[]> => {
    const response = await axiosInstance.get('/gemini-usage/history', {
      params: { limit }
    });
    return response.data;
  },

  /**
   * 获取月度趋势数据
   * @param months 月份数量（默认6个月）
   */
  getMonthlyTrend: async (months: number = 6): Promise<MonthlyTrendData[]> => {
    const response = await axiosInstance.get('/gemini-usage/stats/monthly-trend', {
      params: { months }
    });
    return response.data;
  },
};
