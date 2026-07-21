// Session Caching Layer for Suppliers, Warehouses, and Customers
// Persists fetched details in memory during the user's active session to eliminate duplicate API requests.

const supplierCache = new Map<string, any>();
const warehouseCache = new Map<string, any>();
const customerCache = new Map<string, any>();

export const getCachedSupplier = (id: string) => supplierCache.get(id);
export const setCachedSupplier = (id: string, data: any) => {
  if (id && data) supplierCache.set(id, data);
};

export const getCachedWarehouse = (id: string) => warehouseCache.get(id);
export const setCachedWarehouse = (id: string, data: any) => {
  if (id && data) warehouseCache.set(id, data);
};

export const getCachedCustomer = (id: string) => customerCache.get(id);
export const setCachedCustomer = (id: string, data: any) => {
  if (id && data) customerCache.set(id, data);
};

export const clearSessionCache = () => {
  supplierCache.clear();
  warehouseCache.clear();
  customerCache.clear();
};
