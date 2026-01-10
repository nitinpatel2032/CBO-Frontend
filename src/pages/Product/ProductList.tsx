import { useState, useEffect } from "react";
import { FaPlus, FaFlask, FaTrash } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import DataTable from "../../components/common/DataTable";
import CollapsibleForm from "../../components/common/CollapsibleForm";
import FormField from "../../components/common/FormField";
import ConfirmModal from "../../components/common/ConfirmModal";
import Toast from "../../components/common/Toast";
import { useCrud } from "../../hooks/useCrud";
import { usePermission } from "../../context/PermissionContext";
import { sampleProduct } from "../../data/sampleData"; // DEV ONLY

interface Composition {
    saltName: string;
    strength: string;
}

interface Product {
    _id: string;
    brandName: string;
    category: string;
    composition: Composition[];
    specification?: string;
    packSize?: string;
    packingType?: string;
    gstPercent: number;
    isActive: boolean;
}

export default function ProductList() {
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        brandName: "",
        category: "",
        composition: [{ saltName: "", strength: "" }],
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
        onSuccess: (message) => showToast(message, "success"),
        onError: (error) => showToast(error, "error")
    });

    const { hasPermission } = usePermission();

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
            composition: product.composition.length > 0
                ? product.composition
                : [{ saltName: "", strength: "" }],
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
            composition: [{ saltName: "", strength: "" }],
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

    const handleCompositionChange = (index: number, field: keyof Composition, value: string) => {
        const newComposition = [...formData.composition];
        newComposition[index] = { ...newComposition[index], [field]: value };
        setFormData(prev => ({ ...prev, composition: newComposition }));
    };

    const columns = [
        { key: "brandName", header: "Brand Name", className: "font-medium text-slate-900 dark:text-white" },
        { key: "category", header: "Category" },
        {
            key: "composition",
            header: "Composition",
            render: (p: Product) => {
                if (!p.composition || p.composition.length === 0) return "-";
                const firstComp = p.composition[0].saltName;
                const additionalCount = p.composition.length - 1;

                return (
                    <div className="flex items-center gap-1.5">
                        <span className="truncate" title={p.composition.map(c => c.saltName).join(", ")}>
                            {firstComp}
                        </span>
                        {additionalCount > 0 && (
                            <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded-full flex-shrink-0">
                                +{additionalCount}
                            </span>
                        )}
                    </div>
                );
            }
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
                    <div className="flex gap-2 flex-wrap">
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
                            <h3 className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                Composition
                            </h3>
                            <div className="overflow-x-auto border border-slate-200 dark:border-slate-600 rounded-md">
                                <table className="w-full text-xs sm:text-sm text-left">
                                    <thead className="bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium">
                                        <tr>
                                            <th className="px-2 sm:px-3 py-2 border-b dark:border-slate-600">Salt Name <span className="text-red-500">*</span></th>
                                            <th className="px-2 sm:px-3 py-2 border-b dark:border-slate-600">Strength <span className="text-red-500">*</span></th>
                                            <th className="px-2 sm:px-3 py-2 border-b dark:border-slate-600 w-20 sm:w-24 text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 dark:divide-slate-600 bg-white dark:bg-slate-800">
                                        {formData.composition.map((comp, index) => (
                                            <tr key={index}>
                                                <td className="p-1.5 sm:p-2">
                                                    <input
                                                        type="text"
                                                        value={comp.saltName}
                                                        onChange={(e) => handleCompositionChange(index, "saltName", e.target.value)}
                                                        placeholder="Paracetamol"
                                                        className="w-full px-2 sm:px-3 py-1.5 text-xs sm:text-sm border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                                        required
                                                    />
                                                </td>
                                                <td className="p-1.5 sm:p-2">
                                                    <input
                                                        type="text"
                                                        value={comp.strength}
                                                        onChange={(e) => handleCompositionChange(index, "strength", e.target.value)}
                                                        placeholder="500mg"
                                                        className="w-full px-2 sm:px-3 py-1.5 text-xs sm:text-sm border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                                        required
                                                    />
                                                </td>
                                                <td className="p-1.5 sm:p-2 text-center">
                                                    <div className="flex items-center justify-center gap-1 sm:gap-2">
                                                        {index === formData.composition.length - 1 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setFormData(prev => ({
                                                                    ...prev,
                                                                    composition: [...prev.composition, { saltName: "", strength: "" }]
                                                                }))}
                                                                className="p-1.5 text-green-600 hover:text-green-800 hover:bg-green-50 dark:hover:bg-green-900/20 rounded transition-colors"
                                                                title="Add Salt"
                                                            >
                                                                <FaPlus size={14} />
                                                            </button>
                                                        )}
                                                        {formData.composition.length > 1 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setFormData(prev => ({
                                                                    ...prev,
                                                                    composition: prev.composition.filter((_, i) => i !== index)
                                                                }))}
                                                                className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                                                                title="Remove"
                                                            >
                                                                <FaTrash size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-1 gap-3">
                            <FormField
                                label="Specification"
                                name="specification"
                                value={formData.specification}
                                onChange={handleChange}
                                placeholder="Enter specification"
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
