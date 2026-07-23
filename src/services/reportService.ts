/**
 * Report Management Service
 * Fetches Sales, Purchase, Inventory, and Profit-Loss reports from backend.
 */

import axiosInstance from "../helper/axiosInstance";

export const reportService = {
  /**
   * Fetch Sales Report
   */
  async getSalesReport(params?: { startDate?: string; endDate?: string; warehouseId?: string }) {
    const response = await axiosInstance.get("/reports/sales", { params });
    return response.data.data;
  },

  /**
   * Fetch Purchase Report
   */
  async getPurchaseReport(params?: { startDate?: string; endDate?: string; warehouseId?: string }) {
    const response = await axiosInstance.get("/reports/purchases", { params });
    return response.data.data;
  },

  /**
   * Fetch Inventory Stock Report
   */
  async getInventoryReport(params?: { category?: string; warehouseId?: string; startDate?: string; endDate?: string }) {
    const response = await axiosInstance.get("/reports/inventory", { params });
    return response.data.data;
  },

  /**
   * Fetch Profit & Loss Report
   */
  async getProfitLossReport(params?: { startDate?: string; endDate?: string; warehouseId?: string }) {
    const response = await axiosInstance.get("/reports/profit-loss", { params });
    return response.data.data;
  },
};

export default reportService;
