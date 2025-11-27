"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import useAuthStore from "@/lib/auth/authStore";
import { usePageTranslation } from "@/lib/i18n/hooks";
import { LanguageSelector } from "@/components/i18n/LanguageSelector";

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  const { tp, t } = usePageTranslation('header');
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-10 w-full bg-white border-b border-slate-200 shadow-sm">
      <div className="container flex items-center justify-between h-16 px-4 mx-auto">
        <div className="flex items-center space-x-4">
          {/* 侧边栏折叠按钮 */}
          {onToggleSidebar && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleSidebar}
              className="flex md:flex"
              title={tp('toggle_sidebar')}
            >
              <Menu className="h-4 w-4" />
            </Button>
          )}
          <Link href="/dashboard">
            <h1 className="text-xl font-bold">{tp('system_title')}</h1>
          </Link>
        </div>

        <nav className="hidden md:flex items-center space-x-6">
          <Link href="/dashboard" className="text-sm font-medium hover:text-slate-900">
            {tp('navigation.home')}
          </Link>
          <Link href="/dashboard/products" className="text-sm font-medium hover:text-slate-900">
            {tp('navigation.products')}
          </Link>
          <Link href="/dashboard/suppliers" className="text-sm font-medium hover:text-slate-900">
            {tp('navigation.suppliers')}
          </Link>
          <Link href="/dashboard/orders" className="text-sm font-medium hover:text-slate-900">
            {tp('navigation.orders')}
          </Link>
          {user?.role === "superadmin" && (
            <Link href="/dashboard/users" className="text-sm font-medium hover:text-slate-900">
              {tp('navigation.users')}
            </Link>
          )}
        </nav>

        <div className="flex items-center space-x-4">
          {/* 语言选择器 */}
          <LanguageSelector variant="minimal" />

          {user && (
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium">
                {user.full_name || user.email} ({user.role})
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                {tp('actions.logout')}
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
} 