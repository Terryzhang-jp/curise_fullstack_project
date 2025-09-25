"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster, toast } from "sonner";
import { Ship, Lock, Mail, ArrowRight, Shield } from "lucide-react";
import Image from "next/image";
import useAuthStore from "@/lib/auth/authStore";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const { login, isAuthenticated, isLoading, error, clearError } = useAuthStore();

  // 如果已经认证，重定向到仪表盘
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, router]);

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
      toast.error("请输入邮箱");
      return;
    }

    if (!password) {
      toast.error("请输入密码");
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
      <div className="flex min-h-screen">
        {/* 左侧 - 登录表单区域 */}
        <div className="flex-1 flex items-center justify-center p-12 bg-white">
          <div className="w-full max-w-lg space-y-10">
            {/* 登录标题 */}
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 bg-slate-100 rounded-xl border border-slate-200">
                <Shield className="w-8 h-8 text-slate-700" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">系统登录</h2>
              <p className="text-slate-600 text-lg">请使用您的凭据访问管理系统</p>
            </div>

            {/* 测试账号提示 */}
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center w-8 h-8 bg-slate-200 rounded-md">
                    <Lock className="w-4 h-4 text-slate-600" />
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-semibold text-slate-800 mb-2">演示账户</h3>
                  <div className="text-sm text-slate-600 space-y-1">
                    <p>邮箱: admin@example.com</p>
                    <p>密码: adminpassword</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 登录表单 */}
            <form onSubmit={handleLogin} className="space-y-8">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-800 mb-3">
                  电子邮箱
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
                    placeholder="请输入您的邮箱地址"
                    className="pl-12 h-14 border-slate-300 rounded-lg focus:border-slate-500 focus:ring-slate-500 text-base bg-slate-50 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-slate-800 mb-3">
                  登录密码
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
                    placeholder="请输入您的密码"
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
                      正在验证...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <span>登录系统</span>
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
                    邮轮供应链管理系统
                  </h1>
                  <p className="text-xl text-slate-300 font-medium">
                    Cruise Supply Chain Management Platform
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
                    <span>Enterprise Grade</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-slate-400 rounded-full mr-2"></div>
                    <span>Secure Access</span>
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