/**
 * Environment Variables Configuration & Validation
 * Centralizes and validates all Vite environment variables.
 */

interface EnvConfig {
  BACKEND_URL: string;
  APP_TITLE: string;
  API_TIMEOUT: number;
  IS_DEV: boolean;
  IS_PROD: boolean;
  MODE: string;
}

function getValidatedEnv(): EnvConfig {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const appTitle = import.meta.env.VITE_APP_TITLE;
  const apiTimeout = import.meta.env.VITE_API_TIMEOUT;

  if (!backendUrl && import.meta.env.MODE !== "test") {
    console.warn(
      "[EnvConfig Warning]: VITE_BACKEND_URL is missing. Falling back to default http://localhost:8000/api/v1"
    );
  }

  return {
    BACKEND_URL: backendUrl || "http://localhost:8000/api/v1",
    APP_TITLE: appTitle || "CBO - MANMED",
    API_TIMEOUT: Number(apiTimeout) || 30000,
    IS_DEV: import.meta.env.DEV,
    IS_PROD: import.meta.env.PROD,
    MODE: import.meta.env.MODE || "development",
  };
}

export const env = getValidatedEnv();
export default env;
