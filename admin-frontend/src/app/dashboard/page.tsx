"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import useAuthStore from "@/lib/auth/authStore";
import { getDashboardStats, DashboardStats } from "@/lib/api/dashboard";
import { toast } from "sonner";
import { Database, Upload, BarChart3, Settings } from "lucide-react";
import { usePageTranslation } from "@/lib/i18n/hooks";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    total_products: 0,
    total_suppliers: 0,
    total_orders: 0,
    total_pending_orders: 0,
    total_ships: 0,
    total_companies: 0,
    total_ports: 0,
    orders_last_30_days: 0,
    active_suppliers: 0,
  });
  const { user } = useAuthStore();
  const router = useRouter();

  // 翻译Hook
  const { tp, t } = usePageTranslation('dashboard');

  // 获取仪表盘数据
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
        setLoading(false);
      } catch (error) {
        console.error(tp('errors.fetch_stats'), error);
        toast.error(tp('errors.fetch_stats_toast'));
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // 加载中状态
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-xl">{tp('loading.data')}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{tp('header.title')}</h1>
        <p className="mt-2 text-slate-600">
          {tp('header.welcome', { name: user?.full_name || user?.email })}
        </p>
      </div>

      {/* 系统管理快速访问 */}
      <div className="mb-8">
        <h2 className="mb-4 text-xl font-semibold">{tp('system_management.title')}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-300"
                onClick={() => router.push("/dashboard/system-check")}>
            <CardHeader className="text-center pb-3">
              <Database className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <CardTitle className="text-lg">{tp('system_management.system_check.title')}</CardTitle>
              <CardDescription className="text-sm">
                {tp('system_management.system_check.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full" variant="outline" size="sm">
                {tp('system_management.system_check.button')}
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-green-300"
                onClick={() => router.push("/dashboard/data-upload")}>
            <CardHeader className="text-center pb-3">
              <Upload className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <CardTitle className="text-lg">{tp('system_management.data_upload.title')}</CardTitle>
              <CardDescription className="text-sm">
                {tp('system_management.data_upload.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full" variant="outline" size="sm">
                {tp('system_management.data_upload.button')}
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-purple-300"
                onClick={() => router.push("/dashboard/data-import")}>
            <CardHeader className="text-center pb-3">
              <BarChart3 className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <CardTitle className="text-lg">{tp('system_management.data_import.title')}</CardTitle>
              <CardDescription className="text-sm">
                {tp('system_management.data_import.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full" variant="outline" size="sm">
                {tp('system_management.data_import.button')}
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-300"
                onClick={() => router.push("/dashboard/users")}>
            <CardHeader className="text-center pb-3">
              <Settings className="h-8 w-8 mx-auto mb-2 text-orange-600" />
              <CardTitle className="text-lg">{tp('system_management.user_management.title')}</CardTitle>
              <CardDescription className="text-sm">
                {tp('system_management.user_management.description')}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full" variant="outline" size="sm">
                {tp('system_management.user_management.button')}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 数据概览统计 */}
      <div className="mb-8">
        <h2 className="mb-4 text-xl font-semibold">{tp('stats_overview.title')}</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="p-6 bg-white rounded-lg shadow">
          <h3 className="text-lg font-medium">{tp('stats_overview.products.title')}</h3>
          <div className="mt-2 text-3xl font-semibold">{stats.total_products}</div>
          <div className="mt-4">
            <Button size="sm" variant="outline" className="text-sm">
              {tp('stats_overview.view_details')}
            </Button>
          </div>
        </div>

        <div className="p-6 bg-white rounded-lg shadow">
          <h3 className="text-lg font-medium">{tp('stats_overview.suppliers.title')}</h3>
          <div className="mt-2 text-3xl font-semibold">{stats.total_suppliers}</div>
          <p className="mt-1 text-sm text-gray-500">{tp('stats_overview.suppliers.active')}: {stats.active_suppliers}</p>
          <div className="mt-4">
            <Button size="sm" variant="outline" className="text-sm">
              {tp('stats_overview.view_details')}
            </Button>
          </div>
        </div>

        <div className="p-6 bg-white rounded-lg shadow">
          <h3 className="text-lg font-medium">{tp('stats_overview.orders.title')}</h3>
          <div className="mt-2 text-3xl font-semibold">{stats.total_orders}</div>
          <p className="mt-1 text-sm text-gray-500">{tp('stats_overview.orders.last_30_days')}: {stats.orders_last_30_days}</p>
          <div className="mt-4">
            <Button size="sm" variant="outline" className="text-sm">
              {tp('stats_overview.view_details')}
            </Button>
          </div>
        </div>

        <div className="p-6 bg-white rounded-lg shadow">
          <h3 className="text-lg font-medium">{tp('stats_overview.pending_orders.title')}</h3>
          <div className="mt-2 text-3xl font-semibold">{stats.total_pending_orders}</div>
          <div className="mt-4">
            <Button size="sm" variant="outline" className="text-sm">
              {tp('stats_overview.view_details')}
            </Button>
          </div>
        </div>

        <div className="p-6 bg-white rounded-lg shadow">
          <h3 className="text-lg font-medium">{tp('stats_overview.ships.title')}</h3>
          <div className="mt-2 text-3xl font-semibold">{stats.total_ships}</div>
          <div className="mt-4">
            <Button size="sm" variant="outline" className="text-sm">
              {tp('stats_overview.view_details')}
            </Button>
          </div>
        </div>

        <div className="p-6 bg-white rounded-lg shadow">
          <h3 className="text-lg font-medium">{tp('stats_overview.companies.title')}</h3>
          <div className="mt-2 text-3xl font-semibold">{stats.total_companies}</div>
          <div className="mt-4">
            <Button size="sm" variant="outline" className="text-sm">
              {tp('stats_overview.view_details')}
            </Button>
          </div>
        </div>

        <div className="p-6 bg-white rounded-lg shadow">
          <h3 className="text-lg font-medium">{tp('stats_overview.ports.title')}</h3>
          <div className="mt-2 text-3xl font-semibold">{stats.total_ports}</div>
          <div className="mt-4">
            <Button size="sm" variant="outline" className="text-sm">
              {tp('stats_overview.view_details')}
            </Button>
          </div>
        </div>
        </div>
      </div>

      {/* 业务管理快速访问 */}
      <div className="mt-8">
        <h2 className="mb-4 text-xl font-semibold">{tp('business_management.title')}</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Button
            className="h-16"
            variant="outline"
            onClick={() => router.push("/dashboard/products")}
          >
            {tp('business_management.products')}
          </Button>
          <Button
            className="h-16"
            variant="outline"
            onClick={() => router.push("/dashboard/suppliers")}
          >
            {tp('business_management.suppliers')}
          </Button>
          <Button
            className="h-16"
            variant="outline"
            onClick={() => router.push("/dashboard/orders")}
          >
            {tp('business_management.orders')}
          </Button>
          <Button
            className="h-16"
            variant="outline"
            onClick={() => router.push("/dashboard/cruise-orders")}
          >
            {tp('business_management.cruise_orders')}
          </Button>
        </div>
      </div>
    </div>
  );
} 