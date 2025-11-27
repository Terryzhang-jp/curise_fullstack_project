"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PageHeader from "@/components/layout/PageHeader";
import { getUsers, User, resetUserPassword, unlockUser } from "@/lib/api/users";
import UserForm from "./UserForm";
import { usePageTranslation } from "@/lib/i18n/hooks";
import { toast } from "react-hot-toast";
import useAuthStore from "@/lib/auth/authStore";

export default function UsersPage() {
  const { tp } = usePageTranslation('users');
  const { user: currentUser } = useAuthStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: getUsers,
  });

  // 检查当前用户是否为超级管理员
  const isSuperAdmin = currentUser?.role === "superadmin";

  const handleAddUser = () => {
    setSelectedUser(null);
    setIsFormOpen(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedUser(null);
  };

  const handleResetPassword = async (userId: number, userEmail: string) => {
    if (!confirm(`确定要重置用户 ${userEmail} 的密码吗？`)) return;

    try {
      const response = await resetUserPassword(userId);

      // 显示临时密码
      alert(`密码重置成功！\n\n临时密码：${response.temp_password}\n\n请将此密码告知用户。用户首次登录时将被要求修改密码。`);

      toast.success('密码重置成功');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || '重置失败');
    }
  };

  const handleUnlockUser = async (userId: number, userEmail: string) => {
    if (!confirm(`确定要解锁用户 ${userEmail} 吗？`)) return;

    try {
      await unlockUser(userId);
      toast.success('用户已解锁');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || '解锁失败');
    }
  };

  return (
    <div>
      <PageHeader
        title={tp('page_header.title')}
        description={tp('page_header.description')}
        actions={
          <Button onClick={handleAddUser}>{tp('actions.add_user')}</Button>
        }
      />

      {isLoading ? (
        <div className="flex justify-center py-8">{tp('messages.loading')}</div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tp('table_headers.email')}</TableHead>
                <TableHead>{tp('table_headers.name')}</TableHead>
                <TableHead>{tp('table_headers.role')}</TableHead>
                <TableHead>{tp('table_headers.status')}</TableHead>
                <TableHead>{tp('table_headers.created_at')}</TableHead>
                <TableHead>{tp('table_headers.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length > 0 ? (
                users.map((user: User) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          user.role === "admin"
                            ? "bg-purple-100 text-purple-800"
                            : user.role === "super_admin"
                            ? "bg-red-100 text-red-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {user.role === "admin"
                          ? tp('roles.admin')
                          : user.role === "super_admin"
                          ? tp('roles.super_admin')
                          : tp('roles.user')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          user.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {user.is_active ? tp('status.active') : tp('status.inactive')}
                      </span>
                    </TableCell>
                    <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditUser(user)}
                        >
                          {tp('actions.edit')}
                        </Button>
                        {isSuperAdmin && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-orange-600 hover:text-orange-700"
                              onClick={() => handleResetPassword(user.id, user.email)}
                            >
                              重置密码
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-blue-600 hover:text-blue-700"
                              onClick={() => handleUnlockUser(user.id, user.email)}
                            >
                              解锁
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    {tp('messages.no_data')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* 用户表单对话框 */}
      {isFormOpen && (
        <UserForm
          user={selectedUser}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
} 