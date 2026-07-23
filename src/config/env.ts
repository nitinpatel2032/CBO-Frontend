/**
 * Environment Variables Configuration & Validation
 * Centralizes and validates all Vite environment variables.
 */

interface EnvConfig {
  BACKEND_URL: string;
  IS_DEV: boolean;
  IS_PROD: boolean;
  MODE: string;
}

function getValidatedEnv(): EnvConfig {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  if (!backendUrl && import.meta.env.MODE !== "test") {
    console.warn(
      "[EnvConfig Warning]: VITE_BACKEND_URL is not defined in environment variables. Falling back to default http://localhost:8000/api/v1"
    );
  }

  return {
    BACKEND_URL: backendUrl || "http://localhost:8000/api/v1",
    IS_DEV: import.meta.env.DEV,
    IS_PROD: import.meta.env.PROD,
    MODE: import.meta.env.MODE || "development",
  };
}

export const env = getValidatedEnv();
export default env;
