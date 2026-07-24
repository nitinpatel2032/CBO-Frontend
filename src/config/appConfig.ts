/**
 * Application Central Configuration
 * Centralizes UI constants, pagination defaults, theme tokens, and brand metadata.
 */

import env from "./env";

export const APP_CONFIG = {
  TITLE: env.APP_TITLE,
  COMPANY_NAME: "MANMED HEALTHCARE PVT LTD",
  TAGLINE: "Pharmaceutical Distribution & Inventory System",
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
  },
  THEME: {
    SIDEBAR_COLOR: "#465fff", // Navy Blue
    BRAND_COLOR: "#10b981",   // Emerald Green
  },
  DATE_FORMAT: "DD-MM-YYYY",
} as const;

export default APP_CONFIG;
