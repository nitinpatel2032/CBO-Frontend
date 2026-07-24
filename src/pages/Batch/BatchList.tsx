import { STORAGE_KEYS } from "@/constants";
import { useState, useEffect } from "react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import Pagination from "../../components/common/Pagination"; // Assuming consistent pagination component
import { FiCheckCircle, FiXCircle, FiEdit } from "react-icons/fi";
import Cookies from "js-cookie";
import axiosInstance from "@/utils/axiosInstance";
import { BACKEND_URL } from "@/utils/baseUrl";
import { getCachedList, setCachedList } from "@/utils/sessionCache";
import { usePermission } from "../../context/PermissionContext";
import Swal from "sweetalert2";
import BatchEditModal from "./BatchEditModal";
import { formatMonthYear } from "@/utils/dateUtils";
import Badge from "@/components/common/Badge";


interface Batch {
    _id: string;
    warehouseId: { _id: string; name: string };
    productId: { _id: string; brandName: string; packSize: string; category: string };
    batchNo: string;
    expiryDate: string;
    quantityAvailable: number;
    purchaseQuantity: number;
    mrp: number;
    purchasePrice: number;
    isBlocked: boolean;
    itemCode?: string;
    manufacturingDate?: string;
}

const BatchList = () => {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState(() => {
        let defaultWh = "";
        try {
            const cookie = Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
            if (cookie) {
                const wh = JSON.parse(cookie);
                if (wh && wh._id) defaultWh = wh._id;
            }
        } catch (e) {
            console.error(e);
        }
        return {
            warehouseId: defaultWh,
            search: "",
            type: "all"
        };
    });
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        totalItems: 0,
        totalPages: 0
    });
    const [warehouses, setWarehouses] = useState<{ _id: string; name: string }[]>([]);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);

    const { hasPermission, role } = usePermission();

    useEffect(() => {
        fetchWarehouses();
    }, []);

    useEffect(() => {
        fetchBatches();
    }, [filter, pagination.page]);

    const fetchWarehouses = async () => {
        const cached = getCachedList("warehouses_active");
        if (cached) {
            setWarehouses(cached);
            return;
        }

        try {
            const res = await axiosInstance.get(`${BACKEND_URL}/warehouses?active=true`);
            const whs = res.data.data;
            setCachedList("warehouses_active", whs);
            setWarehouses(whs);
        } catch (error) {
            console.error("Error fetching warehouses", error);
        }
    };

    const fetchBatches = async () => {
        setLoading(true);
        try {
            let endpoint = `${BACKEND_URL}/batches/warehouse/${filter.warehouseId || "all"}`;
            let queryParams = `?page=${pagination.page}&limit=${pagination.limit}&search=${filter.search}`;

            if (filter.type === "expiring") {
                endpoint = `${BACKEND_URL}/batches/expiring`;
                queryParams += `&warehouseId=${filter.warehouseId}`;
            } else if (filter.type === "lowStock") {
                endpoint = `${BACKEND_URL}/batches/low-stock`;
                queryParams += `&warehouseId=${filter.warehouseId}`;
            } else if (filter.type === "expired") {
                endpoint = `${BACKEND_URL}/batches/expired`;
                queryParams += `&warehouseId=${filter.warehouseId}`;
            }

            // Using warehouse endpoint for 'all' but if no warehouse selected, we might need a general endpoint
            // BUT, the batch controller only has getBatchesByWarehouse. Let's assume user MUST select a warehouse OR we use the first one if not selected, OR we need a backend change to get ALL batches.
            // Looking at backend code: getBatchesByWarehouse requires warehouseId params.
            // If filter.warehouseId is empty, we handle it.

            // Default to 'all' if no warehouse selected or 'all' explicitly selected
            const targetWarehouse = filter.warehouseId || "all";

            if (filter.type === "all") {
                endpoint = `${BACKEND_URL}/batches/warehouse/${targetWarehouse}`;
            }

            const res = await axiosInstance.get(`${endpoint}${queryParams}`);

            if (res.data.success) {
                setBatches(res.data.data);
                if (res.data.pagination) {
                    setPagination(prev => ({
                        ...prev,
                        totalItems: res.data.pagination.total,
                        totalPages: res.data.pagination.pages
                    }));
                } else {
                    // For endpoints that don't return pagination (expiring, low stock, expired)
                    setPagination(prev => ({
                        ...prev,
                        totalItems: res.data.count || res.data.data.length,
                        totalPages: 1
                    }));
                }
            }
        } catch (error) {
            console.error("Error fetching batches", error);
            setBatches([]);
        } finally {
            setLoading(false);
        }
    };

    const handleEditQuantity = (batch: Batch) => {
        setSelectedBatch(batch);
        setEditModalOpen(true);
    };

    const handleToggleBlock = async (batch: Batch) => {
        const action = batch.isBlocked ? "Unblock" : "Block";
        Swal.fire({
            title: `${action} Batch?`,
            text: `Are you sure you want to ${action.toLowerCase()} this batch?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: `Yes, ${action} it!`,
            confirmButtonColor: batch.isBlocked ? "#10b981" : "#ef4444",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await axiosInstance.patch(`${BACKEND_URL}/batches/${batch._id}`, {
                        isBlocked: !batch.isBlocked
                    });
                    fetchBatches();
                    Swal.fire("Updated!", `Batch has been ${action.toLowerCase()}ed.`, "success");
                } catch (error) {
                    Swal.fire("Error", "Failed to update batch status", "error");
                }
            }
        });
    };

    // Calculate status color/label
    const getBatchStatus = (batch: Batch) => {
        const today = new Date();
        const expiry = new Date(batch.expiryDate);
        const daysDiff = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));

        if (batch.isBlocked) return { label: "Blocked", variant: "red" as const };
        if (daysDiff < 0) return { label: "Expired", variant: "gray" as const };
        if (daysDiff < 30) return { label: "Expiring Soon", variant: "orange" as const };
        if (batch.quantityAvailable < 10) return { label: "Low Stock", variant: "yellow" as const };
        return { label: "Active", variant: "green" as const };
    };



    return (
        <>
            <PageMeta title="Batch Management | CBO - MANMED" description="Manage all product batches" />
            <PageBreadcrumb pageTitle="Batch Management" />

            <div className="space-y-6">
                {/* Filters */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {role === "SUPER_ADMIN" && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Warehouse</label>
                            <select
                                className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:text-white"
                                value={filter.warehouseId}
                                onChange={(e) => setFilter({ ...filter, warehouseId: e.target.value })}
                            >
                                <option value="all">All Warehouses</option>
                                {warehouses.map(w => (
                                    <option key={w._id} value={w._id}>{w.name}</option>
                                ))}
                            </select>
                        </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">View Type</label>
                            <select
                                className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:text-white"
                                value={filter.type}
                                onChange={(e) => setFilter({ ...filter, type: e.target.value })}
                            >
                                <option value="all">All Batches</option>
                                <option value="expiring">Expiring Soon (30 days)</option>
                                <option value="lowStock">Low Stock</option>
                                <option value="expired">Expired</option>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Search Product</label>
                            <input
                                type="text"
                                placeholder="Search by product name..."
                                className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:text-white"
                                value={filter.search}
                                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                            />
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden border border-gray-200 dark:border-gray-700">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-300">
                                <tr>
                                    <th className="px-6 py-3">Batch No</th>
                                    <th className="px-6 py-3">Item Code</th>
                                    <th className="px-6 py-3">Product Name</th>
                                    <th className="px-6 py-3">Mfg Date</th>
                                    <th className="px-6 py-3">Expiry Date</th>
                                    <th className="px-6 py-3 text-center">Purchase Qty</th>
                                    <th className="px-6 py-3 text-center">Avail. Qty</th>
                                    <th className="px-6 py-3 text-right">MRP</th>
                                    <th className="px-6 py-3 text-center">Status</th>
                                    <th className="px-6 py-3 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={10} className="text-center py-10">Loading...</td>
                                    </tr>
                                ) : batches.length === 0 ? (
                                    <tr>
                                        <td colSpan={10} className="text-center py-10">No batches found</td>
                                    </tr>
                                ) : (
                                    batches.map((batch) => {
                                        const status = getBatchStatus(batch);
                                        return (
                                            <tr key={batch._id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{batch.batchNo}</td>
                                                <td className="px-6 py-4 text-gray-900 dark:text-white">{batch.itemCode || "-"}</td>
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-gray-900 dark:text-white">{batch.productId?.brandName}</div>
                                                </td>
                                                <td className="px-6 py-4">{batch.manufacturingDate ? formatMonthYear(batch.manufacturingDate) : "-"}</td>
                                                <td className="px-6 py-4">{formatMonthYear(batch.expiryDate)}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="text-xs text-gray-500 dark:text-gray-400">{batch.purchaseQuantity || 0}</span>
                                                </td>
                                                <td className="px-6 py-4 text-center font-semibold">{batch.quantityAvailable}</td>
                                                <td className="px-6 py-4 text-right">₹{batch.mrp}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <Badge variant={status.variant} dot>
                                                        {status.label}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    {hasPermission("product.update") && (
                                                        <button
                                                            onClick={() => handleEditQuantity(batch)}
                                                            className="font-medium text-blue-600 hover:underline mr-3"
                                                            title="Edit Quantity"
                                                        >
                                                            <FiEdit size={18} />
                                                        </button>
                                                    )}
                                                    {hasPermission("product.update") && (
                                                        <button
                                                            onClick={() => handleToggleBlock(batch)}
                                                            className={`font-medium ${batch.isBlocked ? "text-green-600 hover:underline" : "text-red-600 hover:underline"}`}
                                                            title={batch.isBlocked ? "Unblock Batch" : "Block Batch"}
                                                        >
                                                            {batch.isBlocked ? <FiCheckCircle size={18} /> : <FiXCircle size={18} />}
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <div className="text-sm text-gray-500">
                                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.totalItems)} of {pagination.totalItems} entries
                            </div>
                            <Pagination
                                currentPage={pagination.page}
                                totalPages={pagination.totalPages}
                                onPageChange={(page) => setPagination({ ...pagination, page })}
                            />
                        </div>
                    )}
                </div>
            </div>

            <BatchEditModal
                batch={selectedBatch}
                isOpen={editModalOpen}
                onClose={() => {
                    setEditModalOpen(false);
                    setSelectedBatch(null);
                }}
                onSuccess={fetchBatches}
            />
        </>
    );
};

export default BatchList;
