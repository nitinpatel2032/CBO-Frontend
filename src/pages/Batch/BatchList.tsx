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
import DataTable from "../../components/common/DataTable";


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



    const columns = [
        {
            key: "batchNo",
            header: "Batch",
            render: (batch: Batch) => <span className="font-semibold text-slate-900 dark:text-white">{batch.batchNo}</span>
        },
        {
            key: "itemCode",
            header: "Item Code",
            render: (batch: Batch) => batch.itemCode || "-"
        },
        {
            key: "productName",
            header: "Product",
            render: (batch: Batch) => (
                <div className="font-medium text-slate-900 dark:text-white truncate" title={batch.productId?.brandName}>
                    {batch.productId?.brandName || "-"}
                </div>
            )
        },
        {
            key: "manufacturingDate",
            header: "Mfg. Date",
            render: (batch: Batch) => batch.manufacturingDate ? formatMonthYear(batch.manufacturingDate) : "-"
        },
        {
            key: "expiryDate",
            header: "Exp. Date",
            render: (batch: Batch) => formatMonthYear(batch.expiryDate)
        },
        {
            key: "purchaseQuantity",
            header: "Purch. Qty",
            className: "text-center",
            render: (batch: Batch) => <span className="text-xs text-slate-500 dark:text-slate-400">{batch.purchaseQuantity || 0}</span>
        },
        {
            key: "quantityAvailable",
            header: "Avail. Qty",
            className: "text-center font-bold text-slate-900 dark:text-white",
            render: (batch: Batch) => batch.quantityAvailable
        },
        {
            key: "mrp",
            header: "MRP",
            className: "text-right font-medium",
            render: (batch: Batch) => `₹${batch.mrp}`
        },
        {
            key: "status",
            header: "Status",
            className: "text-center",
            render: (batch: Batch) => {
                const status = getBatchStatus(batch);
                return (
                    <Badge variant={status.variant} dot>
                        {status.label}
                    </Badge>
                );
            }
        },
        {
            key: "actions",
            header: "Actions",
            className: "text-center",
            render: (batch: Batch) => (
                <div className="flex items-center justify-center gap-2">
                    {hasPermission("product.update") && (
                        <button
                            onClick={() => handleEditQuantity(batch)}
                            className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors cursor-pointer"
                            title="Edit Quantity"
                        >
                            <FiEdit size={16} />
                        </button>
                    )}
                    {hasPermission("product.update") && (
                        <button
                            onClick={() => handleToggleBlock(batch)}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${batch.isBlocked
                                ? "text-green-600 hover:text-green-800 hover:bg-green-50 dark:hover:bg-green-900/30"
                                : "text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/30"
                                }`}
                            title={batch.isBlocked ? "Unblock Batch" : "Block Batch"}
                        >
                            {batch.isBlocked ? <FiCheckCircle size={16} /> : <FiXCircle size={16} />}
                        </button>
                    )}
                </div>
            )
        }
    ];

    return (
        <>
            <PageMeta title="Batch Management | CBO - MANMED" description="Manage all product batches" />
            <PageBreadcrumb pageTitle="Batch Management" />

            <div className="space-y-3.5">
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

                {/* Shared DataTable Primitive */}
                <DataTable data={batches} columns={columns} loading={loading} actions={false} />

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className="p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex justify-between items-center">
                        <div className="text-sm text-slate-500">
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
