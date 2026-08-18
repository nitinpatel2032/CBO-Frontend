/**
 * Multi-Warehouse Selector Component
 * Allows users to switch active warehouse in real time.
 */

import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { STORAGE_KEYS } from "@/constants";
import { warehouseService } from "@/services/warehouseService";
import { useToastContext } from "@/context/ToastContext/ToastContext";

interface Warehouse {
  _id: string;
  name: string;
  code?: string;
}

export const WarehouseSelector: React.FC = () => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>("");
  const { notifySuccess } = useToastContext();

  useEffect(() => {
    // Load active warehouse from cookie
    const storedWh = Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
    if (storedWh) {
      try {
        const parsed = JSON.parse(storedWh);
        if (parsed._id) setSelectedWarehouseId(parsed._id);
      } catch {
        // Ignore parse error
      }
    }

    // Fetch available warehouses
    warehouseService
      .getWarehouses()
      .then((data: any) => {
        if (Array.isArray(data)) {
          setWarehouses(data);
          if (!storedWh && data.length > 0) {
            setSelectedWarehouseId(data[0]._id);
            Cookies.set(STORAGE_KEYS.ASSIGNED_WAREHOUSE, JSON.stringify(data[0]), { expires: 1 });
          }
        }
      })
      .catch((err) => console.error("Failed to load warehouses:", err));
  }, []);

  const handleWarehouseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const whId = e.target.value;
    const targetWh = warehouses.find((w) => w._id === whId);

    if (targetWh) {
      setSelectedWarehouseId(whId);
      Cookies.set(STORAGE_KEYS.ASSIGNED_WAREHOUSE, JSON.stringify(targetWh), { expires: 1 });
      notifySuccess(`Switched Active Warehouse to ${targetWh.name}`, "top-right");
      
      // Reload page to reflect new warehouse context across all views
      setTimeout(() => {
        window.location.reload();
      }, 400);
    }
  };

  if (warehouses.length <= 1 && !selectedWarehouseId) return null;

  return (
    <div className="flex items-center bg-white dark:bg-slate-800/90 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl border border-slate-200/90 dark:border-slate-700/80 shadow-2xs">
      <select
        value={selectedWarehouseId}
        onChange={handleWarehouseChange}
        className="bg-transparent text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer max-w-[100px] sm:max-w-[160px] md:max-w-none truncate"
        title="Switch Warehouse"
      >
        {warehouses.map((wh) => (
          <option key={wh._id} value={wh._id} className="dark:bg-slate-900 dark:text-white">
            {wh.name} {wh.code ? `(${wh.code})` : ""}
          </option>
        ))}
      </select>
    </div>
  );
};

export default WarehouseSelector;
