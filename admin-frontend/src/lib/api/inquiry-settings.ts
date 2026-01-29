/**
 * 询价单国家设置 API 客户端
 * 用于管理每个国家的询价单生成配置
 */

import axiosInstance from "./axios";
import { API_ENDPOINTS } from "./endpoints";

const BASE_URL = API_ENDPOINTS.INQUIRY_SETTINGS;

// 询价单设置类型定义
export interface InquiryCountrySettings {
  id: number;
  country_id: number;
  currency: string;
  tax_rate: number;
  sheet_name_prefix: string;
  filename_prefix: string;
  show_japanese_name: boolean;
  language: string;
  default_delivery_address?: string;
  default_contact_person?: string;
  created_at: string;
  updated_at: string;
}

export interface InquiryCountrySettingsWithCountry extends InquiryCountrySettings {
  country_name?: string;
  country_code?: string;
}

export interface InquiryCountrySettingsUpdate {
  currency?: string;
  tax_rate?: number;
  sheet_name_prefix?: string;
  filename_prefix?: string;
  show_japanese_name?: boolean;
  language?: string;
  default_delivery_address?: string;
  default_contact_person?: string;
}

export interface InquirySettingsPreset {
  name: string;
  currency: string;
  tax_rate: number;
  sheet_name_prefix: string;
  filename_prefix: string;
  show_japanese_name: boolean;
  language: string;
}

// API 函数

/**
 * 获取所有询价单设置列表
 */
export const getInquirySettings = async (): Promise<InquiryCountrySettings[]> => {
  const response = await axiosInstance.get(`${BASE_URL}/`);
  return response.data;
};

/**
 * 获取所有询价单设置（包含国家信息）
 */
export const getInquirySettingsWithCountry = async (): Promise<InquiryCountrySettingsWithCountry[]> => {
  const response = await axiosInstance.get(`${BASE_URL}/with-country`);
  return response.data;
};

/**
 * 根据国家ID获取询价单设置
 * 如果不存在，会自动创建默认设置
 */
export const getInquirySettingsByCountry = async (countryId: number): Promise<InquiryCountrySettings> => {
  const response = await axiosInstance.get(`${BASE_URL}/country/${countryId}`);
  return response.data;
};

/**
 * 更新国家的询价单设置
 */
export const updateInquirySettings = async (
  countryId: number,
  data: InquiryCountrySettingsUpdate
): Promise<InquiryCountrySettings> => {
  const response = await axiosInstance.put(`${BASE_URL}/country/${countryId}`, data);
  return response.data;
};

/**
 * 为国家应用日本预设
 */
export const applyJapanPreset = async (countryId: number): Promise<InquiryCountrySettings> => {
  const response = await axiosInstance.post(`${BASE_URL}/country/${countryId}/apply-japan-preset`);
  return response.data;
};

/**
 * 为国家应用默认(英文)预设
 */
export const applyDefaultPreset = async (countryId: number): Promise<InquiryCountrySettings> => {
  const response = await axiosInstance.post(`${BASE_URL}/country/${countryId}/apply-default-preset`);
  return response.data;
};

/**
 * 获取可用的预设模板列表
 */
export const getAvailablePresets = async (): Promise<{ presets: InquirySettingsPreset[] }> => {
  const response = await axiosInstance.get(`${BASE_URL}/presets`);
  return response.data;
};

/**
 * 删除国家的询价单设置
 */
export const deleteInquirySettings = async (countryId: number): Promise<{ message: string }> => {
  const response = await axiosInstance.delete(`${BASE_URL}/country/${countryId}`);
  return response.data;
};

// 辅助函数

/**
 * 根据国家ID判断是否使用日本模板
 * @param countryId 国家ID
 * @returns 是否为日本订单
 */
export const isJapanOrder = (countryId?: number): boolean => {
  return countryId === 9;  // Japan country_id = 9
};

/**
 * 获取默认货币
 * @param countryId 国家ID
 * @returns 货币代码
 */
export const getDefaultCurrency = (countryId?: number): string => {
  return isJapanOrder(countryId) ? 'JPY' : 'USD';
};

/**
 * 获取默认税率
 * @param countryId 国家ID
 * @returns 税率 (0-1)
 */
export const getDefaultTaxRate = (countryId?: number): number => {
  return isJapanOrder(countryId) ? 0.08 : 0;
};


// ==================== 订单级别询价单设置 API ====================

// 订单询价单设置类型定义
export interface InquiryOrderSettings {
  id: number;
  order_id: number;
  currency: string;
  tax_rate: number;
  sheet_name_prefix: string;
  filename_prefix: string;
  show_japanese_name: boolean;
  language: string;
  default_delivery_address?: string;
  default_contact_person?: string;
  supplier_company?: string;
  supplier_address?: string;
  supplier_phone?: string;
  supplier_fax?: string;
  created_at: string;
  updated_at: string;
}

export interface InquiryOrderSettingsWithOrder extends InquiryOrderSettings {
  order_number?: string;
  ship_name?: string;
}

export interface InquiryOrderSettingsUpdate {
  currency?: string;
  tax_rate?: number;
  sheet_name_prefix?: string;
  filename_prefix?: string;
  show_japanese_name?: boolean;
  language?: string;
  default_delivery_address?: string;
  default_contact_person?: string;
  supplier_company?: string;
  supplier_address?: string;
  supplier_phone?: string;
  supplier_fax?: string;
}

/**
 * 根据订单ID获取询价单设置
 * 如果不存在，会自动创建默认设置
 */
export const getOrderInquirySettings = async (orderId: number): Promise<InquiryOrderSettings> => {
  const response = await axiosInstance.get(`${BASE_URL}/order/${orderId}`);
  return response.data;
};

/**
 * 更新订单的询价单设置
 */
export const updateOrderInquirySettings = async (
  orderId: number,
  data: InquiryOrderSettingsUpdate
): Promise<InquiryOrderSettings> => {
  const response = await axiosInstance.put(`${BASE_URL}/order/${orderId}`, data);
  return response.data;
};

/**
 * 为订单应用日本预设
 */
export const applyJapanPresetToOrder = async (orderId: number): Promise<InquiryOrderSettings> => {
  const response = await axiosInstance.post(`${BASE_URL}/order/${orderId}/apply-japan-preset`);
  return response.data;
};

/**
 * 为订单应用默认(英文)预设
 */
export const applyDefaultPresetToOrder = async (orderId: number): Promise<InquiryOrderSettings> => {
  const response = await axiosInstance.post(`${BASE_URL}/order/${orderId}/apply-default-preset`);
  return response.data;
};

/**
 * 删除订单的询价单设置
 */
export const deleteOrderInquirySettings = async (orderId: number): Promise<{ message: string }> => {
  const response = await axiosInstance.delete(`${BASE_URL}/order/${orderId}`);
  return response.data;
};
