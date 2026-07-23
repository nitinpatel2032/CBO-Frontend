/**
 * Customer Management Service
 * Encapsulates API requests for customer operations.
 */

import axiosInstance from "../helper/axiosInstance";
import { API_ENDPOINTS } from "../constants";

export const customerService = {
  /**
   * Fetch Customer list with optional search query
   */
  async getCustomers(search = "") {
    const params = new URLSearchParams();
    if (search) params.append("search", search);

    const url = search
      ? `${API_ENDPOINTS.CUSTOMERS.BASE}?${params.toString()}`
      : API_ENDPOINTS.CUSTOMERS.BASE;

    const response = await axiosInstance.get(url);
    return response.data;
  },

  /**
   * Fetch single Customer record by ID
   */
  async getCustomerById(id: string) {
    const response = await axiosInstance.get(API_ENDPOINTS.CUSTOMERS.BY_ID(id));
    return response.data.data || response.data;
  },

  /**
   * Create new Customer
   */
  async createCustomer(payload: any) {
    const response = await axiosInstance.post(
      API_ENDPOINTS.CUSTOMERS.BASE,
      payload
    );
    return response.data;
  },

  /**
   * Update Customer by ID
   */
  async updateCustomer(id: string, payload: any) {
    const response = await axiosInstance.put(
      API_ENDPOINTS.CUSTOMERS.BY_ID(id),
      payload
    );
    return response.data;
  },

  /**
   * Delete Customer by ID
   */
  async deleteCustomer(id: string) {
    const response = await axiosInstance.delete(
      API_ENDPOINTS.CUSTOMERS.BY_ID(id)
    );
    return response.data;
  },
};

export default customerService;
