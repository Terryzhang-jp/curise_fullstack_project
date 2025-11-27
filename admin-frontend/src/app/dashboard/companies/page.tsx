"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/layout/PageHeader";
import { getCompanies } from "@/lib/api/companies";
import type { Company } from "@/lib/api/types";
import { toast } from "sonner";
import CompanyForm from "./components/CompanyForm";
import { usePageTranslation } from "@/lib/i18n/hooks";

export default function CompaniesPage() {
  const { tp, t } = usePageTranslation('companies');
  const [isOpen, setIsOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);

  // 获取公司列表
  const { data: companies = [], isLoading, error, refetch } = useQuery<Company[]>({
    queryKey: ["companies"],
    queryFn: () => getCompanies(),
  });

  // 处理添加/编辑模态窗口打开
  const handleAdd = () => {
    setEditingCompany(null);
    setIsOpen(true);
  };

  // 处理编辑
  const handleEdit = (company: Company) => {
    setEditingCompany(company);
    setIsOpen(true);
  };

  // 添加/编辑成功处理
  const handleSuccess = () => {
    setIsOpen(false);
    refetch();
    toast.success(editingCompany ? tp('messages.update_success') : tp('messages.add_success'));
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
          <Button onClick={handleAdd}>{tp('actions.add_company')}</Button>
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
                <TableHead>{tp('table_headers.company_name')}</TableHead>
                <TableHead>{tp('table_headers.country')}</TableHead>
                <TableHead>{tp('table_headers.contact')}</TableHead>
                <TableHead>{tp('table_headers.contact_info')}</TableHead>
                <TableHead>{tp('table_headers.status')}</TableHead>
                <TableHead>{tp('table_headers.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {companies && companies.length > 0 ? (
                companies.map((company: Company) => (
                  <TableRow key={company.id}>
                    <TableCell>{company.id}</TableCell>
                    <TableCell>{company.name}</TableCell>
                    <TableCell>{company.country?.name || tp('messages.country_fallback', { countryId: company.country_id })}</TableCell>
                    <TableCell>{company.contact || "-"}</TableCell>
                    <TableCell>
                      {company.phone ? <div>{tp('contact_info.phone')}: {company.phone}</div> : null}
                      {company.email ? <div>{tp('contact_info.email')}: {company.email}</div> : null}
                      {!company.phone && !company.email ? "-" : null}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          company.status
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {company.status ? tp('status.enabled') : tp('status.disabled')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(company)}
                        >
                          {tp('actions.edit')}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    {tp('messages.no_data')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <CompanyForm
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        company={editingCompany}
        onSuccess={handleSuccess}
      />
    </div>
  );
} 