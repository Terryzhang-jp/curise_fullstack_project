"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/layout/PageHeader";
import { uploadOrders } from "@/lib/api/orders";
import { usePageTranslation } from "@/lib/i18n/hooks";

export default function OrderUploadPage() {
  const { tp } = usePageTranslation('order-upload');
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // 检查文件类型
      if (!selectedFile.name.match(/\.(xlsx|xls)$/)) {
        setError(tp('errors.invalid_file_format'));
        setFile(null);
        return;
      }
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError(tp('errors.no_file_selected'));
      return;
    }

    try {
      setIsUploading(true);
      setError(null);

      const formData = new FormData();
      formData.append("file", file);
      await uploadOrders(formData);

      // 上传成功后返回订单列表页
      router.push("/dashboard/orders");
    } catch (err) {
      setError(err instanceof Error ? err.message : tp('errors.upload_failed'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <div>
      <PageHeader
        title={tp('page_header.title')}
        description={tp('page_header.description')}
        actions={
          <Button variant="outline" onClick={handleBack}>
            {tp('actions.back')}
          </Button>
        }
      />

      <div className="max-w-2xl mx-auto">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="space-y-6">
            {/* 文件上传区域 */}
            <div>
              <label className="block text-sm font-medium mb-2">{tp('form.file_label')}</label>
              <div className="flex items-center gap-4">
                <Input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  disabled={isUploading}
                />
                <Button onClick={handleUpload} disabled={!file || isUploading}>
                  {isUploading ? tp('actions.uploading') : tp('actions.upload')}
                </Button>
              </div>
              {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
            </div>

            {/* 上传说明 */}
            <div className="bg-blue-50 p-4 rounded-md">
              <h4 className="text-sm font-medium text-blue-800 mb-2">{tp('instructions.title')}</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• {tp('instructions.use_template')}</li>
                <li>• {tp('instructions.supported_formats')}</li>
                <li>• {tp('instructions.file_size_limit')}</li>
                <li>• {tp('instructions.correct_format')}</li>
                <li>• {tp('instructions.required_fields')}</li>
              </ul>
            </div>

            {/* 下载模板按钮 */}
            <div className="flex justify-center">
              <Button variant="outline" onClick={() => window.open("/templates/order_template.xlsx")}>
                {tp('actions.download_template')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 