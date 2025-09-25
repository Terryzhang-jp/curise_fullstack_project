'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { excelGeneratorApi, convertToPurchaseOrderRequest } from '@/lib/api/excel-generator';
import axiosInstance from '@/lib/api/axios';
import ExcelPreviewModal from '@/components/excel/ExcelPreviewModal';

// 新的组件导入
import { SupplierListPanel, SendStatus } from './SupplierListPanel';
import { EmailEditorPanel } from './EmailEditorPanel';
import { EmailBatchOperationBar } from './EmailBatchOperationBar';
import EmailSendLock from '@/components/email/EmailSendLock';

interface ProductSupplierAssignment {
  productIndex: number;
  supplierId: number;
  supplierName: string;
  productCode: string;
  productName: string;
  productNameJp?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currency: string;
  deliveryDate?: string;
  shipCode?: string;
  voyageNumber?: string;
  poNumber?: string;
}

interface SupplierEmailInfo {
  supplierId: number;
  supplierName: string;
  email: string;
  products: ProductSupplierAssignment[];
  totalValue: number;
  emailContent: string;
  sent: boolean;
}

interface EmailDraft {
  subject: string;
  content: string;
  attachments: File[];
}

interface CruiseOrderEmailPreparationProps {
  assignments: ProductSupplierAssignment[];
  onNext: () => void;
  onBack: () => void;
}

export function CruiseOrderEmailPreparation({
  assignments,
  onNext,
  onBack
}: CruiseOrderEmailPreparationProps) {
  // 基础数据状态
  const [supplierEmails, setSupplierEmails] = useState<SupplierEmailInfo[]>([]);
  const [loading, setLoading] = useState(true);
  
  // 新的状态管理
  const [selectedSupplierId, setSelectedSupplierId] = useState<number | null>(null);
  const [emailDrafts, setEmailDrafts] = useState<Map<number, EmailDraft>>(new Map());
  const [sendingStatus, setSendingStatus] = useState<Map<number, SendStatus>>(new Map());
  const [batchSelection, setBatchSelection] = useState<Set<number>>(new Set());
  const [isEmailSendLocked, setIsEmailSendLocked] = useState(true);
  
  // Excel预览相关
  const [excelPreviewData, setExcelPreviewData] = useState<any>(null);
  const [showExcelPreview, setShowExcelPreview] = useState(false);
  const [previewingSupplierId, setPreviewingSupplierId] = useState<number | null>(null);

  // 初始化数据
  useEffect(() => {
    prepareEmailsForSuppliers();
  }, [assignments]);

  // 自动选择第一个供应商
  useEffect(() => {
    if (supplierEmails.length > 0 && !selectedSupplierId) {
      setSelectedSupplierId(supplierEmails[0].supplierId);
    }
  }, [supplierEmails]); // 移除selectedSupplierId依赖，避免无限循环

  // 准备供应商邮件数据
  const prepareEmailsForSuppliers = async () => {
    try {
      setLoading(true);
      
      // 按供应商分组产品
      const supplierGroups = assignments.reduce((groups, assignment) => {
        const key = assignment.supplierId;
        if (!groups[key]) {
          groups[key] = [];
        }
        groups[key].push(assignment);
        return groups;
      }, {} as Record<number, ProductSupplierAssignment[]>);

      // 获取供应商信息
      const supplierIds = Object.keys(supplierGroups).map(Number);

      // 逐个获取供应商信息（因为后端没有批量获取接口）
      const suppliers = [];
      for (const supplierId of supplierIds) {
        try {
          const supplierResponse = await axiosInstance.get(`/api/v1/suppliers/${supplierId}`);
          suppliers.push(supplierResponse.data);
        } catch (error) {
          console.error(`获取供应商 ${supplierId} 信息失败:`, error);
          // 如果获取失败，使用默认信息
          suppliers.push({
            id: supplierId,
            name: `供应商 ${supplierId}`,
            email: `supplier${supplierId}@example.com`,
            contact: '',
            phone: ''
          });
        }
      }

      // 生成邮件信息
      const emailInfos: SupplierEmailInfo[] = suppliers.map((supplier: any) => {
        const products = supplierGroups[supplier.id] || [];
        const totalValue = products.reduce((sum, p) => sum + p.totalPrice, 0);
        
        // 生成默认邮件内容
        const emailContent = generateDefaultEmailContent(supplier, products);

        return {
          supplierId: supplier.id,
          supplierName: supplier.name,
          email: supplier.email,
          products,
          totalValue,
          emailContent,
          sent: false
        };
      });

      setSupplierEmails(emailInfos);

      // 初始化发送状态
      const initialStatus = new Map<number, SendStatus>();
      emailInfos.forEach(info => {
        initialStatus.set(info.supplierId, 'pending');
      });
      setSendingStatus(initialStatus);

      // 🔧 初始化默认草稿，确保批量发送时有内容可发送
      const initialDrafts = new Map<number, EmailDraft>();
      emailInfos.forEach(info => {
        initialDrafts.set(info.supplierId, {
          subject: `询价单 - ${info.supplierName}`,
          content: info.emailContent,
          attachments: []
        });
      });
      setEmailDrafts(initialDrafts);

    } catch (error) {
      console.error('准备邮件数据失败:', error);
      toast.error('准备邮件数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 生成默认邮件内容
  const generateDefaultEmailContent = (supplier: any, products: ProductSupplierAssignment[]) => {
    const productList = products.map(p => 
      `- ${p.productName} (${p.productCode}): ${p.quantity}个`
    ).join('\n');

    return `尊敬的 ${supplier.name}，

我们需要以下产品的报价：

${productList}

请提供详细报价，包括：
1. 单价和总价
2. 交货期
3. 付款条件
4. 包装规格

期待您的回复。

谢谢！`;
  };

  // 供应商选择处理
  const handleSelectSupplier = (supplierId: number) => {
    setSelectedSupplierId(supplierId);
  };

  // 草稿变更处理
  const handleDraftChange = (draft: EmailDraft) => {
    if (selectedSupplierId) {
      setEmailDrafts(prev => new Map(prev.set(selectedSupplierId, draft)));
    }
  };

  // 批量选择处理
  const handleBatchSelectionChange = (supplierId: number, selected: boolean) => {
    setBatchSelection(prev => {
      const newSelection = new Set(prev);
      if (selected) {
        newSelection.add(supplierId);
      } else {
        newSelection.delete(supplierId);
      }
      return newSelection;
    });
  };

  const handleSelectAll = () => {
    setBatchSelection(new Set(supplierEmails.map(s => s.supplierId)));
  };

  const handleDeselectAll = () => {
    setBatchSelection(new Set());
  };

  // 发送单个邮件
  const handleSendEmail = async () => {
    if (!selectedSupplierId) return;

    const supplier = supplierEmails.find(s => s.supplierId === selectedSupplierId);
    const draft = emailDrafts.get(selectedSupplierId);
    
    if (!supplier || !draft) return;

    try {
      setSendingStatus(prev => new Map(prev.set(selectedSupplierId, 'sending')));

      // 准备发送邮件的FormData
      const formData = new FormData();
      formData.append('supplier_id', supplier.supplierId.toString());
      formData.append('subject', draft.subject);
      formData.append('content', draft.content);

      // 🔧 添加产品数据以生成询价Excel
      const productsData = supplier.products.map(product => ({
        product_code: product.productCode || '',
        product_name_en: product.productName || '',
        product_name_jp: product.productNameJp || product.productName || '',
        pack_size: `${product.quantity}*1EA/CT`,
        quantity: product.quantity || 0,
        unit: 'PC',
        unit_price: product.unitPrice || 0,
        amount: product.totalPrice || 0,
        currency: product.currency || 'JPY'
      }));
      formData.append('products_data', JSON.stringify(productsData));

      // 添加自定义附件
      draft.attachments.forEach((file) => {
        formData.append(`additional_attachments`, file);
      });

      const response = await axiosInstance.post('/api/v1/suppliers/send-inquiry-email', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // 检查HTTP状态码，200表示成功
      if (response.status === 200 && response.data.message) {
        setSendingStatus(prev => new Map(prev.set(selectedSupplierId, 'sent')));
        toast.success(`邮件已发送给 ${supplier.supplierName}`);
      } else {
        throw new Error(response.data.message || '发送失败');
      }

    } catch (error) {
      console.error('发送邮件失败:', error);
      setSendingStatus(prev => new Map(prev.set(selectedSupplierId, 'failed')));
      toast.error(`发送邮件失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  };

  // 批量发送邮件
  const handleSendSelected = async () => {
    const selectedSuppliers = supplierEmails.filter(s => batchSelection.has(s.supplierId));

    if (selectedSuppliers.length === 0) {
      toast.error('请先选择要发送的供应商');
      return;
    }

    let successCount = 0;
    let failedCount = 0;

    for (const supplier of selectedSuppliers) {
      let draft = emailDrafts.get(supplier.supplierId);

      // 🔧 如果没有草稿，使用默认内容
      if (!draft) {
        draft = {
          subject: `询价单 - ${supplier.supplierName}`,
          content: supplier.emailContent,
          attachments: []
        };
        // 保存默认草稿
        setEmailDrafts(prev => new Map(prev.set(supplier.supplierId, draft!)));
      }

      try {
        setSendingStatus(prev => new Map(prev.set(supplier.supplierId, 'sending')));

        // 发送逻辑（与单个发送相同）
        const formData = new FormData();
        formData.append('supplier_id', supplier.supplierId.toString());
        formData.append('subject', draft.subject);
        formData.append('content', draft.content);

        const productsData = supplier.products.map(product => ({
          product_code: product.productCode || '',
          product_name_en: product.productName || '',
          product_name_jp: product.productNameJp || product.productName || '',
          pack_size: `${product.quantity}*1EA/CT`,
          quantity: product.quantity || 0,
          unit: 'PC',
          unit_price: product.unitPrice || 0,
          amount: product.totalPrice || 0,
          currency: product.currency || 'JPY'
        }));
        formData.append('products_data', JSON.stringify(productsData));

        draft.attachments.forEach((file) => {
          formData.append(`additional_attachments`, file);
        });

        const response = await axiosInstance.post('/api/v1/suppliers/send-inquiry-email', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        // 检查HTTP状态码，200表示成功
        if (response.status === 200 && response.data.message) {
          setSendingStatus(prev => new Map(prev.set(supplier.supplierId, 'sent')));
          successCount++;
          console.log(`✅ 邮件发送成功: ${supplier.supplierName} (${supplier.email})`);
        } else {
          throw new Error(response.data.message || '发送失败');
        }

      } catch (error) {
        console.error(`❌ 发送邮件给 ${supplier.supplierName} 失败:`, error);
        setSendingStatus(prev => new Map(prev.set(supplier.supplierId, 'failed')));
        failedCount++;
      }
    }

    // 提供详细的发送结果反馈
    if (successCount > 0 && failedCount === 0) {
      toast.success(`批量发送完成！成功发送 ${successCount} 封邮件`);
    } else if (successCount > 0 && failedCount > 0) {
      toast.warning(`批量发送完成！成功 ${successCount} 封，失败 ${failedCount} 封`);
    } else if (failedCount > 0) {
      toast.error(`批量发送失败！${failedCount} 封邮件发送失败`);
    } else {
      toast.error('没有邮件被发送');
    }
  };

  const handleSendAll = async () => {
    setBatchSelection(new Set(supplierEmails.map(s => s.supplierId)));
    await handleSendSelected();
  };

  // Excel预览和下载
  const handlePreviewExcel = async () => {
    if (!selectedSupplierId) return;

    const supplier = supplierEmails.find(s => s.supplierId === selectedSupplierId);
    if (!supplier) return;

    try {
      const request = convertToPurchaseOrderRequest(supplier);
      const response = await excelGeneratorApi.previewPurchaseOrder(request);

      setExcelPreviewData(response);
      setPreviewingSupplierId(selectedSupplierId);
      setShowExcelPreview(true);
    } catch (error) {
      console.error('预览Excel失败:', error);
      toast.error('预览Excel失败');
    }
  };

  const handleDownloadExcel = async (modificationData?: any) => {
    if (!selectedSupplierId) return;

    const supplier = supplierEmails.find(s => s.supplierId === selectedSupplierId);
    if (!supplier) return;

    try {
      const request = convertToPurchaseOrderRequest(supplier);

      if (modificationData) {
        // 如果有修改数据，使用更新API
        const blob = await excelGeneratorApi.updateAndGenerateExcel(modificationData, request);
        excelGeneratorApi.downloadExcelFile(
          blob,
          `询价单_${supplier.supplierName}_${new Date().toISOString().slice(0, 10)}.xlsx`
        );
      } else {
        // 使用原始数据，直接调用生成并下载方法
        await excelGeneratorApi.generateAndDownloadPurchaseOrder(request);
      }

      toast.success('Excel文件已下载');
    } catch (error) {
      console.error('下载Excel失败:', error);
      toast.error('下载Excel失败');
    }
  };

  // 保存草稿
  const handleSaveDraft = () => {
    toast.success('草稿已保存');
  };

  // 解锁处理（通过EmailSendLock组件的安全确认）
  const handleUnlock = () => {
    setIsEmailSendLocked(false);
  };

  // 锁定处理
  const handleLock = () => {
    setIsEmailSendLocked(true);
  };

  // 计算统计数据
  const totalValue = supplierEmails.reduce((sum, s) => sum + s.totalValue, 0);
  const currency = supplierEmails[0]?.products[0]?.currency || 'JPY';
  const sentCount = Array.from(sendingStatus.values()).filter(status => status === 'sent').length;
  const sendingCount = Array.from(sendingStatus.values()).filter(status => status === 'sending').length;
  const failedCount = Array.from(sendingStatus.values()).filter(status => status === 'failed').length;

  const currentSupplier = supplierEmails.find(s => s.supplierId === selectedSupplierId);
  const currentDraft = selectedSupplierId ? emailDrafts.get(selectedSupplierId) : null;
  const currentSendStatus = selectedSupplierId ? (sendingStatus.get(selectedSupplierId) || 'pending') : 'pending';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">准备邮件数据...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-50 min-h-0">
      {/* 使用EmailSendLock包装整个邮件发送区域 */}
      <EmailSendLock
        isLocked={isEmailSendLocked}
        onUnlock={handleUnlock}
        onLock={handleLock}
        lockMessage="邮件发送已锁定，防止误触发送给供应商"
        confirmationText="我确认我即将发送邮件"
        autoLockTimeout={300} // 5分钟自动锁定
      >
        {/* 顶部批量操作栏 */}
        <EmailBatchOperationBar
          totalSuppliers={supplierEmails.length}
          selectedCount={batchSelection.size}
          sentCount={sentCount}
          sendingCount={sendingCount}
          failedCount={failedCount}
          totalValue={totalValue}
          currency={currency}
          isEmailSendLocked={isEmailSendLocked}
          onSendSelected={handleSendSelected}
          onSendAll={handleSendAll}
        />

        {/* 主要内容区域 - 左右布局 */}
        <div className="flex-1 flex overflow-hidden">
          {/* 左侧供应商列表 */}
          <div className="w-1/3 min-w-[400px]">
            <SupplierListPanel
              suppliers={supplierEmails}
              selectedSupplierId={selectedSupplierId}
              onSelectSupplier={handleSelectSupplier}
              sendingStatus={sendingStatus}
              batchSelection={batchSelection}
              onBatchSelectionChange={handleBatchSelectionChange}
              onSelectAll={handleSelectAll}
              onDeselectAll={handleDeselectAll}
            />
          </div>

          {/* 右侧邮件编辑器 */}
          <div className="flex-1">
            <EmailEditorPanel
              supplier={currentSupplier || null}
              emailDraft={currentDraft || null}
              sendStatus={currentSendStatus}
              onDraftChange={handleDraftChange}
              onSendEmail={handleSendEmail}
              onSaveDraft={handleSaveDraft}
              onPreviewExcel={handlePreviewExcel}
              onDownloadExcel={handleDownloadExcel}
              isEmailSendLocked={isEmailSendLocked}
            />
          </div>
        </div>
      </EmailSendLock>

      {/* Excel预览模态框 */}
      {showExcelPreview && excelPreviewData && selectedSupplierId && (
        <ExcelPreviewModal
          isOpen={showExcelPreview}
          onClose={() => setShowExcelPreview(false)}
          purchaseOrderRequest={convertToPurchaseOrderRequest(
            supplierEmails.find(s => s.supplierId === selectedSupplierId) || {} as any
          )}
          onDownload={handleDownloadExcel}
        />
      )}
    </div>
  );
}
