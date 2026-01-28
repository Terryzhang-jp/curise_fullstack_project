/**
 * Order Repository API Client
 * 订单仓库API客户端 - 双重解析验证系统
 *
 * @author Claude Code AI Assistant
 * @date 2025-11-05
 */

import axiosInstance from './axios';

// ==================== 类型定义 ====================

export interface OrderUploadRequest {
  file: File;
  country_id: number;
  port_id: number;
}

export interface OrderUploadResponse {
  order_id: number;
  status: string;
  message: string;
  processing_status: string;
}

export interface GeminiParseResponse {
  order_id: number;
  status: string;
  total_products: number;
  processing_time: number;
  avg_confidence: number | null;
}

export interface OCRValidationResponse {
  order_id: number;
  status: string;
  total_texts: number;
  processing_time: number;
  avg_confidence: number | null;
}

export interface CrossValidationResponse {
  order_id: number;
  has_issues: boolean;
  issues_count: number;
  validation_summary: any;
}

export interface OrderListQuery {
  page?: number;
  page_size?: number;
  status?: string;
  search?: string;
  has_issues?: boolean;
}

export interface OrderListItem {
  id: number;
  order_number: string;
  processing_status: string | null;
  has_validation_issues: boolean;
  validation_issues_count: number;
  created_at: string;
  gemini_completed_at: string | null;
  ocr_completed_at: string | null;
  validation_completed_at: string | null;
  reviewed_at: string | null;
  gemini_processing_time: number | null;
  ocr_processing_time: number | null;
  // 订单级别信息
  ship_name: string | null;
  ship_code: string | null;
  destination: string | null;
  port_code: string | null;
  loading_date: string | null;
  supplier_name: string | null;
  total_items: number | null;
}

export interface OrderListResponse {
  total: number;
  page: number;
  page_size: number;
  items: OrderListItem[];
}

export interface OrderItemDetail {
  id: number;
  line_number: number;
  // 原始字段
  product_code: string | null;
  product_name: string;
  quantity: number;
  unit: string | null;
  unit_price: number | null;
  // Gemini字段
  gemini_product_code: string | null;
  gemini_product_name: string | null;
  gemini_quantity: number | null;
  gemini_unit: string | null;
  gemini_unit_price: number | null;
  gemini_confidence: number | null;
  // OCR字段
  ocr_product_code: string | null;
  ocr_product_name: string | null;
  ocr_quantity: number | null;
  ocr_unit: string | null;
  ocr_unit_price: number | null;
  ocr_confidence: number | null;
  // Validation标记
  has_code_mismatch: boolean;
  has_name_mismatch: boolean;
  has_quantity_mismatch: boolean;
  has_price_mismatch: boolean;
  validation_details: any;
  // 确认值
  confirmed_product_code: string | null;
  confirmed_product_name: string | null;
  confirmed_quantity: number | null;
  confirmed_unit_price: number | null;
  is_manually_corrected: boolean;
  correction_note: string | null;
}

export interface OrderDetailResponse {
  id: number;
  order_number: string;
  processing_status: string | null;
  status: string;
  country_id: number | null;
  port_id: number | null;
  // 时间线
  created_at: string;
  gemini_started_at: string | null;
  gemini_completed_at: string | null;
  ocr_started_at: string | null;
  ocr_completed_at: string | null;
  validation_completed_at: string | null;
  reviewed_at: string | null;
  // 性能指标
  gemini_processing_time: number | null;
  ocr_processing_time: number | null;
  gemini_avg_confidence: number | null;
  ocr_avg_confidence: number | null;
  // 验证结果
  has_validation_issues: boolean;
  validation_issues_count: number;
  validation_summary: any;
  // 原始数据
  gemini_raw_result: any;
  ocr_raw_result: any;
  // 错误信息
  gemini_error_message: string | null;
  ocr_error_message: string | null;
  // 明细
  items: OrderItemDetail[];
}

export interface ItemCorrectionRequest {
  item_id: number;
  confirmed_product_code?: string;
  confirmed_product_name?: string;
  confirmed_quantity?: number;
  confirmed_unit_price?: number;
  correction_note?: string;
}

export interface OrderReviewRequest {
  items: ItemCorrectionRequest[];
}

export interface OrderReviewResponse {
  order_id: number;
  status: string;
  corrected_items: number;
  message: string;
}

export interface QuickConfirmResponse {
  order_id: number;
  status: string;
  message: string;
}

export interface CancelVerificationResponse {
  order_id: number;
  status: string;
  message: string;
}

export interface OrderHeaderUpdateRequest {
  ship_name?: string;
  destination_port?: string;
  loading_date?: string;
  port_code?: string;
  vendor_name?: string;
  vendor_currency?: string;
  phone?: string;
  fax?: string;
  po_number?: string;
  order_date?: string;
  delivery_location?: string;
  delivery_date?: string;
}

export interface OrderHeaderUpdateResponse {
  order_id: number;
  status: string;
  message: string;
  updated_fields: string[];
}

export interface OrderRepositoryStats {
  total_orders: number;
  pending_orders: number;
  completed_orders: number;
  orders_with_issues: number;
  avg_gemini_time: number | null;
  avg_ocr_time: number | null;
  avg_gemini_confidence: number | null;
  avg_ocr_confidence: number | null;
}

// 产品匹配相关类型
export interface ProductMatchResult {
  item_id: number;
  line_number: number;
  product_code: string | null;
  product_name: string | null;
  order_price: number | null;
  is_matched: boolean;
  match_failure_reason: 'no_product_code' | 'code_not_found' | 'country_mismatch' | 'port_mismatch' | 'date_out_of_range' | 'unknown' | null;
  db_product_id: number | null;
  db_product_name: string | null;
  db_price: number | null;
  // 供应商信息
  supplier_id: number | null;
  supplier_name: string | null;
  // 价格对比
  price_diff: number | null;
  price_diff_percent: number | null;
  price_status: 'higher' | 'lower' | 'equal' | 'unknown';
}

export interface OrderMatchResponse {
  order_id: number;
  country_id: number | null;
  port_id: number | null;
  loading_date: string | null;
  total_items: number;
  matched_count: number;
  unmatched_count: number;
  price_higher_count: number;
  price_lower_count: number;
  price_equal_count: number;
  results: ProductMatchResult[];
}

// ==================== API函数 ====================

/**
 * 上传订单文件
 *
 * 注意：此操作包含Gemini AI解析，通常需要20-40秒
 * 因此设置了较长的超时时间（3分钟）以确保处理完成
 */
export async function uploadOrder(data: OrderUploadRequest): Promise<OrderUploadResponse> {
  const formData = new FormData();
  formData.append('file', data.file);
  formData.append('country_id', data.country_id.toString());
  formData.append('port_id', data.port_id.toString());

  const response = await axiosInstance.post('/order-repository/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 180000, // 3分钟超时，适配Gemini AI解析时间（通常20-40秒）
  });
  return response.data;
}

/**
 * 手动触发Gemini解析
 *
 * 注意：Gemini AI解析通常需要20-40秒
 */
export async function parseOrderWithGemini(orderId: number): Promise<GeminiParseResponse> {
  const response = await axiosInstance.post(`/order-repository/parse-gemini/${orderId}`, null, {
    timeout: 120000, // 2分钟超时，适配Gemini AI解析
  });
  return response.data;
}

/**
 * 手动触发OCR验证
 *
 * 注意：PaddleOCR验证通常需要3-5分钟
 */
export async function validateOrderWithOCR(orderId: number): Promise<OCRValidationResponse> {
  const response = await axiosInstance.post(`/order-repository/validate-ocr/${orderId}`, null, {
    timeout: 360000, // 6分钟超时，适配PaddleOCR验证（通常3-5分钟）
  });
  return response.data;
}

/**
 * 交叉验证
 */
export async function crossValidateOrder(orderId: number): Promise<CrossValidationResponse> {
  const response = await axiosInstance.post(`/order-repository/cross-validate/${orderId}`);
  return response.data;
}

/**
 * 获取订单列表
 */
export async function getOrders(params: OrderListQuery = {}): Promise<OrderListResponse> {
  const response = await axiosInstance.get('/order-repository/orders', { params });
  return response.data;
}

/**
 * 获取订单详情
 */
export async function getOrderDetail(orderId: number): Promise<OrderDetailResponse> {
  const response = await axiosInstance.get(`/order-repository/orders/${orderId}`);
  return response.data;
}

/**
 * 更新订单头部信息
 */
export async function updateOrderHeader(
  orderId: number,
  data: OrderHeaderUpdateRequest
): Promise<OrderHeaderUpdateResponse> {
  const response = await axiosInstance.patch(`/order-repository/orders/${orderId}/header`, data);
  return response.data;
}

/**
 * 审核订单
 */
export async function reviewOrder(
  orderId: number,
  data: OrderReviewRequest
): Promise<OrderReviewResponse> {
  const response = await axiosInstance.patch(`/order-repository/orders/${orderId}/review`, data);
  return response.data;
}

/**
 * 快速确认订单（用于无差异订单的一键确认）
 */
export async function quickConfirmOrder(orderId: number): Promise<QuickConfirmResponse> {
  const response = await axiosInstance.post(`/order-repository/orders/${orderId}/quick-confirm`);
  return response.data;
}

/**
 * 取消人工核验
 */
export async function cancelVerification(orderId: number): Promise<CancelVerificationResponse> {
  const response = await axiosInstance.post(`/order-repository/orders/${orderId}/cancel-verification`);
  return response.data;
}

/**
 * 获取统计信息
 */
export async function getRepositoryStats(): Promise<OrderRepositoryStats> {
  const response = await axiosInstance.get('/order-repository/stats');
  return response.data;
}

/**
 * 删除订单
 */
export async function deleteOrder(orderId: number): Promise<void> {
  await axiosInstance.delete(`/order-repository/orders/${orderId}`);
}

/**
 * 匹配订单产品
 * @param orderId 订单ID
 * @param refresh 是否强制刷新（忽略缓存重新匹配）
 */
export async function matchOrderProducts(orderId: number, refresh: boolean = false): Promise<OrderMatchResponse> {
  const response = await axiosInstance.get(`/order-repository/orders/${orderId}/match-products`, {
    params: { refresh }
  });
  return response.data;
}

/**
 * 转换为邮轮订单格式
 *
 * 将订单仓库中已核验的订单转换为cruise-orders流程可用的格式
 */
export interface ConvertToCruiseOrderResponse {
  upload_id: number;
  file_name: string;
  total_orders: number;
  total_products: number;
  orders: any[];  // CruiseOrderHeader[]
  status: string;
  created_at: string;
}

export async function convertToCruiseOrder(orderId: number): Promise<ConvertToCruiseOrderResponse> {
  const response = await axiosInstance.post(`/order-repository/orders/${orderId}/convert-to-cruise-order`);
  return response.data;
}

// ==================== 导出 ====================

const orderRepositoryApi = {
  uploadOrder,
  parseOrderWithGemini,
  validateOrderWithOCR,
  crossValidateOrder,
  getOrders,
  getOrderDetail,
  updateOrderHeader,
  reviewOrder,
  quickConfirmOrder,
  cancelVerification,
  getRepositoryStats,
  deleteOrder,
  matchOrderProducts,
  convertToCruiseOrder,
};

export default orderRepositoryApi;
