'use client';

import { useState, useEffect } from 'react';
import { usePageTranslation } from '@/lib/i18n/hooks';
import { toast } from 'sonner';
import { excelGeneratorApi, convertToPurchaseOrderRequest } from '@/lib/api/excel-generator';
import axiosInstance from '@/lib/api/axios';
import ExcelPreviewModal from '@/components/excel/ExcelPreviewModal';
import type { Port } from '@/lib/api/types';

// 新的组件导入
import { SupplierListPanel, SendStatus } from './SupplierListPanel';
import { EmailEditorPanel } from './EmailEditorPanel';
import { EmailBatchOperationBar } from './EmailBatchOperationBar';
import EmailSendLock from '@/components/email/EmailSendLock';
import InquirySettingsPanel from '@/components/inquiry/InquirySettingsPanel';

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
  countryId?: number;  // 订单国家ID，用于判断是否为日本订单
  shipName?: string;   // 船名，用于Excel表头显示
}

export function CruiseOrderEmailPreparation({
  assignments,
  onNext,
  onBack,
  countryId,
  shipName
}: CruiseOrderEmailPreparationProps) {
  const { tp } = usePageTranslation('cruise-orders');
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

  // 询价单设置面板
  const [showInquirySettings, setShowInquirySettings] = useState(false);

  // 港口选择状态
  // 🔧 修复：根据countryId判断默认值，非日本订单不使用日语默认值
  const isJapanOrder = countryId === 9;  // Japan country_id = 9
  const [selectedPort, setSelectedPort] = useState<Port | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState<string>(isJapanOrder ? '神奈川県横浜市中区海岸通り1-1-4' : '');
  const [deliveryRecipient, setDeliveryRecipient] = useState<string>(isJapanOrder ? '株式会社松武' : '');
  const [contactPerson, setContactPerson] = useState<string>(isJapanOrder ? '担当：Ms.トウ 080-6259-5888' : '');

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
          console.error(tp('email_preparation.errors.get_supplier_failed', { id: supplierId }), error);
          // 如果获取失败，使用默认信息
          suppliers.push({
            id: supplierId,
            name: `${tp('email_preparation.supplier_name_default')} ${supplierId}`,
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
          subject: tp('email_preparation.quote_subject_template', { supplier: info.supplierName }),
          content: info.emailContent,
          attachments: []
        });
      });
      setEmailDrafts(initialDrafts);

    } catch (error) {
      console.error(tp('email_preparation.errors.prepare_email_failed'), error);
      toast.error(tp('email_preparation.errors.prepare_email_failed'));
    } finally {
      setLoading(false);
    }
  };

  // 生成默认邮件内容
  const generateDefaultEmailContent = (supplier: any, products: ProductSupplierAssignment[]) => {
    const productList = products.map(p =>
      tp('email_preparation.email_template.product_line', { product: p.productName, code: p.productCode, quantity: p.quantity })
    ).join('\n');

    return `${tp('email_preparation.email_template.greeting', { supplier: supplier.name })}

${tp('email_preparation.email_template.intro')}

${productList}

${tp('email_preparation.email_template.requirements')}
${tp('email_preparation.email_template.requirement_1')}
${tp('email_preparation.email_template.requirement_2')}
${tp('email_preparation.email_template.requirement_3')}
${tp('email_preparation.email_template.requirement_4')}

${tp('email_preparation.email_template.closing')}

${tp('email_preparation.email_template.thanks')}`;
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

  // 港口选择处理
  const handlePortChange = (port: Port | null, address: string, recipient: string, contact: string) => {
    console.log('🚢 港口选择变更:', { port: port?.name, address, recipient, contact });
    setSelectedPort(port);
    setDeliveryAddress(address);
    setDeliveryRecipient(recipient);
    setContactPerson(contact);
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

      // 🔧 添加配送地址、接收方和担当者信息
      formData.append('delivery_address', deliveryAddress);
      formData.append('delivery_recipient', deliveryRecipient);
      formData.append('contact_person', contactPerson);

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
        toast.success(tp('email_preparation.email_send_success', { supplier: supplier.supplierName }));
      } else {
        throw new Error(response.data.message || tp('email_preparation.errors.send_failed'));
      }

    } catch (error) {
      console.error(tp('email_preparation.errors.send_failed'), error);
      setSendingStatus(prev => new Map(prev.set(selectedSupplierId, 'failed')));
      toast.error(tp('email_preparation.email_send_failed', { error: error instanceof Error ? error.message : tp('email_preparation.errors.unknown_error') }));
    }
  };

  // 批量发送邮件
  const handleSendSelected = async () => {
    const selectedSuppliers = supplierEmails.filter(s => batchSelection.has(s.supplierId));

    if (selectedSuppliers.length === 0) {
      toast.error(tp('email_preparation.please_select_suppliers'));
      return;
    }

    let successCount = 0;
    let failedCount = 0;

    for (const supplier of selectedSuppliers) {
      let draft = emailDrafts.get(supplier.supplierId);

      // 🔧 如果没有草稿，使用默认内容
      if (!draft) {
        draft = {
          subject: tp('email_preparation.quote_subject_template', { supplier: supplier.supplierName }),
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

        // 🔧 添加配送地址、接收方和担当者信息
        formData.append('delivery_address', deliveryAddress);
        formData.append('delivery_recipient', deliveryRecipient);
        formData.append('contact_person', contactPerson);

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
          console.log(`✅ ${tp('email_preparation.email_send_success', { supplier: supplier.supplierName })} (${supplier.email})`);
        } else {
          throw new Error(response.data.message || tp('email_preparation.errors.send_failed'));
        }

      } catch (error) {
        console.error(`❌ ${tp('email_preparation.email_send_failed', { error: supplier.supplierName })}:`, error);
        setSendingStatus(prev => new Map(prev.set(supplier.supplierId, 'failed')));
        failedCount++;
      }
    }

    // 提供详细的发送结果反馈
    if (successCount > 0 && failedCount === 0) {
      toast.success(tp('email_preparation.batch_send_success', { success: successCount }));
    } else if (successCount > 0 && failedCount > 0) {
      toast.warning(tp('email_preparation.batch_send_partial', { success: successCount, failed: failedCount }));
    } else if (failedCount > 0) {
      toast.error(tp('email_preparation.batch_send_failed', { failed: failedCount }));
    } else {
      toast.error(tp('email_preparation.no_emails_sent'));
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
      // 🔧 修复：从产品中提取voyageNumber、originalPoNumber和deliveryDate
      const voyageNumber = supplier.products[0]?.voyageNumber || '';
      const poNumber = supplier.products[0]?.originalPoNumber || '';
      const deliveryDate = supplier.products[0]?.deliveryDate || '';
      console.log('📋 Excel预览 - 使用的送货地址:', deliveryAddress, '接收方:', deliveryRecipient, '担当者:', contactPerson, 'VOYAGE:', voyageNumber, 'Delivery Date:', deliveryDate, 'countryId:', countryId, 'shipName:', shipName);
      const request = convertToPurchaseOrderRequest(supplier, deliveryDate, deliveryAddress, deliveryRecipient, contactPerson, voyageNumber, poNumber, countryId, shipName);
      console.log('📋 Excel预览 - 生成的请求:', request);
      const response = await excelGeneratorApi.previewPurchaseOrder(request);

      setExcelPreviewData(response);
      setPreviewingSupplierId(selectedSupplierId);
      setShowExcelPreview(true);
    } catch (error) {
      console.error(tp('email_preparation.preview_excel_failed'), error);
      toast.error(tp('email_preparation.preview_excel_failed'));
    }
  };

  const handleDownloadExcel = async (modificationData?: any) => {
    if (!selectedSupplierId) return;

    const supplier = supplierEmails.find(s => s.supplierId === selectedSupplierId);
    if (!supplier) return;

    try {
      // 🔧 修复：从产品中提取voyageNumber、originalPoNumber和deliveryDate
      const voyageNumber = supplier.products[0]?.voyageNumber || '';
      const poNumber = supplier.products[0]?.originalPoNumber || '';
      const deliveryDate = supplier.products[0]?.deliveryDate || '';
      console.log('📥 Excel下载 - 使用的送货地址:', deliveryAddress, '接收方:', deliveryRecipient, '担当者:', contactPerson, 'VOYAGE:', voyageNumber, 'Delivery Date:', deliveryDate, 'countryId:', countryId, 'shipName:', shipName);
      const request = convertToPurchaseOrderRequest(supplier, deliveryDate, deliveryAddress, deliveryRecipient, contactPerson, voyageNumber, poNumber, countryId, shipName);
      console.log('📥 Excel下载 - 生成的请求:', request);

      if (modificationData) {
        // 如果有修改数据，使用更新API
        const blob = await excelGeneratorApi.updateAndGenerateExcel(modificationData, request);
        excelGeneratorApi.downloadExcelFile(
          blob,
          `${tp('email_preparation.quote_file_prefix')}_${supplier.supplierName}_${new Date().toISOString().slice(0, 10)}.xlsx`
        );
      } else {
        // 使用原始数据，直接调用生成并下载方法
        await excelGeneratorApi.generateAndDownloadPurchaseOrder(request);
      }

      toast.success(tp('email_preparation.excel_downloaded'));
    } catch (error) {
      console.error('Download Excel failed:', error);
      toast.error(tp('email_preparation.excel_download_failed'));
    }
  };

  // 保存草稿
  const handleSaveDraft = () => {
    toast.success(tp('email_preparation.draft_saved'));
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
        <span className="ml-2">{tp('email_preparation.loading_email_data')}</span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-50 min-h-0">
      {/* 使用EmailSendLock包装整个邮件发送区域 */}
      {/* 询价单设置面板 - 可折叠 */}
      <div className="px-4 pt-4">
        <button
          onClick={() => setShowInquirySettings(!showInquirySettings)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <span className={`transform transition-transform ${showInquirySettings ? 'rotate-90' : ''}`}>▶</span>
          ⚙️ 询价单设置 {isJapanOrder ? '(日本)' : '(默认)'}
        </button>
        {showInquirySettings && (
          <div className="mb-4">
            <InquirySettingsPanel
              countryId={countryId}
              countryName={isJapanOrder ? 'Japan' : undefined}
              onPreviewRequest={() => {
                if (selectedSupplierId) {
                  handlePreviewExcel();
                } else {
                  toast.error('请先选择一个供应商');
                }
              }}
            />
          </div>
        )}
      </div>

      <EmailSendLock
        isLocked={isEmailSendLocked}
        onUnlock={handleUnlock}
        onLock={handleLock}
        lockMessage={tp('email_preparation.email_lock_message')}
        confirmationText={tp('email_preparation.email_confirmation_text')}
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
              selectedPort={selectedPort}
              onPortChange={handlePortChange}
            />
          </div>
        </div>
      </EmailSendLock>

      {/* Excel预览模态框 */}
      {showExcelPreview && excelPreviewData && selectedSupplierId && (() => {
        const supplier = supplierEmails.find(s => s.supplierId === selectedSupplierId) || {} as any;
        // 🔧 修复：从产品中提取voyageNumber、originalPoNumber和deliveryDate
        const voyageNumber = supplier.products?.[0]?.voyageNumber || '';
        const poNumber = supplier.products?.[0]?.originalPoNumber || '';
        const deliveryDate = supplier.products?.[0]?.deliveryDate || '';
        return (
          <ExcelPreviewModal
            isOpen={showExcelPreview}
            onClose={() => setShowExcelPreview(false)}
            purchaseOrderRequest={convertToPurchaseOrderRequest(
              supplier,
              deliveryDate,
              deliveryAddress,
              deliveryRecipient,
              contactPerson,
              voyageNumber,
              poNumber,
              countryId,
              shipName
            )}
            onDownload={handleDownloadExcel}
          />
        );
      })()}
    </div>
  );
}
