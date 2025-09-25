"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import useAuthStore from "@/lib/auth/authStore";

// 菜单项类型
type MenuItem = {
  title: string;
  href: string;
  icon?: string;
  roles?: string[];  // 允许访问的角色
};

// 菜单分类类型
type MenuCategory = {
  title: string;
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
    title: "仪表盘",
    icon: "📊",
    items: [
      {
        title: "仪表盘",
        href: "/dashboard",
        icon: "📊",
      },
    ],
  },
  {
    title: "数据管理",
    icon: "💾",
    items: [
      {
        title: "产品管理",
        href: "/dashboard/products",
        icon: "📦",
      },
      {
        title: "分类管理",
        href: "/dashboard/categories",
        icon: "🏷️",
      },
      {
        title: "供应商管理",
        href: "/dashboard/suppliers",
        icon: "🏭",
      },
      {
        title: "订单管理",
        href: "/dashboard/orders",
        icon: "📋",
      },
      {
        title: "国家管理",
        href: "/dashboard/countries",
        icon: "🌎",
      },
      {
        title: "港口管理",
        href: "/dashboard/ports",
        icon: "🚢",
      },
      {
        title: "公司管理",
        href: "/dashboard/companies",
        icon: "🏢",
      },
      {
        title: "船舶管理",
        href: "/dashboard/ships",
        icon: "⚓",
      },
    ],
  },
  {
    title: "功能模块",
    icon: "⚡",
    items: [
      {
        title: "邮轮订单导入",
        href: "/dashboard/cruise-orders",
        icon: "🚢",
      },
    ],
  },
  {
    title: "数据上传",
    icon: "⬆️",
    items: [
      {
        title: "数据上传中心",
        href: "/dashboard/data-upload",
        icon: "⬆️",
      },
    ],
  },
  {
    title: "系统管理",
    icon: "⚙️",
    items: [
      {
        title: "系统状态检查",
        href: "/dashboard/system-check",
        icon: "🔍",
      },
      {
        title: "用户管理",
        href: "/dashboard/users",
        icon: "👥",
        roles: ["superadmin", "admin"], // 只有管理员和超级管理员可以访问
      },
      {
        title: "系统设置",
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
          <h2 className="text-xl font-bold">邮轮供应链管理</h2>
        )}
      </div>

      {/* 导航菜单 */}
      <nav className="mt-6 flex-1 overflow-y-auto pb-8 scrollbar-thin scrollbar-thumb-secondary scrollbar-track-transparent hover:scrollbar-thumb-secondary/80">
        {filteredMenuCategories.map((category) => (
          <div key={category.title} className="mb-6">
            {/* 分类标题 */}
            {!isCollapsed && (
              <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b border-muted-foreground/20">
                <div className="flex items-center">
                  {category.icon && (
                    <span className="mr-2">{category.icon}</span>
                  )}
                  {category.title}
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
                    title={isCollapsed ? item.title : undefined}
                  >
                    {item.icon && (
                      <span className={`transition-all duration-200 ${isCollapsed ? 'mx-auto' : 'mr-3'}`}>
                        {item.icon}
                      </span>
                    )}
                    {!isCollapsed && (
                      <span className="transition-opacity duration-200 opacity-100">
                        {item.title}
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