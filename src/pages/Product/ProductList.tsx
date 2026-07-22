import { useState, useEffect } from "react";
import { FaPlus, FaFlask } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import DataTable from "../../components/common/DataTable";
import CollapsibleForm from "../../components/common/CollapsibleForm";
import FormField from "../../components/common/FormField";
import ConfirmModal from "../../components/common/ConfirmModal";
import Toast from "../../components/common/Toast";
import { useCrud } from "../../hooks/useCrud";
import { usePermission } from "../../context/PermissionContext";
import { sampleProduct } from "../../data/sampleData"; // DEV ONLY
import Cookies from "js-cookie";
import axios from "axios";
import { BACKEND_URL } from "../../helper/BaseUrl";
import { getCachedList, setCachedList, invalidateListCache } from "../../helper/sessionCache";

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

    // Warehouse Filter State
    const [warehouseFilter, setWarehouseFilter] = useState(() => {
        let defaultWh = "all"; 
        try {
            const cookie = Cookies.get("CBO-AssignedWarehouse");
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
                 const res = await axios.get(`${BACKEND_URL}/warehouses?active=true`, {
                     headers: { Authorization: `Bearer ${Cookies.get("CBO-Token")}` }
                 });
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

    // DEV ONLY - Fill form with sample data
    const fillSampleData = () => {
        setFormData({
            brandName: sampleProduct.brandName,
            category: sampleProduct.category,
            composition: sampleProduct.composition,
            specification: sampleProduct.specification || "",
            packSize: sampleProduct.packSize || "",
            packingType: sampleProduct.packingType || "",
            gstPercent: sampleProduct.gstPercent,
            isActive: sampleProduct.isActive
        });
        setShowForm(true);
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

    // handleCompositionChange removed as it's now a single field handled by handleChange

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
        { key: "gstPercent", header: "GST%", render: (p: Product) => `${p.gstPercent}%` },
        {
            key: "isActive",
            header: "Status",
            render: (p: Product) => (
                <span className={`px-2 py-1 rounded-full text-xs ${p.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}>
                    {p.isActive ? "Active" : "Inactive"}
                </span>
            )
        }
    ];

    return (
        <>
            <PageMeta title="Products | CBO - MANMED" description="Manage Products" />

            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-lg sm:text-xl font-semibold text-slate-800 dark:text-slate-200">
                            Products
                        </h1>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            Manage product catalog and inventory
                        </p>
                    </div>
                    <div className="flex gap-2 flex-wrap items-center">
                        {role === "SUPER_ADMIN" && (
                        <select
                            className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-3 py-1.5 text-xs sm:text-sm focus:border-blue-500 focus:outline-none dark:text-white"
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
                            <button
                                onClick={() => setShowForm(true)}
                                className="flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm hover:shadow transition-all"
                            >
                                <FaPlus />
                                <span className="hidden xs:inline">Add Product</span>
                                <span className="xs:hidden">Add</span>
                            </button>
                        )}
                        {/* DEV ONLY - Sample Data Button */}
                        {hasPermission("product.create") && (
                            <button
                                onClick={fillSampleData}
                                className="px-3 py-1.5 text-xs font-medium bg-purple-600 text-white rounded-md hover:bg-purple-700 shadow-sm hover:shadow transition-all flex items-center gap-1"
                                title="Fill sample data for testing"
                            >
                                <FaFlask size={12} />
                                <span className="hidden xs:inline">Sample Data</span>
                                <span className="xs:hidden">Sample</span>
                            </button>
                        )}
                    </div>
                </div>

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
                                className="w-full sm:w-auto px-4 py-2 sm:py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm hover:shadow transition-all"
                            >
                                {editingId ? "Update" : "Create"}
                            </button>
                        </div>
                    </form>
                </CollapsibleForm>

                {/* Data Table */}
                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                    <DataTable
                        data={data}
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
