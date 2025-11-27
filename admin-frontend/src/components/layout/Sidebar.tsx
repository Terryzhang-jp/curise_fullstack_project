"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import useAuthStore from "@/lib/auth/authStore";
import { usePageTranslation } from "@/lib/i18n/hooks";

// 菜单项类型
type MenuItem = {
  titleKey: string;  // 翻译键
  href: string;
  icon?: string;
  roles?: string[];  // 允许访问的角色
};

// 菜单分类类型
type MenuCategory = {
  titleKey: string;  // 翻译键
  icon?: string;
  items: MenuItem[];
};

// Sidebar组件props类型
interface SidebarProps {
  isCollapsed?: boolean;
}

// 分类菜单配置
const menuCategories: MenuCategory[] = [
  {
    titleKey: "categories.dashboard.title",
    icon: "📊",
    items: [
      {
        titleKey: "categories.dashboard.items.dashboard",
        href: "/dashboard",
        icon: "📊",
      },
    ],
  },
  {
    titleKey: "categories.data_management.title",
    icon: "💾",
    items: [
      {
        titleKey: "categories.data_management.items.products",
        href: "/dashboard/products",
        icon: "📦",
      },
      {
        titleKey: "categories.data_management.items.categories",
        href: "/dashboard/categories",
        icon: "🏷️",
      },
      {
        titleKey: "categories.data_management.items.suppliers",
        href: "/dashboard/suppliers",
        icon: "🏭",
      },
      {
        titleKey: "categories.data_management.items.orders",
        href: "/dashboard/orders",
        icon: "📋",
      },
      {
        titleKey: "categories.data_management.items.countries",
        href: "/dashboard/countries",
        icon: "🌎",
      },
      {
        titleKey: "categories.data_management.items.ports",
        href: "/dashboard/ports",
        icon: "🚢",
      },
      {
        titleKey: "categories.data_management.items.companies",
        href: "/dashboard/companies",
        icon: "🏢",
      },
      {
        titleKey: "categories.data_management.items.ships",
        href: "/dashboard/ships",
        icon: "⚓",
      },
    ],
  },
  {
    titleKey: "categories.functional_modules.title",
    icon: "⚡",
    items: [
      {
        titleKey: "categories.functional_modules.items.cruise_orders",
        href: "/dashboard/cruise-orders",
        icon: "🚢",
      },
      {
        titleKey: "categories.functional_modules.items.order_repository",
        href: "/dashboard/order-repository",
        icon: "📚",
      },
    ],
  },
  {
    titleKey: "categories.data_upload.title",
    icon: "⬆️",
    items: [
      {
        titleKey: "categories.data_upload.items.upload_center",
        href: "/dashboard/data-upload",
        icon: "⬆️",
      },
    ],
  },
  {
    titleKey: "categories.system_management.title",
    icon: "⚙️",
    items: [
      {
        titleKey: "categories.system_management.items.system_check",
        href: "/dashboard/system-check",
        icon: "🔍",
      },
      {
        titleKey: "categories.system_management.items.users",
        href: "/dashboard/users",
        icon: "👥",
        roles: ["superadmin", "admin"], // 只有管理员和超级管理员可以访问
      },
      {
        titleKey: "categories.system_management.items.online_users",
        href: "/dashboard/sessions",
        icon: "👤",
        roles: ["superadmin", "admin"], // 只有管理员和超级管理员可以访问
      },
      {
        titleKey: "categories.system_management.items.audit_logs",
        href: "/dashboard/audit-logs",
        icon: "📝",
        roles: ["superadmin", "admin"], // 只有管理员和超级管理员可以访问
      },
      {
        titleKey: "categories.system_management.items.settings",
        href: "/dashboard/settings",
        icon: "⚙️",
        roles: ["superadmin"], // 只有超级管理员可以访问
      },
    ],
  },
];

export default function Sidebar({ isCollapsed = false }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();

  // 翻译Hook
  const { tp, t } = usePageTranslation('sidebar');

  // 根据用户角色筛选菜单分类和菜单项
  const filteredMenuCategories = menuCategories.map(category => ({
    ...category,
    items: category.items.filter(
      (item) => !item.roles || (user && item.roles.includes(user.role))
    )
  })).filter(category => category.items.length > 0);

  // 判断链接是否激活
  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };


  return (
    <aside className={`min-h-screen bg-primary text-primary-foreground transition-all duration-300 flex flex-col ${
      isCollapsed ? 'w-16' : 'w-64'
    } ${
      // 移动端响应式：折叠时隐藏，展开时显示
      isCollapsed ? 'hidden md:block' : 'block'
    }`}>
      {/* 标题区域 */}
      <div className="p-4 flex-shrink-0">
        {isCollapsed ? (
          <div className="flex justify-center">
            <span className="text-xl font-bold">🚢</span>
          </div>
        ) : (
          <h2 className="text-xl font-bold">{tp('title')}</h2>
        )}
      </div>

      {/* 导航菜单 */}
      <nav className="mt-6 flex-1 overflow-y-auto pb-8 scrollbar-thin scrollbar-thumb-secondary scrollbar-track-transparent hover:scrollbar-thumb-secondary/80">
        {filteredMenuCategories.map((category) => (
          <div key={category.titleKey} className="mb-6">
            {/* 分类标题 */}
            {!isCollapsed && (
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-muted-foreground/20">
                <div className="flex items-center">
                  {category.icon && (
                    <span className="mr-2">{category.icon}</span>
                  )}
                  {tp(category.titleKey)}
                </div>
              </div>
            )}

            {/* 分类下的菜单项 */}
            <ul className="mt-2">
              {category.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center px-4 py-3 text-sm transition-all duration-200 ${
                      isActive(item.href)
                        ? "bg-secondary text-secondary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
                    } ${isCollapsed ? 'justify-center' : ''}`}
                    title={isCollapsed ? tp(item.titleKey) : undefined}
                  >
                    {item.icon && (
                      <span className={`transition-all duration-200 ${isCollapsed ? 'mx-auto' : 'mr-3'}`}>
                        {item.icon}
                      </span>
                    )}
                    {!isCollapsed && (
                      <span className="transition-opacity duration-200 opacity-100">
                        {tp(item.titleKey)}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}