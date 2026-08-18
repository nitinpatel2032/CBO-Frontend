/**
 * Centralized Axios Instance with Auto-Refresh Token Interceptor
 */

import axios from "axios";
import Cookies from "js-cookie";
import { BACKEND_URL } from "./baseUrl";
import { STORAGE_KEYS, API_ENDPOINTS } from "../constants";

const axiosInstance = axios.create({
  baseURL: BACKEND_URL,
  withCredentials: true,
});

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

const clearAuthAndRedirect = () => {
  Object.keys(Cookies.get()).forEach((cookie) => Cookies.remove(cookie));
  window.location.href = "/signin";
};

axiosInstance.interceptors.request.use(
  (config) => {
    const token = Cookies.get(STORAGE_KEYS.TOKEN) || Cookies.get("CBO-Token") || Cookies.get("token");
    if (token && config.headers) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    const storedWh = Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
    if (storedWh && config.headers) {
      try {
        const parsed = JSON.parse(storedWh);
        if (parsed._id) {
          config.headers["x-warehouse-id"] = parsed._id;
        }
      } catch {}
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isAuthEndpoint = originalRequest?.url?.includes("/login") ||
                           originalRequest?.url?.includes("/register") ||
                           originalRequest?.url?.includes("/refresh-token");

    const isTokenExpired =
      error.response?.status === 401 &&
      !isAuthEndpoint &&
      (error.response?.data?.tokenExpired === true ||
       error.response?.data?.message === "Access token has expired." ||
       String(error.response?.data?.message).toLowerCase().includes("expired"));

    if (!isTokenExpired || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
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
      const storedRefreshToken = Cookies.get(STORAGE_KEYS.REFRESH_TOKEN) || (typeof localStorage !== "undefined" ? localStorage.getItem("cbo_refreshToken") : "");
      const { data } = await axios.post(
        `${BACKEND_URL}${API_ENDPOINTS.AUTH.REFRESH_TOKEN}`,
        { refreshToken: storedRefreshToken || undefined },
        { withCredentials: true }
      );

      const newAccessToken: string = data.token;
      Cookies.set(STORAGE_KEYS.TOKEN, newAccessToken, { expires: 30 });

      if (data.refreshToken) {
        Cookies.set(STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken, { expires: 30 });
        try {
          localStorage.setItem("cbo_refreshToken", data.refreshToken);
        } catch {}
      }

      if (data.userId) Cookies.set(STORAGE_KEYS.USER_ID, data.userId, { expires: 30 });
      if (data.role) Cookies.set(STORAGE_KEYS.ROLE, data.role, { expires: 30 });
      if (data.permissions)
        Cookies.set(STORAGE_KEYS.PERMISSIONS, JSON.stringify(data.permissions), { expires: 30 });
      if (data.assignedWarehouse)
        Cookies.set(
          STORAGE_KEYS.ASSIGNED_WAREHOUSE,
          JSON.stringify(data.assignedWarehouse),
          { expires: 30 }
        );

      processQueue(null, newAccessToken);

      originalRequest.headers["Authorization"] = `Bearer ${newAccessToken}`;
      return axiosInstance(originalRequest);
    } catch (refreshError: any) {
      processQueue(refreshError, null);
      if (refreshError?.response?.status === 401 || refreshError?.response?.status === 403) {
        clearAuthAndRedirect();
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;
