"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Modal } from "@/components/ui/modal";
import { FormField, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { createCompany, updateCompany } from "@/lib/api/companies";
import { getCountries } from "@/lib/api/countries";
import { Company, CompanyCreate, CompanyUpdate } from "@/lib/api/types";
import { toast } from "sonner";
import { usePageTranslation } from "@/lib/i18n/hooks";

interface CompanyFormProps {
  isOpen: boolean;
  onClose: () => void;
  company: Company | null;
  onSuccess: () => void;
}

export default function CompanyForm({ isOpen, onClose, company, onSuccess }: CompanyFormProps) {
  const { tp } = usePageTranslation('companies');
  const [formData, setFormData] = useState<CompanyCreate | CompanyUpdate>({
    name: company?.name || "",
    country_id: company?.country_id || 0,
    contact: company?.contact || "",
    email: company?.email || "",
    phone: company?.phone || "",
    status: company?.status !== undefined ? company.status : true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // 获取国家列表用于选择框
  const { data: countries = [] } = useQuery({
    queryKey: ["countries"],
    queryFn: () => getCountries(),
    staleTime: 1000 * 60 * 10, // 10分钟内不重新获取
  });

  // 国家选项
  const countryOptions = (countries as any[]).map((country) => ({
    value: country.id,
    label: country.name,
  }));

  // 创建公司的mutation
  const createMutation = useMutation({
    mutationFn: createCompany,
    onSuccess: () => {
      onSuccess();
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.detail || tp('messages.create_error'));
    },
  });

  // 更新公司的mutation
  const updateMutation = useMutation({
    mutationFn: (data: CompanyUpdate) => {
      if (!company) throw new Error("No company to update");
      return updateCompany(company.id, data);
    },
    onSuccess: () => {
      onSuccess();
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.detail || tp('messages.update_error'));
    },
  });

  // 当编辑的公司变化时，更新表单数据
  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name,
        country_id: company.country_id,
        contact: company.contact || "",
        email: company.email || "",
        phone: company.phone || "",
        status: company.status,
      });
    } else {
      resetForm();
    }
  }, [company]);

  // 处理表单输入变更
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : name === "country_id" ? Number(value) : value,
    }));
    
    // 清除错误
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // 表单验证
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) {
      newErrors.name = tp('messages.name_required');
    }
    if (!formData.country_id) {
      newErrors.country_id = tp('messages.country_required');
    }
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email as string)) {
      newErrors.email = tp('messages.email_invalid');
    }
    
    if (formData.phone && !/^[0-9+\-()\s]+$/.test(formData.phone as string)) {
      newErrors.phone = tp('messages.phone_invalid');
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 提交表单
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (company) {
      // 更新现有公司
      updateMutation.mutate(formData as CompanyUpdate);
    } else {
      // 创建新公司
      createMutation.mutate(formData as CompanyCreate);
    }
  };

  // 重置表单
  const resetForm = () => {
    setFormData({
      name: "",
      country_id: 0,
      contact: "",
      email: "",
      phone: "",
      status: true,
    });
    setErrors({});
  };

  // 关闭模态窗口时重置表单
  const handleClose = () => {
    onClose();
    // 延迟重置表单，确保动画结束后再重置
    if (!company) {
      setTimeout(resetForm, 300);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={company ? tp('form.edit_title') : tp('form.add_title')}
    >
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <FormField>
            <FormLabel htmlFor="name">{tp('form.company_name_label')}</FormLabel>
            <Input
              id="name"
              name="name"
              value={formData.name as string}
              onChange={handleChange}
              placeholder={tp('form.company_name_placeholder')}
              error={errors.name}
            />
          </FormField>

          <FormField>
            <FormLabel htmlFor="country_id">{tp('form.country_label')}</FormLabel>
            <Select value={formData.country_id?.toString() || ""} onValueChange={(value) => handleChange({ target: { name: "country_id", value } } as any)}>
              <SelectTrigger className={errors.country_id ? "border-red-500" : ""}>
                <SelectValue placeholder={tp('form.country_placeholder')} />
              </SelectTrigger>
              <SelectContent>
                {countryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value.toString()}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.country_id && (
              <p className="mt-1 text-xs text-red-500">{errors.country_id}</p>
            )}
          </FormField>

          <FormField>
            <FormLabel htmlFor="contact">{tp('form.contact_label')}</FormLabel>
            <Input
              id="contact"
              name="contact"
              value={formData.contact as string}
              onChange={handleChange}
              placeholder={tp('form.contact_placeholder')}
            />
          </FormField>

          <FormField>
            <FormLabel htmlFor="email">{tp('form.email_label')}</FormLabel>
            <Input
              id="email"
              name="email"
              type="email"
              value={formData.email as string}
              onChange={handleChange}
              placeholder={tp('form.email_placeholder')}
              error={errors.email}
            />
          </FormField>

          <FormField>
            <FormLabel htmlFor="phone">{tp('form.phone_label')}</FormLabel>
            <Input
              id="phone"
              name="phone"
              value={formData.phone as string}
              onChange={handleChange}
              placeholder={tp('form.phone_placeholder')}
              error={errors.phone}
            />
          </FormField>

          <FormField>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="status"
                name="status"
                checked={formData.status as boolean}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300 text-slate-600 focus:ring-slate-500"
              />
              <FormLabel htmlFor="status">{tp('form.status_label')}</FormLabel>
            </div>
          </FormField>
        </div>

        <div className="mt-6 flex justify-end space-x-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {tp('form.cancel')}
          </Button>
          <Button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {createMutation.isPending || updateMutation.isPending ? tp('form.saving') : tp('form.save')}
          </Button>
        </div>
      </form>
    </Modal>
  );
} 