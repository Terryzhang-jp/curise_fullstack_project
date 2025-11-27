'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { changePassword } from '@/lib/api/auth';
import { toast, Toaster } from 'sonner';
import useAuthStore from '@/lib/auth/authStore';
import { usePageTranslation } from '@/lib/i18n/hooks';
import { LanguageSelector } from '@/components/i18n/LanguageSelector';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Shield, Lock, KeyRound, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

export default function ChangePasswordPage() {
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);

  // 国际化Hook
  const { tp } = usePageTranslation('change-password');

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<string[]>([]);

  const validatePassword = (password: string): string[] => {
    const errors: string[] = [];
    if (password.length < 8) errors.push(tp('requirements.min_length'));
    if (!/[A-Z]/.test(password)) errors.push(tp('requirements.uppercase'));
    if (!/[a-z]/.test(password)) errors.push(tp('requirements.lowercase'));
    if (!/\d/.test(password)) errors.push(tp('requirements.number'));
    return errors;
  };

  const handleNewPasswordChange = (value: string) => {
    setNewPassword(value);
    const errors = validatePassword(value);
    setPasswordStrength(errors);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 验证
    if (newPassword !== confirmPassword) {
      toast.error(tp('validation.password_mismatch'));
      return;
    }

    const errors = validatePassword(newPassword);
    if (errors.length > 0) {
      toast.error(tp('validation.password_invalid', { errors: errors.join('、') }));
      return;
    }

    setLoading(true);
    try {
      await changePassword({
        old_password: oldPassword,
        new_password: newPassword
      });

      toast.success(tp('messages.success'));

      // 更新用户状态
      if (user) {
        setUser({
          ...user,
          is_default_password: false
        });
      }

      // 跳转到仪表板
      setTimeout(() => {
        router.push('/dashboard');
      }, 1000);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || tp('messages.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      {/* 语言切换器 - 固定在右上角 */}
      <div className="absolute top-4 right-4 z-50">
        <LanguageSelector variant="minimal" showLabel={false} />
      </div>

      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          {/* 主卡片 */}
          <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
            {/* 头部区域 */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-8 py-10">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white text-center mb-3">
                {tp('title')}
              </h2>
              <p className="text-slate-200 text-center text-lg max-w-xl mx-auto">
                {tp('subtitle')}
              </p>
            </div>

            {/* 表单区域 */}
            <div className="px-8 py-10">
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* 当前密码 */}
                <div>
                  <label htmlFor="current-password" className="block text-sm font-semibold text-slate-800 mb-3">
                    {tp('form.current_password_label')}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-slate-500" />
                    </div>
                    <Input
                      id="current-password"
                      type="password"
                      value={oldPassword}
                      onChange={(e) => setOldPassword(e.target.value)}
                      placeholder={tp('form.current_password_placeholder')}
                      required
                      className="pl-12 h-14 border-slate-300 rounded-lg focus:border-slate-500 focus:ring-slate-500 text-base bg-slate-50 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                {/* 新密码 */}
                <div>
                  <label htmlFor="new-password" className="block text-sm font-semibold text-slate-800 mb-3">
                    {tp('form.new_password_label')}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <KeyRound className="h-5 w-5 text-slate-500" />
                    </div>
                    <Input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => handleNewPasswordChange(e.target.value)}
                      placeholder={tp('form.new_password_placeholder')}
                      required
                      className="pl-12 h-14 border-slate-300 rounded-lg focus:border-slate-500 focus:ring-slate-500 text-base bg-slate-50 focus:bg-white transition-colors"
                    />
                  </div>

                  {/* 密码强度提示 */}
                  {newPassword && (
                    <div className="mt-3">
                      {passwordStrength.length > 0 ? (
                        <div className="flex items-start space-x-2 text-sm">
                          <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                          <p className="text-red-600">
                            {tp('validation.password_weak', { errors: passwordStrength.join('、') })}
                          </p>
                        </div>
                      ) : (
                        <div className="flex items-start space-x-2 text-sm">
                          <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <p className="text-green-600 font-medium">
                            {tp('validation.password_strong')}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 确认密码 */}
                <div>
                  <label htmlFor="confirm-password" className="block text-sm font-semibold text-slate-800 mb-3">
                    {tp('form.confirm_password_label')}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <KeyRound className="h-5 w-5 text-slate-500" />
                    </div>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={tp('form.confirm_password_placeholder')}
                      required
                      className="pl-12 h-14 border-slate-300 rounded-lg focus:border-slate-500 focus:ring-slate-500 text-base bg-slate-50 focus:bg-white transition-colors"
                    />
                  </div>

                  {/* 密码匹配提示 */}
                  {confirmPassword && newPassword !== confirmPassword && (
                    <div className="flex items-start space-x-2 text-sm mt-3">
                      <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                      <p className="text-red-600">
                        {tp('validation.passwords_not_match')}
                      </p>
                    </div>
                  )}
                </div>

                {/* 提交按钮 */}
                <div className="pt-4">
                  <Button
                    type="submit"
                    disabled={loading || passwordStrength.length > 0 || (confirmPassword && newPassword !== confirmPassword)}
                    className="w-full h-14 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 text-base disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                        {tp('form.submitting')}
                      </div>
                    ) : (
                      tp('form.submit_button')
                    )}
                  </Button>
                </div>
              </form>

              {/* 密码要求说明 */}
              <div className="mt-8 p-6 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center w-8 h-8 bg-amber-100 rounded-md">
                      <AlertCircle className="w-5 h-5 text-amber-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-amber-900 mb-3">
                      {tp('requirements.title')}
                    </p>
                    <ul className="space-y-2 text-sm text-amber-800">
                      <li className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-amber-600 rounded-full"></div>
                        <span>{tp('requirements.min_length')}</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-amber-600 rounded-full"></div>
                        <span>{tp('requirements.uppercase')}</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-amber-600 rounded-full"></div>
                        <span>{tp('requirements.lowercase')}</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-amber-600 rounded-full"></div>
                        <span>{tp('requirements.number')}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 底部提示 */}
          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              {tp('security_notice')}
            </p>
          </div>
        </div>
      </div>

      <Toaster position="top-center" />
    </div>
  );
}
