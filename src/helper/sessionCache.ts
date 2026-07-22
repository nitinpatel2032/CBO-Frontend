// Session Caching Layer for Suppliers, Warehouses, Customers, Products, and Master Lists
// Persists fetched details and dropdown list data in memory during the active session to eliminate duplicate API calls.

const supplierCache = new Map<string, any>();
const warehouseCache = new Map<string, any>();
const customerCache = new Map<string, any>();
const listCache = new Map<string, { data: any; timestamp: number }>();

const LIST_CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache TTL for master lists

export const getCachedList = (key: string) => {
  const cached = listCache.get(key);
  if (!cached) return null;
  if (Date.now() - cached.timestamp > LIST_CACHE_TTL) {
    listCache.delete(key);
    return null;
  }
  return cached.data;
};

export const setCachedList = (key: string, data: any) => {
  if (key && data) {
    listCache.set(key, { data, timestamp: Date.now() });
  }
};

export const invalidateListCache = (keyPrefix?: string) => {
  if (!keyPrefix) {
    listCache.clear();
    return;
  }
  for (const key of listCache.keys()) {
    if (key.startsWith(keyPrefix)) {
      listCache.delete(key);
    }
  }
};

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
  listCache.clear();
};
