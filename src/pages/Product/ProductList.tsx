import { STORAGE_KEYS } from "@/constants";
import { useState, useEffect } from "react";
import { FaPlus } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import DataTable from "../../components/common/DataTable";
import CollapsibleForm from "../../components/common/CollapsibleForm";
import FormField from "../../components/common/FormField";
import ConfirmModal from "../../components/common/ConfirmModal";
import Toast from "../../components/common/Toast";
import { useCrud } from "../../hooks/useCrud";
import { usePermission } from "../../context/PermissionContext";

import Cookies from "js-cookie";
import axiosInstance from "@/utils/axiosInstance";
import { BACKEND_URL } from "@/utils/baseUrl";
import { getCachedList, setCachedList, invalidateListCache } from "@/utils/sessionCache";
import Button from "@/components/common/Button";
import Badge from "@/components/common/Badge";
import TableFilterBar from "../../components/common/TableFilterBar";

// Composition is now a single string field

interface Product {
    _id: string;
    brandName: string;
    category: string;
    composition: string;
    specification?: string;
    packSize?: string;
    packingType?: string;
    gstPercent: number;
    isActive: boolean;
    totalStock?: number;
}

export default function ProductList() {
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Search and Filter States
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    // Warehouse Filter State
    const [warehouseFilter, setWarehouseFilter] = useState(() => {
        let defaultWh = "all"; 
        try {
            const cookie = Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
            if (cookie) {
                const wh = JSON.parse(cookie);
                if (wh && wh._id) defaultWh = wh._id;
            }
        } catch (e) { console.error(e); }
        return defaultWh;
    });
    const [warehouses, setWarehouses] = useState<{ _id: string; name: string }[]>([]);

    useEffect(() => {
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
             } catch (error) { console.error(error); }
         };
         fetchWarehouses();
    }, []);

    const [formData, setFormData] = useState({
        brandName: "",
        category: "",
        composition: "",
        specification: "",
        packSize: "",
        packingType: "",
        gstPercent: 5,
        isActive: true
    });

    // Modal and Toast state
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        type: "danger" | "warning";
        onConfirm: () => void;
    }>({
        isOpen: false,
        title: "",
        message: "",
        type: "warning",
        onConfirm: () => { }
    });

    const [toast, setToast] = useState<{
        isOpen: boolean;
        message: string;
        type: "success" | "error";
    }>({
        isOpen: false,
        message: "",
        type: "success"
    });

    const showToast = (message: string, type: "success" | "error" = "success") => {
        setToast({ isOpen: true, message, type });
    };

    const { data, loading, fetchAll, create, update, remove } = useCrud<Product>({
        endpoint: "products",
        queryParams: { warehouseId: warehouseFilter },
        onSuccess: (message) => showToast(message, "success"),
        onError: (error) => showToast(error, "error")
    });

    const { hasPermission, role } = usePermission();

    useEffect(() => {
        fetchAll();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingId) {
                await update(editingId, formData);
            } else {
                await create(formData);
            }
            invalidateListCache("products");
            handleCloseForm();
        } catch (error) {
            // Error handled by useCrud hook
        }
    };

    const handleEdit = (product: Product) => {
        setEditingId(product._id);
        setFormData({
            brandName: product.brandName,
            category: product.category,
            composition: product.composition || "",
            specification: product.specification || "",
            packSize: product.packSize || "",
            packingType: product.packingType || "",
            gstPercent: product.gstPercent,
            isActive: product.isActive
        });
        setShowForm(true);
    };

    const handleDelete = (product: Product) => {
        setConfirmModal({
            isOpen: true,
            title: "Delete Product",
            message: `Are you sure you want to delete "${product.brandName}"? This action cannot be undone.`,
            type: "danger",
            onConfirm: async () => {
                await remove(product._id);
            }
        });
    };

    const handleToggleStatus = (product: Product) => {
        const action = product.isActive ? "deactivate" : "activate";
        setConfirmModal({
            isOpen: true,
            title: `${action.charAt(0).toUpperCase() + action.slice(1)} Product`,
            message: `Are you sure you want to ${action} "${product.brandName}"?`,
            type: "warning",
            onConfirm: async () => {
                await update(product._id, { isActive: !product.isActive });
            }
        });
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData({
            brandName: "",
            category: "",
            composition: "",
            specification: "",
            packSize: "",
            packingType: "",
            gstPercent: 5,
            isActive: true
        });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value
        }));
    };

    const columns = [
        { key: "brandName", header: "Brand Name", className: "font-medium text-slate-900 dark:text-white" },
        { key: "category", header: "Category" },
        {
            key: "composition",
            header: "Composition",
            render: (p: Product) => (
                <div className="flex items-center gap-1.5" title={p.composition}>
                    <span className="truncate max-w-[200px]">
                        {p.composition || "-"}
                    </span>
                </div>
            )
        },
        { key: "packSize", header: "Pack Size", render: (p: Product) => p.packSize || "-" },
        { key: "gstPercent", header: "GST%", render: (p: Product) => `${p.gstPercent}%` },
        {
            key: "isActive",
            header: "Status",
            render: (p: Product) => (
                <Badge variant={p.isActive ? "green" : "red"} dot>
                    {p.isActive ? "Active" : "Inactive"}
                </Badge>
            )
        }
    ];

    const isGstValid = formData?.gstPercent !== undefined && formData?.gstPercent !== null && !isNaN(Number(formData?.gstPercent)) && Number(formData?.gstPercent) >= 0 && Number(formData?.gstPercent) <= 28;

    const isFormInvalid = Boolean(
        !formData?.brandName?.trim() ||
        !formData?.category ||
        !formData?.packSize?.trim() ||
        !formData?.composition?.trim() ||
        !isGstValid
    );

    // Search and Filter Logic
    const filteredProducts = (data || []).filter((product) => {
        const query = searchTerm.toLowerCase().trim();
        const matchesSearch =
            !query ||
            product.brandName?.toLowerCase().includes(query) ||
            product.composition?.toLowerCase().includes(query) ||
            product.category?.toLowerCase().includes(query) ||
            product.specification?.toLowerCase().includes(query) ||
            product.packSize?.toLowerCase().includes(query) ||
            product.packingType?.toLowerCase().includes(query);

        const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && product.isActive) ||
            (statusFilter === "inactive" && !product.isActive);

        return matchesSearch && matchesCategory && matchesStatus;
    });

    return (
        <>
            <PageMeta title="Products | CBO - MANMED" description="Manage Products" />

            <div className="space-y-3.5">
                <PageBreadcrumb
                    pageTitle="Products"
                    subTitle="Manage product catalog, compositions, GST percentages, and stock limits"
                    rightAction={
                        <div className="flex gap-2 flex-wrap items-center">
                            {role === "SUPER_ADMIN" && (
                                <select
                                    className="rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 focus:outline-none dark:text-white"
                                    value={warehouseFilter}
                                    onChange={(e) => setWarehouseFilter(e.target.value)}
                                >
                                    <option value="all">All Warehouses</option>
                                    {warehouses.map(w => (
                                        <option key={w._id} value={w._id}>{w.name}</option>
                                    ))}
                                </select>
                            )}

                            {hasPermission("product.create") && (
                                <Button
                                    variant="primary"
                                    icon={<FaPlus />}
                                    onClick={() => setShowForm(true)}
                                >
                                    Add Product
                                </Button>
                            )}
                        </div>
                    }
                />

                {/* Search and Filters Bar */}
                <TableFilterBar
                    searchValue={searchTerm}
                    onSearchChange={setSearchTerm}
                    searchPlaceholder="Search brand name, composition, pack size..."
                    filteredCount={filteredProducts.length}
                    totalCount={data.length}
                    itemName="Products"
                    filters={[
                        {
                            id: "category",
                            value: categoryFilter,
                            onChange: setCategoryFilter,
                            options: [
                                { label: "All Categories", value: "all" },
                                { label: "Tablet", value: "Tablet" },
                                { label: "Capsule", value: "Capsule" },
                                { label: "Syrup", value: "Syrup" },
                                { label: "Injection", value: "Injection" },
                                { label: "Cream", value: "Cream" },
                                { label: "Drop", value: "Drop" },
                                { label: "Ointment", value: "Ointment" }
                            ]
                        },
                        {
                            id: "status",
                            value: statusFilter,
                            onChange: setStatusFilter,
                            options: [
                                { label: "All Status", value: "all" },
                                { label: "Active", value: "active" },
                                { label: "Inactive", value: "inactive" }
                            ]
                        }
                    ]}
                />

                {/* Collapsible Form */}
                <CollapsibleForm
                    isOpen={showForm}
                    onClose={handleCloseForm}
                    title={editingId ? "Edit Product" : "Add Product"}
                >
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FormField
                                label="Brand Name"
                                name="brandName"
                                value={formData.brandName}
                                onChange={handleChange}
                                required
                                placeholder="Enter brand name"
                            />
                            <FormField
                                label="Category"
                                name="category"
                                type="select"
                                value={formData.category}
                                onChange={handleChange}
                                required
                                options={[
                                    { value: "Tablet", label: "Tablet" },
                                    { value: "Capsule", label: "Capsule" },
                                    { value: "Syrup", label: "Syrup" },
                                    { value: "Injection", label: "Injection" },
                                    { value: "Cream", label: "Cream" },
                                    { value: "Drop", label: "Drop" },
                                    { value: "Ointment", label: "Ointment" }
                                ]}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <FormField
                                label="Packing Type"
                                name="packingType"
                                type="select"
                                value={formData.packingType}
                                onChange={handleChange}
                                options={[
                                    { value: "Strip", label: "Strip" },
                                    { value: "Bottle", label: "Bottle" },
                                    { value: "Box", label: "Box" },
                                    { value: "Vial", label: "Vial" }
                                ]}
                            />
                            <FormField
                                label="Pack Size"
                                name="packSize"
                                value={formData.packSize}
                                onChange={handleChange}
                                placeholder="10x10"
                                required
                            />
                            <FormField
                                label="GST Percent"
                                name="gstPercent"
                                type="number"
                                value={formData.gstPercent}
                                onChange={handleChange}
                                required
                                placeholder="5"
                                error={formData.gstPercent !== undefined && !isGstValid ? "GST must be between 0% and 28%" : undefined}
                            />
                        </div>

                        <div className="border-t border-slate-200 dark:border-slate-600 pt-3">
                            <FormField
                                label="Composition"
                                name="composition"
                                value={formData.composition}
                                onChange={handleChange}
                                required
                                placeholder="Enter composition (e.g., Paracetamol 500mg)"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-1 gap-3">
                            <FormField
                                label="Specification"
                                name="specification"
                                type="textarea"
                                value={formData.specification}
                                onChange={handleChange}
                                placeholder="Enter specification"
                                rows={2}
                            />
                        </div>

                        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700 mt-4">
                            <button
                                type="button"
                                onClick={handleCloseForm}
                                className="w-full sm:w-auto px-4 py-2 sm:py-1.5 text-sm font-medium bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isFormInvalid}
                                className={`w-full sm:w-auto px-4 py-2 sm:py-1.5 text-sm font-medium rounded-md shadow-sm transition-all ${
                                    isFormInvalid
                                        ? "bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed opacity-60"
                                        : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow"
                                }`}
                            >
                                {editingId ? "Update" : "Create"}
                            </button>
                        </div>
                    </form>
                </CollapsibleForm>

                {/* Data Table */}
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                    <DataTable
                        data={filteredProducts}
                        columns={columns}
                        loading={loading}
                        onEdit={hasPermission("product.update") ? handleEdit : undefined}
                        onDelete={hasPermission("product.delete") ? handleDelete : undefined}
                        onToggleStatus={hasPermission("product.update") ? handleToggleStatus : undefined}
                        canDelete={(p) => (p.totalStock || 0) === 0}
                    />
                </div>
            </div>

            {/* Confirm Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                type={confirmModal.type}
                confirmText={confirmModal.type === "danger" ? "Delete" : "Confirm"}
            />

            {/* Toast Notification */}
            <Toast
                isOpen={toast.isOpen}
                onClose={() => setToast(prev => ({ ...prev, isOpen: false }))}
                message={toast.message}
                type={toast.type}
            />
        </>
    );
}
