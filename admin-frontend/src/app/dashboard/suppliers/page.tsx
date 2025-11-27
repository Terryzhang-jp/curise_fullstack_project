"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import PageHeader from "@/components/layout/PageHeader";
import { getSuppliers, deleteSupplier } from "@/lib/api/suppliers";
import { getCountries } from "@/lib/api/countries";
import type { Supplier, Country } from "@/lib/api/types";
import { toast } from "sonner";
import SupplierForm from "./components/SupplierForm";
import { useRouter } from "next/navigation";
import { usePageTranslation } from "@/lib/i18n/hooks";

export default function SuppliersPage() {
  const router = useRouter();
  const { tp, t } = usePageTranslation('suppliers');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [countryFilter, setCountryFilter] = useState<number | undefined>(undefined);

  // 获取供应商列表
  const { data: suppliers = [], isLoading, error, refetch } = useQuery<Supplier[]>({
    queryKey: ["suppliers", countryFilter],
    queryFn: () => getSuppliers({ country_id: countryFilter }),
  });

  // 获取国家列表
  const { data: countries = [] } = useQuery<Country[]>({
    queryKey: ["countries"],
    queryFn: () => getCountries(),
  });

  // 删除供应商的mutation
  const deleteMutation = useMutation({
    mutationFn: deleteSupplier,
    onSuccess: () => {
      refetch();
      toast.success(tp('messages.delete_success'));
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.detail || tp('messages.delete_error'));
    },
  });

  // 处理添加/编辑模态窗口打开
  const handleAdd = () => {
    setEditingSupplier(null);
    setIsAddModalOpen(true);
  };

  // 处理编辑
  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setIsAddModalOpen(true);
  };

  // 查看供应商产品
  const handleViewProducts = (supplierId: number) => {
    router.push(`/dashboard/suppliers/${supplierId}/products`);
  };

  // 管理供应商类别
  const handleManageCategories = (supplierId: number) => {
    router.push(`/dashboard/suppliers/${supplierId}/categories`);
  };

  // 处理删除
  const handleDelete = async (supplierId: number) => {
    try {
      await deleteMutation.mutateAsync(supplierId);
    } catch (error) {
      // 错误已在 mutation 的 onError 中处理
    }
  };

  // 添加/编辑成功处理
  const handleSuccess = () => {
    setIsAddModalOpen(false);
    refetch();
    toast.success(editingSupplier ? tp('messages.update_success') : tp('messages.add_success'));
  };

  // 处理国家筛选变更
  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setCountryFilter(value === "all" ? undefined : parseInt(value, 10));
  };

  if (error) {
    return <div className="p-6">{tp('messages.load_error')}: {JSON.stringify(error)}</div>;
  }

  return (
    <div>
      <PageHeader
        title={tp('page_header.title')}
        description={tp('page_header.description')}
        actions={
          <Button onClick={handleAdd}>{tp('actions.add_supplier')}</Button>
        }
      />

      {/* 筛选区域 */}
      <div className="mb-6 flex items-center gap-4">
        <div className="w-64">
          <label className="block text-sm font-medium mb-1">{tp('filters.filter_by_country')}</label>
          <select
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            onChange={handleCountryChange}
            value={countryFilter?.toString() || "all"}
          >
            <option value="all">{tp('filters.all_countries')}</option>
            {countries.map((country: Country) => (
              <option key={country.id} value={country.id.toString()}>
                {country.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">{tp('messages.loading')}</div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tp('table_headers.id')}</TableHead>
                <TableHead>{tp('table_headers.name')}</TableHead>
                <TableHead>{tp('table_headers.code')}</TableHead>
                <TableHead>{tp('table_headers.country')}</TableHead>
                <TableHead>{tp('table_headers.contact')}</TableHead>
                <TableHead>{tp('table_headers.phone')}</TableHead>
                <TableHead>{tp('table_headers.email')}</TableHead>
                <TableHead>{tp('table_headers.status')}</TableHead>
                <TableHead>{tp('table_headers.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {suppliers && suppliers.length > 0 ? (
                suppliers.map((supplier) => (
                  <TableRow key={supplier.id}>
                    <TableCell>{supplier.id}</TableCell>
                    <TableCell>{supplier.name}</TableCell>
                    <TableCell>{supplier.code || tp('placeholders.dash')}</TableCell>
                    <TableCell>{supplier.country?.name || `ID: ${supplier.country_id}`}</TableCell>
                    <TableCell>{supplier.contact || tp('placeholders.dash')}</TableCell>
                    <TableCell>{supplier.phone || tp('placeholders.dash')}</TableCell>
                    <TableCell>{supplier.email || tp('placeholders.dash')}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          supplier.status
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {supplier.status ? tp('status.enabled') : tp('status.disabled')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(supplier)}
                        >
                          {tp('actions.edit')}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewProducts(supplier.id)}
                        >
                          {tp('actions.view_products')}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleManageCategories(supplier.id)}
                        >
                          {tp('actions.manage_categories')}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                            >
                              {tp('actions.delete')}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{tp('dialogs.delete_confirm_title')}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {tp('dialogs.delete_confirm_description', { supplierName: supplier.name })}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{tp('dialogs.cancel')}</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(supplier.id)}
                                className="bg-red-600 hover:bg-red-700"
                                disabled={deleteMutation.isPending}
                              >
                                {deleteMutation.isPending ? tp('messages.deleting') : tp('dialogs.confirm_delete')}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8">
                    {tp('messages.no_data')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <SupplierForm
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        supplier={editingSupplier}
        onSuccess={handleSuccess}
      />
    </div>
  );
} 