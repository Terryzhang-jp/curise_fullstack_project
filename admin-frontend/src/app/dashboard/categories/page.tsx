"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import PageHeader from "@/components/layout/PageHeader";
import { getCategories, deleteCategory } from "@/lib/api/categories";
import type { Category } from "@/lib/api/types";
import { toast } from "sonner";
import CategoryForm from "./components/CategoryForm";
import { usePageTranslation } from "@/lib/i18n/hooks";

export default function CategoriesPage() {
  const { tp, t } = usePageTranslation('categories');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // 获取类别列表
  const { data: categories = [], isLoading, refetch } = useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: () => getCategories(),
  });

  // 处理添加/编辑模态窗口打开
  const handleAdd = () => {
    setEditingCategory(null);
    setIsAddModalOpen(true);
  };

  // 处理编辑
  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setIsAddModalOpen(true);
  };

  // 处理删除
  const handleDelete = async (id: number) => {
    try {
      await deleteCategory(id);
      refetch();
      toast.success(tp('messages.delete_success'));
    } catch (error) {
      toast.error(tp('messages.delete_error'));
    }
  };

  // 添加/编辑成功处理
  const handleSuccess = () => {
    setIsAddModalOpen(false);
    refetch();
    toast.success(editingCategory ? tp('messages.update_success') : tp('messages.add_success'));
  };

  if (!categories) {
    return <div className="flex justify-center py-8">{tp('messages.loading')}</div>;
  }

  return (
    <div>
      <PageHeader
        title={tp('page_header.title')}
        description={tp('page_header.description')}
        actions={
          <Button onClick={handleAdd}>{tp('actions.add_category')}</Button>
        }
      />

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
                <TableHead>{tp('table_headers.description')}</TableHead>
                <TableHead>{tp('table_headers.status')}</TableHead>
                <TableHead>{tp('table_headers.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories && categories.length > 0 ? (
                categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>{category.id}</TableCell>
                    <TableCell>{category.name}</TableCell>
                    <TableCell>{category.code}</TableCell>
                    <TableCell>{category.description || tp('placeholders.dash')}</TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          category.status
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {category.status ? tp('status.enabled') : tp('status.disabled')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(category)}
                        >
                          {tp('actions.edit')}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="destructive"
                              size="sm"
                            >
                              {tp('actions.delete')}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{tp('dialogs.delete_confirm_title')}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {tp('dialogs.delete_confirm_description', { categoryName: category.name })}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{tp('dialogs.cancel')}</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(category.id)}
                              >
                                {tp('dialogs.confirm_delete')}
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
                  <TableCell colSpan={6} className="text-center py-8">
                    {tp('messages.no_data')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <CategoryForm
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        category={editingCategory}
        onSuccess={handleSuccess}
      />
    </div>
  );
} 