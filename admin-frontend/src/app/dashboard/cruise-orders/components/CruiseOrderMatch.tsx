'use client';

import { useState, useEffect } from 'react';
import { usePageTranslation } from '@/lib/i18n/hooks';
import { useI18n } from '@/lib/i18n/context';
import { smartTranslateMatchReason } from '@/lib/utils/match-reason-translator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Package,
  Database,
  TrendingUp,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import {
  CruiseOrderUploadResponse,
  CruiseOrderMatchResponse,
  ProductMatchResult,
  cruiseOrdersApi
} from '@/lib/api/cruise-orders';
import { toast } from 'sonner';

interface CruiseOrderMatchProps {
  uploadData: CruiseOrderUploadResponse;
  onNext: (selectedIndices: number[], matchResults: CruiseOrderMatchResponse) => void;
  onBack: () => void;
}

export function CruiseOrderMatch({ uploadData, onNext, onBack }: CruiseOrderMatchProps) {
  const { tp } = usePageTranslation('cruise-orders');
  const { locale } = useI18n();
  const [matchResults, setMatchResults] = useState<CruiseOrderMatchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  const [selectedProducts, setSelectedProducts] = useState<Set<number>>(new Set());

  const handleMatch = async () => {
    setLoading(true);
    try {
      const result = await cruiseOrdersApi.matchProducts({ upload_id: uploadData.upload_id });
      setMatchResults(result);
      toast.success(tp('match.success_message', { matched: result.matched_products, total: result.total_products }));
    } catch (error: any) {
      console.error('Product matching failed:', error);
      toast.error(error.response?.data?.detail || tp('match.errors.match_failed'));
    } finally {
      setLoading(false);
    }
  };

  const toggleItemExpansion = (index: number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedItems(newExpanded);
  };

  const toggleProductSelection = (index: number) => {
    const newSelected = new Set(selectedProducts);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedProducts(newSelected);
  };

  const handleSelectAll = () => {
    if (!matchResults) return;
    
    const matchedIndices = matchResults.match_results
      .map((result, index) => ({ result, index }))
      .filter(({ result }) => result.match_status === 'matched')
      .map(({ index }) => index);
    
    setSelectedProducts(new Set(matchedIndices));
  };

  const handleSelectNone = () => {
    setSelectedProducts(new Set());
  };

  const handleSelectMatched = () => {
    if (!matchResults) return;
    
    const matchedIndices = matchResults.match_results
      .map((result, index) => ({ result, index }))
      .filter(({ result }) => result.match_status === 'matched')
      .map(({ index }) => index);
    
    setSelectedProducts(new Set(matchedIndices));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'matched':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'possible_match':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'not_matched':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <XCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'matched':
        return tp('match.status.matched');
      case 'possible_match':
        return tp('match.status.possible_match');
      case 'not_matched':
        return tp('match.status.not_matched');
      default:
        return tp('match.status.error');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'matched':
        return 'bg-green-100 text-green-800';
      case 'possible_match':
        return 'bg-yellow-100 text-yellow-800';
      case 'not_matched':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number, currency: string = 'JPY') => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold mb-2">{tp('match.title')}</h2>
        <p className="text-gray-600">
          {tp('match.description')}
        </p>
      </div>

      {!matchResults ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Database className="w-16 h-16 text-blue-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">{tp('match.start_title')}</h3>
            <p className="text-gray-600 mb-6">
              {tp('match.start_description', { count: uploadData.total_products })}
            </p>
            <Button onClick={handleMatch} disabled={loading} className="px-8">
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  {tp('match.matching')}
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  {tp('match.start_button')}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* 产品选择统计 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-blue-900">{tp('match.product_selection')}</h3>
                <p className="text-sm text-blue-700">
                  {tp('match.selected_count', { selected: selectedProducts.size, total: matchResults.total_products })}
                </p>
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" onClick={handleSelectAll}>
                  {tp('match.select_all_matched')}
                </Button>
                <Button variant="outline" size="sm" onClick={handleSelectMatched}>
                  {tp('match.select_only_matched')}
                </Button>
                <Button variant="outline" size="sm" onClick={handleSelectNone}>
                  {tp('match.select_none')}
                </Button>
              </div>
            </div>
          </div>

          {/* 匹配统计 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Package className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-sm text-gray-600">{tp('match.stats.total_products')}</p>
                    <p className="text-2xl font-bold">{matchResults.total_products}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="text-sm text-gray-600">{tp('match.stats.matched')}</p>
                    <p className="text-2xl font-bold text-green-600">{matchResults.matched_products}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <XCircle className="w-5 h-5 text-red-500" />
                  <div>
                    <p className="text-sm text-gray-600">{tp('match.stats.not_matched')}</p>
                    <p className="text-2xl font-bold text-red-600">{matchResults.unmatched_products}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-purple-500" />
                  <div>
                    <p className="text-sm text-gray-600">{tp('match.stats.match_rate')}</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {((matchResults.matched_products / matchResults.total_products) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 匹配结果列表 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Search className="w-5 h-5" />
                <span>{tp('match.results_details')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {matchResults.match_results.map((result, index) => (
                  <div key={index} className="border rounded-lg">
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <input
                            type="checkbox"
                            checked={selectedProducts.has(index)}
                            onChange={() => toggleProductSelection(index)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            disabled={result.match_status !== 'matched'}
                          />
                          {getStatusIcon(result.match_status)}
                          <div className="flex-1">
                            <h3 className="font-medium">{result.cruise_product.product_name}</h3>
                            <div className="flex items-center space-x-3 text-sm text-gray-600">
                              {result.cruise_product.item_code && (
                                <span className="font-mono bg-gray-100 px-2 py-1 rounded">
                                  {result.cruise_product.item_code}
                                </span>
                              )}
                              <span>{tp('match.quantity')}: {result.cruise_product.quantity}</span>
                              <span>{tp('match.unit_price')}: {formatCurrency(result.cruise_product.unit_price)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <Badge className={getStatusColor(result.match_status)}>
                            {getStatusText(result.match_status)}
                          </Badge>
                          <div className="text-sm text-gray-500">
                            {(result.match_score * 100).toFixed(0)}%
                          </div>
                          <button
                            onClick={() => toggleItemExpansion(index)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            {expandedItems.has(index) ? (
                              <ChevronUp className="w-5 h-5" />
                            ) : (
                              <ChevronDown className="w-5 h-5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    {expandedItems.has(index) && (
                      <div className="border-t bg-gray-50 p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* 邮轮订单产品信息 */}
                          <div>
                            <h4 className="font-medium text-blue-600 mb-2">{tp('match.cruise_product')}</h4>
                            <div className="space-y-1 text-sm">
                              <p><strong>{tp('match.product_name')}:</strong> {result.cruise_product.product_name}</p>
                              {result.cruise_product.product_id && (
                                <p><strong>{tp('match.product_id')}:</strong> {result.cruise_product.product_id}</p>
                              )}
                              {result.cruise_product.item_code && (
                                <p><strong>{tp('match.product_code')}:</strong> {result.cruise_product.item_code}</p>
                              )}
                              <p><strong>{tp('match.quantity')}:</strong> {result.cruise_product.quantity}</p>
                              <p><strong>{tp('match.unit_price')}:</strong> {formatCurrency(result.cruise_product.unit_price)}</p>
                              <p><strong>{tp('match.total_price')}:</strong> {formatCurrency(result.cruise_product.total_price)}</p>
                            </div>
                          </div>

                          {/* 数据库匹配产品信息 */}
                          <div>
                            <h4 className="font-medium text-green-600 mb-2">{tp('match.database_product')}</h4>
                            {result.matched_product ? (
                              <div className="space-y-1 text-sm">
                                <p><strong>{tp('match.product_name_en')}:</strong> {result.matched_product.product_name_en}</p>
                                {result.matched_product.product_name_zh && (
                                  <p><strong>{tp('match.product_name_zh')}:</strong> {result.matched_product.product_name_zh}</p>
                                )}
                                {result.matched_product.product_name_jp && (
                                  <p><strong>{tp('match.product_name_jp')}:</strong> {result.matched_product.product_name_jp}</p>
                                )}
                                <p><strong>{tp('match.product_code')}:</strong> {result.matched_product.code}</p>
                                <p><strong>{tp('match.purchase_price')}:</strong> {formatCurrency(result.matched_product.purchase_price, result.matched_product.currency)}</p>
                                <p><strong>{tp('match.match_reason')}:</strong> {smartTranslateMatchReason(result.match_reason, locale as 'zh' | 'ja')}</p>
                              </div>
                            ) : (
                              <div className="text-sm text-gray-500">
                                <p>{tp('match.no_match_found')}</p>
                                <p><strong>{tp('match.reason')}:</strong> {smartTranslateMatchReason(result.match_reason, locale as 'zh' | 'ja')}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* 操作按钮 */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          {tp('match.back_button')}
        </Button>
        {matchResults && (
          <Button 
            onClick={() => onNext(Array.from(selectedProducts), matchResults)}
            disabled={selectedProducts.size === 0}
          >
            {tp('match.next_button', { count: selectedProducts.size })}
          </Button>
        )}
      </div>
    </div>
  );
}