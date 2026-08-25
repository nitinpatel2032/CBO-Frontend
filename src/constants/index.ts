/**
 * Centralized Application Constants
 * Standardized constants for routes, storage/cookie keys, API endpoints, and configuration.
 */

export const STORAGE_KEYS = {
  TOKEN: "cbo_token",
  REFRESH_TOKEN: "cbo_refreshToken",
  USER_ID: "cbo_userId",
  ROLE: "cbo_role",
  PERMISSIONS: "cbo_permissions",
  ASSIGNED_WAREHOUSE: "cbo_assignedWarehouse",
} as const;

export const APP_ROUTES = {
  HOME: "/",
  SIGNIN: "/signin",
  DASHBOARD: "/dashboard",
  SALES_INVOICE: "/sales-invoice",
  SALES_HISTORY: "/sales-history",
  PURCHASE_INVOICE: "/purchase-invoice",
  PURCHASE_HISTORY: "/purchase-history",
  PURCHASE_ENTRY: "/purchase-entry",
  PRODUCT_LIST: "/products",
  BATCH_LIST: "/batches",
  SUPPLIER_LIST: "/suppliers",
  CUSTOMER_LIST: "/customers",
  LEDGER_LIST: "/ledgers",
  LEDGER_DETAIL: "/ledgers/:id",
  ROLE_LIST: "/roles",
  USER_LIST: "/users",
  PROFILE: "/profile",
  REPORTS: "/reports",
} as const;

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/users/login",
    REGISTER: "/users/register",
    REFRESH_TOKEN: "/users/refresh-token",
    LOGOUT: "/users/logout",
    LOGOUT_ALL: "/users/logout-all",
    SESSIONS: "/users/sessions",
    SESSION_BY_ID: (sessionId: string) => `/users/sessions/${sessionId}`,
    USER_BY_ID: (id: string) => `/users/${id}`,
  },
  SELLS: {
    BASE: "/sells",
    BY_ID: (id: string) => `/sells/${id}`,
    SEARCH_PRODUCTS: "/sells/search-products",
  },
  PURCHASES: {
    BASE: "/purchases",
    BY_ID: (id: string) => `/purchases/${id}`,
  },
  SUPPLIERS: {
    BASE: "/suppliers",
    BY_ID: (id: string) => `/suppliers/${id}`,
  },
  CUSTOMERS: {
    BASE: "/customers",
    BY_ID: (id: string) => `/customers/${id}`,
  },
  PRODUCTS: {
    BASE: "/products",
    BY_ID: (id: string) => `/products/${id}`,
  },
  BATCHES: {
    BASE: "/batches",
    BY_ID: (id: string) => `/batches/${id}`,
  },
  ROLES: {
    BASE: "/roles",
    BY_ID: (id: string) => `/roles/${id}`,
    PERMISSIONS: "/roles/permissions",
  },
  LEDGER: {
    BASE: "/ledger",
    ENTRY: "/ledger/entry",
    BY_ID: (id: string) => `/ledger/${id}`,
  },
  DASHBOARD: {
    STATS: "/dashboard/stats",
    SALES_CHART: "/dashboard/sales-chart",
    TOP_SELLING: "/dashboard/top-selling",
  },
  REPORTS: {
    STOCK: "/reports/stock",
    GST: "/reports/gst",
  },
} as const;

export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
} as const;

export const DATE_FORMATS = {
  DISPLAY_DATE: "DD-MM-YYYY",
  DISPLAY_MONTH_YEAR: "MM/YYYY",
  INPUT_DATE: "YYYY-MM-DD",
} as const;

export const STATUS_COLORS = {
  ACTIVE: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  INACTIVE: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  CONFIRMED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
  PENDING: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  CANCELLED: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400",
} as const;

export * from "./banks";
