/**
 * Purchase Invoice & Entries Service
 * Encapsulates Purchase API requests.
 */

import axiosInstance from "../helper/axiosInstance";
import { API_ENDPOINTS } from "../constants";

export const purchaseService = {
  /**
   * Fetch Purchase Records with optional filters (page, limit, status, entryMode)
   */
  async getPurchases(params?: {
    page?: number;
    limit?: number;
    status?: string;
    entryMode?: boolean;
    search?: string;
  }) {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));
    if (params?.status) query.append("status", params.status);
    if (params?.entryMode !== undefined) query.append("entryMode", String(params.entryMode));
    if (params?.search) query.append("search", params.search);

    const response = await axiosInstance.get(
      `${API_ENDPOINTS.PURCHASES.BASE}?${query.toString()}`
    );
    return response.data;
  },

  /**
   * Fetch single Purchase record by ID
   */
  async getPurchaseById(id: string, entryId?: string | null) {
    const url = `${API_ENDPOINTS.PURCHASES.BY_ID(id)}${
      entryId ? `?entryId=${entryId}` : ""
    }`;
    const response = await axiosInstance.get(url);
    return response.data.data || response.data;
  },

  /**
   * Create Purchase Order/Invoice
   */
  async createPurchase(payload: any) {
    const response = await axiosInstance.post(API_ENDPOINTS.PURCHASES.BASE, payload);
    return response.data;
  },

  /**
   * Update Purchase Order/Invoice
   */
  async updatePurchase(id: string, payload: any) {
    const response = await axiosInstance.put(
      API_ENDPOINTS.PURCHASES.BY_ID(id),
      payload
    );
    return response.data;
  },

  /**
   * Delete Purchase record
   */
  async deletePurchase(id: string) {
    const response = await axiosInstance.delete(
      API_ENDPOINTS.PURCHASES.BY_ID(id)
    );
    return response.data;
  },
};

export default purchaseService;
