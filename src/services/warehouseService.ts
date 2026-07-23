/**
 * Warehouse Management Service
 * Encapsulates multi-warehouse fetching, creation, and selection.
 */

import axiosInstance from "../helper/axiosInstance";

export const warehouseService = {
  /**
   * Fetch all active warehouses
   */
  async getWarehouses() {
    const response = await axiosInstance.get("/warehouses");
    return response.data.data || response.data || [];
  },
};

export default warehouseService;
