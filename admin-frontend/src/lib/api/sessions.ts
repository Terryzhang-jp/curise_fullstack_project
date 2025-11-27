/**
 * 会话管理API
 */
import axiosInstance from './axios';

export interface Session {
  session_id: number;
  user_id: number;
  email: string;
  username: string;
  role: string;
  ip_address?: string;
  created_at: string;
  last_activity: string;
  duration_minutes: number;
}

export interface ActiveSessionsResponse {
  total_active: number;
  sessions: Session[];
}

export interface MySession {
  id: number;
  ip_address?: string;
  created_at: string;
  last_activity: string;
  is_current: boolean;
}

export interface MySessionsResponse {
  total: number;
  sessions: MySession[];
}

const sessionsApi = {
  /**
   * 获取所有活跃会话（管理员）
   */
  getActiveSessions: async (): Promise<ActiveSessionsResponse> => {
    const response = await axiosInstance.get('/sessions/active');
    return response.data;
  },

  /**
   * 强制终止会话（管理员）
   */
  terminateSession: async (sessionId: number): Promise<void> => {
    await axiosInstance.post(`/sessions/terminate/${sessionId}`);
  },

  /**
   * 获取我的会话
   */
  getMySessions: async (): Promise<MySessionsResponse> => {
    const response = await axiosInstance.get('/sessions/my-sessions');
    return response.data;
  },
};

export default sessionsApi;
