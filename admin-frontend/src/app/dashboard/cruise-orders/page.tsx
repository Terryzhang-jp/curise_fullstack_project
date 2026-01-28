'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Upload, FileText, CheckCircle, AlertCircle, Search, Users, Mail } from 'lucide-react';
import { CruiseOrderUpload } from './components/CruiseOrderUpload';
import { CruiseOrderAnalysis } from './components/CruiseOrderAnalysis';
import { CruiseOrderMatch } from './components/CruiseOrderMatch';
import { CruiseOrderSupplierAssignment } from './components/CruiseOrderSupplierAssignment';
import { CruiseOrderEmailPreparation } from './components/CruiseOrderEmailPreparation';
import { CruiseOrderConfirm } from './components/CruiseOrderConfirm';
import { CruiseOrderUploadResponse, CruiseOrderMatchResponse } from '@/lib/api/cruise-orders';
import { usePageTranslation } from '@/lib/i18n/hooks';
import { toast } from 'sonner';

type Step = 'upload' | 'analysis' | 'match' | 'supplier-assignment' | 'email-preparation' | 'complete';

interface ProductSupplierAssignment {
  productIndex: number;
  supplierId: number;
  supplierName: string;
  productCode: string;
  productName: string;
  productNameJp?: string; // 🔧 添加日语名称字段
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  currency: string;
  originalPoNumber?: string; // 🔧 添加原始PO编号字段
}

export default function CruiseOrdersPage() {
  const { tp, t } = usePageTranslation('cruise-orders');
  const searchParams = useSearchParams();
  const [currentStep, setCurrentStep] = useState<Step>('upload');
  const [uploadData, setUploadData] = useState<CruiseOrderUploadResponse | null>(null);
  const [matchResults, setMatchResults] = useState<CruiseOrderMatchResponse | null>(null);
  const [selectedProductIndices, setSelectedProductIndices] = useState<number[]>([]);
  const [supplierAssignments, setSupplierAssignments] = useState<ProductSupplierAssignment[]>([]);

  // 检查是否从订单仓库跳转过来
  useEffect(() => {
    const from = searchParams.get('from');
    if (from === 'repository') {
      // 从sessionStorage加载数据
      const storedData = sessionStorage.getItem('cruiseOrderData');
      if (storedData) {
        try {
          const data = JSON.parse(storedData) as CruiseOrderUploadResponse;
          console.log('📥 从订单仓库加载数据:', data);
          setUploadData(data);
          setCurrentStep('analysis');
          // 清除sessionStorage
          sessionStorage.removeItem('cruiseOrderData');
        } catch (error) {
          console.error('Failed to parse cruise order data:', error);
          toast.error('加载订单数据失败，请重新从订单仓库转换');
        }
      }
    }
  }, [searchParams]);

  const handleUploadComplete = (data: CruiseOrderUploadResponse) => {
    // 🔧 添加VOYAGE验证日志
    console.log('📤 上传完成，VOYAGE CODE:', data.orders[0]?.ship_code);
    setUploadData(data);
    setCurrentStep('analysis');
  };

  const handleAnalysisNext = () => {
    setCurrentStep('match');
  };

  const handleMatchNext = (selectedIndices: number[], matchData: CruiseOrderMatchResponse) => {
    setSelectedProductIndices(selectedIndices);
    setMatchResults(matchData);
    setCurrentStep('supplier-assignment');
  };

  const handleSupplierAssignmentNext = (assignments: ProductSupplierAssignment[]) => {
    setSupplierAssignments(assignments);
    setCurrentStep('email-preparation');
  };

  const handleEmailPreparationNext = () => {
    setCurrentStep('complete');
  };

  const handleReset = () => {
    setCurrentStep('upload');
    setUploadData(null);
    setMatchResults(null);
    setSelectedProductIndices([]);
    setSupplierAssignments([]);
  };

  const steps = [
    { key: 'upload', label: tp('steps.upload'), icon: Upload },
    { key: 'analysis', label: tp('steps.analysis'), icon: FileText },
    { key: 'match', label: tp('steps.match'), icon: Search },
    { key: 'supplier-assignment', label: tp('steps.supplier_assignment'), icon: Users },
    { key: 'email-preparation', label: tp('steps.email_preparation'), icon: Mail },
    { key: 'complete', label: tp('steps.complete'), icon: CheckCircle },
  ];

  const currentStepIndex = steps.findIndex(step => step.key === currentStep);

  return (
    <div className="p-6 min-h-screen flex flex-col">
      <div className="mb-8 flex-shrink-0">
        <h1 className="text-3xl font-bold">{tp('page_title')}</h1>
        <p className="text-gray-600 mt-2">
          {tp('page_description')}
        </p>
      </div>

      {/* 步骤指示器 */}
      <div className="mb-8 flex-shrink-0">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === currentStepIndex;
            const isCompleted = index < currentStepIndex;
            
            return (
              <div key={step.key} className="flex items-center">
                <div className={`
                  flex items-center justify-center w-10 h-10 rounded-full border-2
                  ${isActive ? 'border-blue-500 bg-blue-500 text-white' : 
                    isCompleted ? 'border-green-500 bg-green-500 text-white' : 
                    'border-gray-300 bg-white text-gray-500'}
                `}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`ml-2 text-sm font-medium
                  ${isActive ? 'text-blue-600' : 
                    isCompleted ? 'text-green-600' : 
                    'text-gray-500'}
                `}>
                  {step.label}
                </span>
                {index < steps.length - 1 && (
                  <div className={`mx-4 h-px w-12 
                    ${index < currentStepIndex ? 'bg-green-500' : 'bg-gray-300'}
                  `} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 步骤内容 */}
      <div className={`flex-1 bg-white rounded-lg shadow-sm border flex flex-col ${
        currentStep === 'email-preparation' ? 'min-h-[600px]' : 'overflow-auto'
      }`}>
        <div className={currentStep === 'email-preparation' ? 'flex-1 flex flex-col' : 'p-6'}>
        {currentStep === 'upload' && (
          <CruiseOrderUpload onUploadComplete={handleUploadComplete} />
        )}
        
        {currentStep === 'analysis' && uploadData && (
          <CruiseOrderAnalysis
            uploadData={uploadData}
            onNext={handleAnalysisNext}
            onBack={() => setCurrentStep('upload')}
          />
        )}
        
        {currentStep === 'match' && uploadData && (
          <CruiseOrderMatch
            uploadData={uploadData}
            onNext={handleMatchNext}
            onBack={() => setCurrentStep('analysis')}
          />
        )}
        
        {currentStep === 'supplier-assignment' && uploadData && matchResults && (
          <CruiseOrderSupplierAssignment
            uploadData={uploadData}
            matchResults={matchResults}
            selectedProductIndices={selectedProductIndices}
            onNext={handleSupplierAssignmentNext}
            onBack={() => setCurrentStep('match')}
          />
        )}
        
        {currentStep === 'email-preparation' && supplierAssignments.length > 0 && (
          <CruiseOrderEmailPreparation
            assignments={supplierAssignments}
            onNext={handleEmailPreparationNext}
            onBack={() => setCurrentStep('supplier-assignment')}
            countryId={uploadData?.country_id}
            shipName={uploadData?.orders[0]?.ship_name}
          />
        )}
        
        {currentStep === 'complete' && (
          <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-green-600 mb-2">{tp('completion.title')}</h2>
            <p className="text-gray-600 mb-6">
              {tp('completion.message')}
            </p>
            <div className="space-x-4">
              <Button onClick={handleReset} variant="outline">
                {tp('completion.new_order_button')}
              </Button>
              <Button onClick={() => window.location.href = '/dashboard/orders'}>
                查看订单跟踪
              </Button>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}