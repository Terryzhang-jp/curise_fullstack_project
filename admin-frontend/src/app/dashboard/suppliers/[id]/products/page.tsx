"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PageHeader from "@/components/layout/PageHeader";
import { getSupplier, getSupplierProducts } from "@/lib/api/suppliers";
import { Product } from "@/lib/api/types";
import { usePageTranslation } from "@/lib/i18n/hooks";

export default function SupplierProductsPage() {
  const { tp } = usePageTranslation('supplier-products');
  const params = useParams();
  const router = useRouter();
  const supplierId = parseInt(params.id as string, 10);
  
  // 获取供应商信息
  const { data: supplier, isLoading: isLoadingSupplier } = useQuery({
    queryKey: ["supplier", supplierId],
    queryFn: () => getSupplier(supplierId),
    enabled: !!supplierId,
  });

  // 获取供应商的产品
  const { data: products = [], isLoading: isLoadingProducts } = useQuery({
    queryKey: ["supplier-products", supplierId],
    queryFn: () => getSupplierProducts(supplierId),
    enabled: !!supplierId,
  });

  // 返回供应商列表
  const handleBack = () => {
    router.push("/dashboard/suppliers");
  };

  // 查看产品详情
  const handleViewProduct = (productId: number) => {
    router.push(`/dashboard/products/${productId}`);
  };

  if (isLoadingSupplier) {
    return <div className="p-6">{tp('loading.loading')}</div>;
  }

  if (!supplier) {
    return <div className="p-6">{tp('loading.supplier_not_found')}</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <Button variant="outline" size="sm" onClick={handleBack} className="mb-4">
          {tp('actions.back_to_suppliers')}
        </Button>
        <PageHeader
          title={tp('page_header.title_template').replace('{{name}}', supplier.name)}
          description={tp('page_header.description')}
          actions={
            <Button onClick={() => router.push(`/dashboard/products?supplier_id=${supplierId}`)}>
              {tp('actions.manage_products')}
            </Button>
          }
        />
      </div>

      {isLoadingProducts ? (
        <div className="flex justify-center py-8">{tp('loading.loading')}</div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tp('table_headers.id')}</TableHead>
                <TableHead>{tp('table_headers.product_name')}</TableHead>
                <TableHead>{tp('table_headers.code')}</TableHead>
                <TableHead>{tp('table_headers.price')}</TableHead>
                <TableHead>{tp('table_headers.unit')}</TableHead>
                <TableHead>{tp('table_headers.category')}</TableHead>
                <TableHead>{tp('table_headers.status')}</TableHead>
                <TableHead>{tp('table_headers.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length > 0 ? (
                products.map((product: Product) => (
                  <TableRow key={product.id}>
                    <TableCell>{product.id}</TableCell>
                    <TableCell>{product.product_name_en}</TableCell>
                    <TableCell>{product.code || tp('values.no_data')}</TableCell>
                    <TableCell>{product.price ? `¥${product.price.toFixed(2)}` : tp('values.no_data')}</TableCell>
                    <TableCell>{product.unit || tp('values.no_data')}</TableCell>
                    <TableCell>
                      {product.category?.name || tp('values.no_data')}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          product.status
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {product.status ? tp('product_status.active') : tp('product_status.inactive')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewProduct(product.id)}
                      >
                        {tp('actions.view')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    {tp('empty_state.no_products')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
} 