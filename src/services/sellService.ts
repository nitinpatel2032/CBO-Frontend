/**
 * Sales Invoice & Products Service
 * Encapsulates Sales API requests and search capabilities.
 */

import axiosInstance from "../helper/axiosInstance";
import { API_ENDPOINTS } from "../constants";

export const sellService = {
  /**
   * Fetch Sales History with pagination & search
   */
  async getSales(page = 1, limit = 10, search = "") {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (search) params.append("search", search);

    const response = await axiosInstance.get(
      `${API_ENDPOINTS.SELLS.BASE}?${params.toString()}`
    );
    return response.data;
  },

  /**
   * Fetch single Sale record by ID
   */
  async getSaleById(id: string) {
    const response = await axiosInstance.get(API_ENDPOINTS.SELLS.BY_ID(id));
    return response.data.data || response.data;
  },

  /**
   * Create new Sales invoice
   */
  async createSale(payload: any) {
    const response = await axiosInstance.post(API_ENDPOINTS.SELLS.BASE, payload);
    return response.data;
  },

  /**
   * Update existing Sales invoice
   */
  async updateSale(id: string, payload: any) {
    const response = await axiosInstance.put(API_ENDPOINTS.SELLS.BY_ID(id), payload);
    return response.data;
  },

  /**
   * Delete Sales invoice
   */
  async deleteSale(id: string) {
    const response = await axiosInstance.delete(API_ENDPOINTS.SELLS.BY_ID(id));
    return response.data;
  },

  /**
   * Search Products by query and warehouse ID
   */
  async searchProducts(warehouseId: string, query = "") {
    const params = new URLSearchParams({
      warehouseId,
      query,
    });
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.SELLS.SEARCH_PRODUCTS}?${params.toString()}`
    );
    return response.data.data || [];
  },
};

export default sellService;
