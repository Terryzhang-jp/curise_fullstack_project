'use client';

import { useState, useEffect } from 'react';
import auditLogsApi from '@/lib/api/audit-logs';
import { toast } from 'react-hot-toast';

interface AuditLog {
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

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    loadLogs();
    loadStats();
  }, [actionFilter]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const data = await auditLogsApi.getLogs({
        action: actionFilter || undefined,
        limit: 100
      });
      setLogs(data);
    } catch (error: any) {
      console.error('加载审计日志失败:', error);
      toast.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await auditLogsApi.getStats(7);
      setStats(data);
    } catch (error) {
      console.error('加载统计失败:', error);
    }
  };

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case 'login':
        return 'bg-green-100 text-green-800';
      case 'logout':
        return 'bg-gray-100 text-gray-800';
      case 'delete':
      case 'terminate_session':
        return 'bg-red-100 text-red-800';
      case 'reset_password':
      case 'unlock_user':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const formatAction = (action: string) => {
    const actionMap: Record<string, string> = {
      'login': '登录',
      'logout': '登出',
      'create': '创建',
      'delete': '删除',
      'update': '更新',
      'reset_password': '重置密码',
      'unlock_user': '解锁用户',
      'terminate_session': '终止会话',
      'change_password': '修改密码'
    };
    return actionMap[action] || action;
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">操作日志</h1>
        <p className="text-sm text-gray-600 mt-1">查看系统操作记录和用户活动</p>
      </div>

      {/* 统计卡片 */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">最近7天操作</div>
            <div className="text-2xl font-bold text-gray-900 mt-1">
              {stats.action_stats.reduce((sum: number, item: any) => sum + item.count, 0)}
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">活跃用户</div>
            <div className="text-2xl font-bold text-gray-900 mt-1">
              {stats.top_users.length}
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-600">操作类型</div>
            <div className="text-2xl font-bold text-gray-900 mt-1">
              {stats.action_stats.length}
            </div>
          </div>
        </div>
      )}

      {/* 筛选器 */}
      <div className="mb-4 flex gap-4">
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">全部操作</option>
          <option value="login">登录</option>
          <option value="logout">登出</option>
          <option value="create">创建</option>
          <option value="delete">删除</option>
          <option value="update">更新</option>
          <option value="reset_password">重置密码</option>
          <option value="unlock_user">解锁用户</option>
          <option value="terminate_session">终止会话</option>
          <option value="change_password">修改密码</option>
        </select>

        <button
          onClick={loadLogs}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          刷新
        </button>
      </div>

      {/* 日志列表 */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500">
            加载中...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            暂无日志记录
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">时间</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">资源</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP地址</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">详情</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(log.created_at).toLocaleString('zh-CN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.user_email || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getActionBadgeColor(log.action)}`}>
                        {formatAction(log.action)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.resource_type ? `${log.resource_type} #${log.resource_id}` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {log.ip_address || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {log.details ? (
                        <details className="cursor-pointer">
                          <summary className="text-blue-600 hover:text-blue-800">查看</summary>
                          <pre className="mt-2 text-xs bg-gray-50 p-2 rounded">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </details>
                      ) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
