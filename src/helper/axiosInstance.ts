/**
 * Centralized Axios Instance with Auto-Refresh Token Interceptor
 *
 * - Automatically attaches Authorization: Bearer <access_token> to every request
 * - On 401 tokenExpired: silently calls /users/refresh-token (uses HttpOnly refresh cookie)
 * - On success: updates CBO-Token cookie, retries the original request
 * - On failure: clears all cookies, redirects to /signin
 * - Queues concurrent requests during a refresh to avoid multiple simultaneous refresh calls
 */

import axios from "axios";
import Cookies from "js-cookie";
import { BACKEND_URL } from "./BaseUrl";
import { STORAGE_KEYS, API_ENDPOINTS } from "../constants";

// ─── Create instance ──────────────────────────────────────────────────────────
const axiosInstance = axios.create({
  baseURL: BACKEND_URL,
  withCredentials: true, // sends the HttpOnly refresh token cookie automatically
});

// ─── Refresh state ────────────────────────────────────────────────────────────
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: string) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token as string);
    }
  });
  failedQueue = [];
};

// ─── Clear all auth cookies and redirect to login ────────────────────────────
const clearAuthAndRedirect = () => {
  Object.keys(Cookies.get()).forEach((cookie) => Cookies.remove(cookie));
  window.location.href = "/signin";
};

// ─── Request Interceptor — inject access token ───────────────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    const token = Cookies.get(STORAGE_KEYS.TOKEN);
    if (token && config.headers) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor — handle token expiry ──────────────────────────────
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only handle 401 with tokenExpired flag
    const isTokenExpired =
      error.response?.status === 401 &&
      error.response?.data?.tokenExpired === true;

    if (!isTokenExpired || originalRequest._retry) {
      // Not a token expiry error — pass through
      return Promise.reject(error);
    }

    // Mark this request so we don't retry it again
    originalRequest._retry = true;

    if (isRefreshing) {
      // Queue this request until the refresh completes
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((newToken) => {
          originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
          return axiosInstance(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    isRefreshing = true;

    try {
      // Call refresh endpoint — refresh cookie is sent automatically (withCredentials)
      const { data } = await axios.post(
        `${BACKEND_URL}${API_ENDPOINTS.AUTH.REFRESH_TOKEN}`,
        {},
        { withCredentials: true }
      );

      const newAccessToken: string = data.token;

      // Update stored access token cookie
      Cookies.set(STORAGE_KEYS.TOKEN, newAccessToken, { expires: 1 });

      // Update other cookies if returned
      if (data.userId) Cookies.set(STORAGE_KEYS.USER_ID, data.userId);
      if (data.role) Cookies.set(STORAGE_KEYS.ROLE, data.role);
      if (data.permissions)
        Cookies.set(STORAGE_KEYS.PERMISSIONS, JSON.stringify(data.permissions));
      if (data.assignedWarehouse)
        Cookies.set(
          STORAGE_KEYS.ASSIGNED_WAREHOUSE,
          JSON.stringify(data.assignedWarehouse)
        );

      // Retry all queued requests with new token
      processQueue(null, newAccessToken);

      // Retry the original request
      originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      clearAuthAndRedirect();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;
