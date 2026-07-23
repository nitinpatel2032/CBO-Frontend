import { useState, useEffect } from "react";
import { FaPlus, FaTrash, FaFlask } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import DataTable from "../../components/common/DataTable";
import CollapsibleForm from "../../components/common/CollapsibleForm";
import FormField from "../../components/common/FormField";
import ConfirmModal from "../../components/common/ConfirmModal";
import Toast from "../../components/common/Toast";
import { useCrud } from "../../hooks/useCrud";
import { sampleSupplier } from "../../data/sampleData"; // DEV ONLY
import { usePermission } from "../../context/PermissionContext";
import { invalidateListCache } from "../../helper/sessionCache";

interface ContactPerson {
    name: string;
    phone?: string;
    email?: string;
}

interface Supplier {
    _id: string;
    name: string;
    gstin?: string;
    cin?: string;
    drugLicenseNo?: string;
    address: string;
    pincode: string;
    contactPersons: ContactPerson[];

    isActive: boolean;
}

export default function SupplierList() {
    const { hasPermission } = usePermission();
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        gstin: "",
        cin: "",
        drugLicenseNo: "",
        address: "",
        pincode: "",
        contactPersons: [{ name: "", phone: "", email: "" }],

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

    const { data, loading, fetchAll, create, update, remove } = useCrud<Supplier>({
        endpoint: "suppliers",
        onSuccess: (message) => showToast(message, "success"),
        onError: (error) => showToast(error, "error")
    });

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
            invalidateListCache("suppliers");
            handleCloseForm();
        } catch (error) {
            // Error handled by useCrud hook
        }
    };

    const handleEdit = (supplier: Supplier) => {
        setEditingId(supplier._id);
        setFormData({
            name: supplier.name,
            gstin: supplier.gstin || "",
            cin: supplier.cin || "",
            drugLicenseNo: supplier.drugLicenseNo || "",
            address: supplier.address,
            pincode: supplier.pincode,
            contactPersons: supplier.contactPersons.length > 0
                ? supplier.contactPersons.map(cp => ({
                    name: cp.name,
                    phone: cp.phone || "",
                    email: cp.email || ""
                }))
                : [{ name: "", phone: "", email: "" }],
            isActive: supplier.isActive
        });
        setShowForm(true);
    };

    const handleDelete = (supplier: Supplier) => {
        setConfirmModal({
            isOpen: true,
            title: "Delete Supplier",
            message: `Are you sure you want to delete "${supplier.name}"? This action cannot be undone.`,
            type: "danger",
            onConfirm: async () => {
                await remove(supplier._id);
                invalidateListCache("suppliers");
            }
        });
    };

    const handleToggleStatus = (supplier: Supplier) => {
        const action = supplier.isActive ? "deactivate" : "activate";
        setConfirmModal({
            isOpen: true,
            title: `${action.charAt(0).toUpperCase() + action.slice(1)} Supplier`,
            message: `Are you sure you want to ${action} "${supplier.name}"?`,
            type: "warning",
            onConfirm: async () => {
                await update(supplier._id, { isActive: !supplier.isActive });
                invalidateListCache("suppliers");
            }
        });
    };

    // DEV ONLY - Fill form with sample data
    const fillSampleData = () => {
        setFormData({
            name: sampleSupplier.name,
            gstin: sampleSupplier.gstin || "",
            cin: sampleSupplier.cin || "",
            drugLicenseNo: sampleSupplier.drugLicenseNo || "",
            address: sampleSupplier.address,
            pincode: sampleSupplier.pincode,
            contactPersons: sampleSupplier.contactPersons || [],

            isActive: sampleSupplier.isActive
        });
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData({
            name: "",
            gstin: "",
            cin: "",
            drugLicenseNo: "",
            address: "",
            pincode: "",
            contactPersons: [{ name: "", phone: "", email: "" }],

            isActive: true
        });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        if (name === "pincode") {
            const numeric = value.replace(/\D/g, "").slice(0, 6);
            setFormData(prev => ({ ...prev, pincode: numeric }));
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value
        }));
    };

    const handleContactChange = (index: number, field: keyof ContactPerson, value: string) => {
        const newContacts = [...formData.contactPersons];
        newContacts[index] = { ...newContacts[index], [field]: value };
        setFormData(prev => ({ ...prev, contactPersons: newContacts }));
    };

    const columns = [
        { key: "name", header: "Name", className: "font-medium text-slate-900 dark:text-white" },
        { key: "drugLicenseNo", header: "License No" },
        {
            key: "contactPersons",
            header: "Contact",
            render: (s: Supplier) => s.contactPersons?.[0]?.name || "-"
        },
        {
            key: "isActive",
            header: "Status",
            render: (s: Supplier) => (
                <span className={`px-2 py-1 rounded-full text-xs ${s.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}>
                    {s.isActive ? "Active" : "Inactive"}
                </span>
            )
        }
    ];

    return (
        <>
            <PageMeta title="Suppliers | CBO - MANMED" description="Manage Suppliers" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-200">
                            Suppliers
                        </h1>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            Manage supplier information and contacts
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {hasPermission("supplier.create") && (
                            <button
                                onClick={() => setShowForm(true)}
                                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm hover:shadow transition-all"
                            >
                                <FaPlus />
                                Add Supplier
                            </button>
                        )}
                        {/* DEV ONLY - Sample Data Button */}
                        {hasPermission("supplier.create") && (
                            <button
                                onClick={fillSampleData}
                                className="px-3 py-1.5 text-xs font-medium bg-purple-600 text-white rounded-md hover:bg-purple-700 shadow-sm hover:shadow transition-all flex items-center gap-1"
                                title="Fill sample data for testing"
                            >
                                <FaFlask size={12} />
                                Sample Data
                            </button>
                        )}
                    </div>
                </div>


                {/* Collapsible Form */}
                <CollapsibleForm
                    isOpen={showForm}
                    onClose={handleCloseForm}
                    title={editingId ? "Edit Supplier" : "Add Supplier"}
                >
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FormField
                                label="Supplier Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Enter supplier name"
                            />
                            <FormField
                                label="GSTIN"
                                name="gstin"
                                value={formData.gstin}
                                onChange={(e) => setFormData(prev => ({ ...prev, gstin: e.target.value.toUpperCase() }))}
                                placeholder="Enter GSTIN"
                                required
                            />
                            <FormField
                                label="CIN"
                                name="cin"
                                value={formData.cin}
                                onChange={(e) => setFormData(prev => ({ ...prev, cin: e.target.value.toUpperCase() }))}
                                placeholder="Enter CIN"
                                required
                            />
                            <FormField
                                label="Drug License No"
                                name="drugLicenseNo"
                                value={formData.drugLicenseNo}
                                onChange={handleChange}
                                required
                                placeholder="Enter Drug License No"
                            />
                        </div>

                        <FormField
                            label="Address"
                            name="address"
                            type="textarea"
                            value={formData.address}
                            onChange={handleChange}
                            required
                            placeholder="Enter supplier address"
                            rows={2}
                        />

                         <FormField
                            label="Pincode"
                            name="pincode"
                            type="text"
                            required
                            value={formData.pincode}
                            onChange={handleChange}
                            placeholder="Enter pincode"
                            maxLength={6}
                        />

                        <div className="border-t pt-4">
                            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                Contact Persons
                            </h3>
                            <div className="overflow-x-auto border border-slate-200 dark:border-slate-600 rounded-md">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium">
                                        <tr>
                                            <th className="px-3 py-2 border-b dark:border-slate-600">Name</th>
                                            <th className="px-3 py-2 border-b dark:border-slate-600">Phone</th>
                                            <th className="px-3 py-2 border-b dark:border-slate-600">Email</th>
                                            <th className="px-3 py-2 border-b dark:border-slate-600 w-24 text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 dark:divide-slate-600 bg-white dark:bg-slate-800">
                                        {(formData.contactPersons || []).map((contact, index) => (
                                            <tr key={index}>
                                                <td className="p-2">
                                                    <input
                                                        type="text"
                                                        placeholder="Name"
                                                        value={contact.name}
                                                        onChange={(e) => handleContactChange(index, "name", e.target.value)}
                                                        className="w-full px-2 py-1 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    />
                                                </td>
                                                <td className="p-2">
                                                    <input
                                                        type="text"
                                                        placeholder="Phone"
                                                        value={contact.phone}
                                                        onChange={(e) => handleContactChange(index, "phone", e.target.value)}
                                                        className="w-full px-2 py-1 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    />
                                                </td>
                                                <td className="p-2">
                                                    <input
                                                        type="text"
                                                        placeholder="Email"
                                                        value={contact.email}
                                                        onChange={(e) => handleContactChange(index, "email", e.target.value)}
                                                        className="w-full px-2 py-1 border border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    />
                                                </td>
                                                <td className="p-2 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        {index === (formData.contactPersons?.length || 0) - 1 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setFormData(prev => ({
                                                                    ...prev,
                                                                    contactPersons: [...(prev.contactPersons || []), { name: "", phone: "", email: "" }]
                                                                }))}
                                                                className="p-1.5 text-green-600 hover:text-green-800 hover:bg-green-50 dark:hover:bg-green-900/20 rounded transition-colors"
                                                                title="Add Contact"
                                                            >
                                                                <FaPlus size={14} />
                                                            </button>
                                                        )}
                                                        {(formData.contactPersons?.length || 0) > 1 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    const newContacts = formData.contactPersons.filter((_, i) => i !== index);
                                                                    setFormData(prev => ({ ...prev, contactPersons: newContacts }));
                                                                }}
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




                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700 mt-4">
                            <button
                                type="button"
                                onClick={handleCloseForm}
                                className="px-4 py-1.5 text-sm font-medium bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm hover:shadow transition-all"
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
                        onEdit={hasPermission("supplier.update") ? handleEdit : undefined}
                        onDelete={hasPermission("supplier.delete") ? handleDelete : undefined}
                        onToggleStatus={hasPermission("supplier.update") ? handleToggleStatus : undefined}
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
