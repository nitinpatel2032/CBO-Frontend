/**
 * Authentication Service
 * Encapsulates authentication network requests and cookie management.
 */

import axiosInstance from "../helper/axiosInstance";
import Cookies from "js-cookie";
import { API_ENDPOINTS, STORAGE_KEYS } from "../constants";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: string;
  role: string;
  permissions?: string[];
  assignedWarehouse?: any;
  message?: string;
}

export const authService = {
  /**
   * Log in user and set session cookies
   */
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await axiosInstance.post<LoginResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      payload
    );

    const { token, userId, role, permissions, assignedWarehouse } = response.data;

    // Set cookies with 30-day client-side max age (matching 30-day refresh token)
    Cookies.set(STORAGE_KEYS.TOKEN, token, { expires: 30 });
    Cookies.set(STORAGE_KEYS.USER_ID, userId, { expires: 30 });
    Cookies.set(STORAGE_KEYS.ROLE, role, { expires: 30 });

    if (permissions) {
      Cookies.set(STORAGE_KEYS.PERMISSIONS, JSON.stringify(permissions), {
        expires: 30,
      });
    }

    if (assignedWarehouse) {
      Cookies.set(
        STORAGE_KEYS.ASSIGNED_WAREHOUSE,
        JSON.stringify(assignedWarehouse),
        { expires: 30 }
      );
    }

    return response.data;
  },

  /**
   * Log out user, invalidate backend session, and clear cookies
   */
  async logout(): Promise<void> {
    try {
      await axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch {
      // Ignore network errors on logout, proceed with cookie cleanup
    } finally {
      Object.keys(Cookies.get()).forEach((cookie) => Cookies.remove(cookie));
      window.location.href = "/signin";
    }
  },

  /**
   * Refresh current user permissions
   */
  getStoredPermissions(): string[] {
    const raw = Cookies.get(STORAGE_KEYS.PERMISSIONS);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },
};

export default authService;
