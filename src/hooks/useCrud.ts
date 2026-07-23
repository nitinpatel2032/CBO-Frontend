import { useState, useCallback } from "react";
import axiosInstance from '../helper/axiosInstance';
import { BACKEND_URL } from "../helper/BaseUrl";

interface UseCrudOptions {
  endpoint: string;
  queryParams?: Record<string, any>;
  onSuccess?: (message: string) => void;
  onError?: (error: string) => void;
}

export function useCrud<T extends { _id: string }>(options: UseCrudOptions) {
  const { endpoint, queryParams, onSuccess, onError } = options;
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const fetchAll = useCallback(
    async (params?: Record<string, any>) => {
      try {
        setLoading(true);
        const mergedParams = { ...queryParams, ...params };
        const response = await axiosInstance.get(`${BACKEND_URL}/${endpoint}`, {
          params: mergedParams,
        });
        setData(response.data.data);
        if (response.data.pagination) {
          setPagination(response.data.pagination);
        }
      } catch (error: any) {
        const message = error.response?.data?.message || "Error fetching data";
        onError?.(message);
        console.error(`Error fetching ${endpoint}:`, error);
      } finally {
        setLoading(false);
      }
    },
    [endpoint, queryParams, onError]
  );

  const fetchOne = useCallback(
    async (id: string) => {
      try {
        setLoading(true);
        const response = await axiosInstance.get(`${BACKEND_URL}/${endpoint}/${id}`);
        return response.data.data;
      } catch (error: any) {
        const message = error.response?.data?.message || "Error fetching item";
        onError?.(message);
        console.error(`Error fetching ${endpoint}/${id}:`, error);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [endpoint, onError]
  );

  const create = useCallback(
    async (item: Partial<T>) => {
      try {
        setLoading(true);
        const response = await axiosInstance.post(`${BACKEND_URL}/${endpoint}`, item);
        onSuccess?.("Created successfully");
        await fetchAll();
        return response.data.data;
      } catch (error: any) {
        const message = error.response?.data?.message || "Error creating item";
        onError?.(message);
        console.error(`Error creating ${endpoint}:`, error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [endpoint, fetchAll, onSuccess, onError]
  );

  const update = useCallback(
    async (id: string, item: Partial<T>) => {
      try {
        setLoading(true);
        const response = await axiosInstance.put(
          `${BACKEND_URL}/${endpoint}/${id}`,
          item
        );
        onSuccess?.("Updated successfully");
        await fetchAll();
        return response.data.data;
      } catch (error: any) {
        const message = error.response?.data?.message || "Error updating item";
        onError?.(message);
        console.error(`Error updating ${endpoint}/${id}:`, error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [endpoint, fetchAll, onSuccess, onError]
  );

  const remove = useCallback(
    async (id: string) => {
      try {
        setLoading(true);
        await axiosInstance.delete(`${BACKEND_URL}/${endpoint}/${id}`);
        onSuccess?.("Deleted successfully");
        await fetchAll();
      } catch (error: any) {
        const message = error.response?.data?.message || "Error deleting item";
        onError?.(message);
        console.error(`Error deleting ${endpoint}/${id}:`, error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [endpoint, fetchAll, onSuccess, onError]
  );

  return {
    data,
    loading,
    pagination,
    fetchAll,
    fetchOne,
    create,
    update,
    remove,
    setData,
  };
}
