/**
 * Base URL Configuration
 * Centralized API endpoint URL configuration.
 */

import { env } from "../config/env";

export const BACKEND_URL = env.BACKEND_URL;
export const FRONTEND_URL = typeof window !== "undefined" ? window.location.origin : "";

export default { BACKEND_URL, FRONTEND_URL };
