/**
 * Supplier Management Service
 * Encapsulates API requests for supplier operations.
 */

import axiosInstance from "../helper/axiosInstance";
import { API_ENDPOINTS } from "../constants";

export const supplierService = {
  /**
   * Fetch Supplier list with optional search query
   */
  async getSuppliers(search = "") {
    const params = new URLSearchParams();
    if (search) params.append("search", search);

    const url = search
      ? `${API_ENDPOINTS.SUPPLIERS.BASE}?${params.toString()}`
      : API_ENDPOINTS.SUPPLIERS.BASE;

    const response = await axiosInstance.get(url);
    return response.data;
  },

  /**
   * Fetch single Supplier record by ID
   */
  async getSupplierById(id: string) {
    const response = await axiosInstance.get(API_ENDPOINTS.SUPPLIERS.BY_ID(id));
    return response.data.data || response.data;
  },

  /**
   * Create new Supplier
   */
  async createSupplier(payload: any) {
    const response = await axiosInstance.post(
      API_ENDPOINTS.SUPPLIERS.BASE,
      payload
    );
    return response.data;
  },

  /**
   * Update Supplier by ID
   */
  async updateSupplier(id: string, payload: any) {
    const response = await axiosInstance.put(
      API_ENDPOINTS.SUPPLIERS.BY_ID(id),
      payload
    );
    return response.data;
  },

  /**
   * Delete Supplier by ID
   */
  async deleteSupplier(id: string) {
    const response = await axiosInstance.delete(
      API_ENDPOINTS.SUPPLIERS.BY_ID(id)
    );
    return response.data;
  },
};

export default supplierService;
