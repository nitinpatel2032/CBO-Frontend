/**
 * Custom React Hook for Real-Time Server-Sent Events (SSE)
 * Subscribes to backend event stream and handles real-time data notifications.
 */

import { useEffect, useRef } from "react";
import { BACKEND_URL } from "../helper/BaseUrl";
import { invalidateListCache } from "../helper/sessionCache";
import { useToastContext } from "../context/ToastContext/ToastContext";

export interface ServerEventPayload {
  type: string;
  message?: string;
  [key: string]: any;
}

export function useServerEvents(
  onInventoryUpdate?: (data: ServerEventPayload) => void
) {
  const eventSourceRef = useRef<EventSource | null>(null);
  const { notifySuccess } = useToastContext();

  useEffect(() => {
    // SSE Stream URL
    const sseUrl = `${BACKEND_URL}/events`;

    try {
      const eventSource = new EventSource(sseUrl, { withCredentials: true });
      eventSourceRef.current = eventSource;

      // Handle connection success
      eventSource.addEventListener("connected", (e) => {
        console.log("⚡ Real-Time SSE Stream Connected:", JSON.parse((e as MessageEvent).data));
      });

      // Handle real-time inventory updates
      eventSource.addEventListener("INVENTORY_UPDATE", (e) => {
        try {
          const payload: ServerEventPayload = JSON.parse((e as MessageEvent).data);
          console.log("⚡ Real-Time Inventory Event Received:", payload);

          // Auto invalidate frontend search caches so stock is live
          invalidateListCache("products_search");
          invalidateListCache("sell_detail");

          if (payload.message) {
            notifySuccess(`⚡ ${payload.message}`, "top-right");
          }

          onInventoryUpdate?.(payload);
        } catch (err) {
          console.error("Error parsing SSE event data:", err);
        }
      });

      eventSource.onerror = () => {
        // If connection fails repeatedly or readyState is CLOSED, close to free browser HTTP sockets
        if (eventSource.readyState === EventSource.CLOSED) {
          console.warn("SSE Connection closed by server.");
          eventSource.close();
        }
      };

      return () => {
        eventSource.close();
        eventSourceRef.current = null;
      };
    } catch (error) {
      console.error("Failed to initialize SSE EventSource:", error);
    }
  }, [notifySuccess, onInventoryUpdate]);
}

export default useServerEvents;
