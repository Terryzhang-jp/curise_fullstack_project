"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster, toast } from "sonner";
import { Ship, Lock, Mail, ArrowRight, Shield } from "lucide-react";
import Image from "next/image";
import useAuthStore from "@/lib/auth/authStore";
import { usePageTranslation } from "@/lib/i18n/hooks";
import { LanguageSelector } from "@/components/i18n/LanguageSelector";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  // 翻译Hook
  const { tp, t } = usePageTranslation('login');

  const { login, isAuthenticated, isLoading, error, clearError, user } = useAuthStore();

  // 如果已经认证，检查是否需要修改默认密码
  useEffect(() => {
    if (isAuthenticated && user) {
      // 检查是否使用默认密码
      if (user.is_default_password) {
        toast.success('检测到您是首次登录，请修改默认密码');
        router.push("/change-password");
      } else {
        router.push("/dashboard");
      }
    }
  }, [isAuthenticated, user, router]);

  // 错误提示
  useEffect(() => {
    if (error) {
      toast.error(error);
      clearError();
    }
  }, [error, clearError]);

  // 处理登录
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error(tp('validation.email_required'));
      return;
    }

    if (!password) {
      toast.error(tp('validation.password_required'));
      return;
    }

    try {
      await login(email, password);
    } catch (err) {
      console.error("登录失败:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      {/* 语言切换器 - 固定在右上角 */}
      <div className="absolute top-4 right-4 z-50">
        <LanguageSelector variant="minimal" showLabel={false} />
      </div>

      <div className="flex min-h-screen">
        {/* 左侧 - 登录表单区域 */}
        <div className="flex-1 flex items-center justify-center p-12 bg-white">
          <div className="w-full max-w-lg space-y-10">
            {/* 登录标题 */}
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 bg-slate-100 rounded-xl border border-slate-200">
                <Shield className="w-8 h-8 text-slate-700" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">{tp('title')}</h2>
              <p className="text-slate-600 text-lg">{tp('subtitle')}</p>
            </div>

            {/* 登录表单 */}
            <form onSubmit={handleLogin} className="space-y-8">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-800 mb-3">
                  {tp('form.email_label')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-500" />
                  </div>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={tp('form.email_placeholder')}
                    className="pl-12 h-14 border-slate-300 rounded-lg focus:border-slate-500 focus:ring-slate-500 text-base bg-slate-50 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-slate-800 mb-3">
                  {tp('form.password_label')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-slate-500" />
                  </div>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={tp('form.password_placeholder')}
                    className="pl-12 h-14 border-slate-300 rounded-lg focus:border-slate-500 focus:ring-slate-500 text-base bg-slate-50 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-14 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 text-base"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                      {tp('form.logging_in')}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <span>{tp('form.login_button')}</span>
                      <ArrowRight className="w-5 h-5 ml-3" />
                    </div>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* 右侧 - 品牌展示区域 */}
        <div className="flex-1 relative overflow-hidden bg-slate-800">
          {/* 简洁的几何背景 */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-slate-600/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-slate-500/10 rounded-full blur-2xl"></div>
          
          {/* 内容区域 */}
          <div className="relative z-10 flex items-center justify-center h-full p-12">
            <div className="text-center text-white max-w-lg space-y-12">
              {/* 公司Logo区域 */}
              <div className="space-y-8">
                <div className="flex items-center justify-center mx-auto">
                  <Image
                    src="/logo.jpg"
                    alt="Merit Trading Logo"
                    width={450}
                    height={61}
                    className="object-contain"
                    priority
                  />
                </div>

                <div className="space-y-6">
                  <h1 className="text-4xl font-bold text-white leading-tight">
                    {tp('system.title')}
                  </h1>
                  <p className="text-xl text-slate-300 font-medium">
                    {tp('system.subtitle')}
                  </p>
                </div>
              </div>

              {/* 公司信息 */}
              <div className="space-y-6">
                <div className="border-t border-white/20 pt-8">
                  <div className="flex items-center justify-center w-20 h-20 mx-auto mb-4 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                    <Ship className="w-10 h-10 text-white" />
                  </div>
                </div>
                
                {/* 专业标识 */}
                <div className="flex items-center justify-center space-x-8 text-slate-400 text-sm">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-slate-400 rounded-full mr-2"></div>
                    <span>{tp('system.features.enterprise')}</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-slate-400 rounded-full mr-2"></div>
                    <span>{tp('system.features.security')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Toaster position="top-center" />
    </div>
  );
}