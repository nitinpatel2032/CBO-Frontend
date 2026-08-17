import { useState, useEffect } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import DataTable from "../../components/common/DataTable";
import CollapsibleForm from "../../components/common/CollapsibleForm";
import FormField from "../../components/common/FormField";
import ConfirmModal from "../../components/common/ConfirmModal";
import Toast from "../../components/common/Toast";
import { useCrud } from "../../hooks/useCrud";

import { usePermission } from "../../context/PermissionContext";
import { invalidateListCache } from "@/utils/sessionCache";
import Button from "@/components/common/Button";

import TableFilterBar from "../../components/common/TableFilterBar";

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
    contactPersons?: ContactPerson[];

    isActive: boolean;
}

export default function SupplierList() {
    const { hasPermission } = usePermission();
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Search and Filter States
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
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
        const contacts = supplier.contactPersons && supplier.contactPersons.length > 0
            ? supplier.contactPersons.map(cp => ({
                name: cp.name || "",
                phone: cp.phone || "",
                email: cp.email || ""
            }))
            : [{ name: "", phone: "", email: "" }];

        setFormData({
            name: supplier.name || "",
            gstin: supplier.gstin || "",
            cin: supplier.cin || "",
            drugLicenseNo: supplier.drugLicenseNo || "",
            address: supplier.address || "",
            pincode: supplier.pincode || "",
            contactPersons: contacts,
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

        if (name === "gstin" || name === "cin") {
            setFormData(prev => ({ ...prev, [name]: value.toUpperCase() }));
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
        {
            key: "name",
            header: "Name",
            render: (s: Supplier) => (
                <span title={s.name} className="font-semibold text-slate-900 dark:text-white cursor-help">
                    {s.name && s.name.length > 25 ? `${s.name.slice(0, 25)}...` : (s.name || "-")}
                </span>
            )
        },
        { key: "gstin", header: "GSTIN", render: (s: Supplier) => s.gstin || "-" },
        { key: "cin", header: "CIN", render: (s: Supplier) => s.cin || "-" },
        {
            key: "drugLicenseNo",
            header: "License No",
            render: (s: Supplier) => (
                <span title={s.drugLicenseNo} className={s.drugLicenseNo && s.drugLicenseNo.length > 25 ? "cursor-help" : ""}>
                    {s.drugLicenseNo && s.drugLicenseNo.length > 25 ? `${s.drugLicenseNo.slice(0, 25)}...` : (s.drugLicenseNo || "-")}
                </span>
            )
        },
        {
            key: "contactPersons",
            header: "Contact",
            render: (s: Supplier) => {
                const contactName = s.contactPersons?.[0]?.name || "-";
                return (
                    <div>
                        <span title={contactName} className="font-medium block cursor-help">
                            {contactName.length > 25 ? `${contactName.slice(0, 25)}...` : contactName}
                        </span>
                        {s.contactPersons?.[0]?.phone && (
                            <span className="text-[11px] text-slate-400 font-mono">📞 {s.contactPersons[0].phone}</span>
                        )}
                    </div>
                );
            }
        }
    ];

    const isGstinValid = !formData.gstin || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gstin);
    const isPincodeValid = !formData.pincode || formData.pincode.length === 6;

    const hasContactErrors = (formData?.contactPersons || []).some(
        cp => !cp?.name?.trim() ||
            (cp.phone && !/^[6-9]\d{9}$/.test(cp.phone)) ||
            (cp.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cp.email))
    );

    const isFormInvalid = Boolean(
        !formData?.name?.trim() ||
        !formData?.drugLicenseNo?.trim() ||
        !formData?.address?.trim() ||
        !formData?.pincode?.trim() ||
        !isPincodeValid ||
        !formData?.gstin?.trim() ||
        !isGstinValid ||
        !formData?.contactPersons ||
        formData.contactPersons.length === 0 ||
        hasContactErrors
    );

    // Search and Filter Logic
    const filteredSuppliers = (data || []).filter((supplier) => {
        const query = searchTerm.toLowerCase().trim();
        const matchesSearch =
            !query ||
            supplier.name?.toLowerCase().includes(query) ||
            supplier.gstin?.toLowerCase().includes(query) ||
            supplier.cin?.toLowerCase().includes(query) ||
            supplier.drugLicenseNo?.toLowerCase().includes(query) ||
            supplier.address?.toLowerCase().includes(query) ||
            supplier.pincode?.includes(query) ||
            (supplier.contactPersons || []).some(
                cp => cp.name?.toLowerCase().includes(query) || cp.phone?.includes(query) || cp.email?.toLowerCase().includes(query)
            );

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && supplier.isActive) ||
            (statusFilter === "inactive" && !supplier.isActive);

        return matchesSearch && matchesStatus;
    });

    return (
        <>
            <PageMeta title="Suppliers | CBO - MANMED" description="Manage Suppliers" />

            <div className="space-y-3.5">
                <PageBreadcrumb
                    pageTitle="Suppliers"
                    subTitle="Manage vendor profiles, tax registration, and primary contact channels"
                    rightAction={
                        hasPermission("supplier.create") && (
                            <Button
                                variant="primary"
                                icon={<FaPlus />}
                                onClick={() => setShowForm(true)}
                            >
                                Add Supplier
                            </Button>
                        )
                    }
                />

                {/* Search and Filters Bar */}
                <TableFilterBar
                    searchValue={searchTerm}
                    onSearchChange={setSearchTerm}
                    searchPlaceholder="Search supplier name, GSTIN, CIN, phone, email, address..."
                    filteredCount={filteredSuppliers.length}
                    totalCount={data.length}
                    itemName="Suppliers"
                    filters={[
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
                                onChange={handleChange}
                                placeholder="Enter GSTIN"
                                required
                                error={formData.gstin && !isGstinValid ? "Invalid GSTIN format (15 characters, e.g. 27ABCDE1234F1Z5)" : undefined}
                            />
                            <FormField
                                label="CIN"
                                name="cin"
                                value={formData.cin}
                                onChange={handleChange}
                                placeholder="Enter CIN"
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
                            error={formData.pincode && !isPincodeValid ? "Pincode must be 6 digits" : undefined}
                        />

                        <div className="border-t pt-4">
                            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                Contact Persons
                            </h3>
                            <div className="overflow-x-auto border border-slate-200 dark:border-slate-600 rounded-md">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-slate-50 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium">
                                        <tr>
                                            <th className="px-3 py-2 border-b dark:border-slate-600">Name *</th>
                                            <th className="px-3 py-2 border-b dark:border-slate-600">Phone</th>
                                            <th className="px-3 py-2 border-b dark:border-slate-600">Email</th>
                                            <th className="px-3 py-2 border-b dark:border-slate-600 w-24 text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 dark:divide-slate-600 bg-white dark:bg-slate-800">
                                        {(formData.contactPersons || []).map((contact, index) => {
                                            const phoneError = contact.phone && !/^[6-9]\d{9}$/.test(contact.phone)
                                                ? "Must be 10 digits starting with 6-9"
                                                : "";
                                            const emailError = contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)
                                                ? "Invalid email address format"
                                                : "";
                                            const nameError = (contact.phone || contact.email) && !contact?.name?.trim()
                                                ? "Name is required"
                                                : "";

                                            return (
                                                <tr key={index} className="align-top">
                                                    <td className="p-2">
                                                        <input
                                                            type="text"
                                                            placeholder="Contact Name"
                                                            value={contact.name}
                                                            onChange={(e) => handleContactChange(index, "name", e.target.value)}
                                                            className={`w-full px-2 py-1.5 border rounded bg-white dark:bg-slate-700 dark:text-white text-xs focus:outline-none focus:ring-2 ${
                                                                nameError
                                                                    ? "border-rose-500 dark:border-rose-500 focus:ring-rose-500/20"
                                                                    : "border-slate-300 dark:border-slate-600 focus:ring-blue-500"
                                                            }`}
                                                        />
                                                        {nameError && (
                                                            <p className="mt-1 text-[11px] text-rose-500 font-medium">
                                                                {nameError}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="p-2">
                                                        <input
                                                            type="text"
                                                            placeholder="10-digit Phone"
                                                            maxLength={10}
                                                            value={contact.phone || ""}
                                                            onChange={(e) => {
                                                                const numeric = e.target.value.replace(/\D/g, "").slice(0, 10);
                                                                handleContactChange(index, "phone", numeric);
                                                            }}
                                                            className={`w-full px-2 py-1.5 border rounded bg-white dark:bg-slate-700 dark:text-white text-xs focus:outline-none focus:ring-2 ${
                                                                phoneError
                                                                    ? "border-rose-500 dark:border-rose-500 focus:ring-rose-500/20"
                                                                    : "border-slate-300 dark:border-slate-600 focus:ring-blue-500"
                                                            }`}
                                                        />
                                                        {phoneError && (
                                                            <p className="mt-1 text-[11px] text-rose-500 font-medium">
                                                                {phoneError}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="p-2">
                                                        <input
                                                            type="email"
                                                            placeholder="email@example.com"
                                                            value={contact.email || ""}
                                                            onChange={(e) => handleContactChange(index, "email", e.target.value)}
                                                            className={`w-full px-2 py-1.5 border rounded bg-white dark:bg-slate-700 dark:text-white text-xs focus:outline-none focus:ring-2 ${
                                                                emailError
                                                                    ? "border-rose-500 dark:border-rose-500 focus:ring-rose-500/20"
                                                                    : "border-slate-300 dark:border-slate-600 focus:ring-blue-500"
                                                            }`}
                                                        />
                                                        {emailError && (
                                                            <p className="mt-1 text-[11px] text-rose-500 font-medium">
                                                                {emailError}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="p-2 text-center">
                                                        <div className="flex items-center justify-center gap-2 pt-1">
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
                                            );
                                        })}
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
                                disabled={isFormInvalid}
                                className={`px-4 py-1.5 text-sm font-medium rounded-md shadow-sm transition-all ${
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
                <DataTable
                    data={filteredSuppliers}
                    columns={columns}
                    loading={loading}
                    onEdit={hasPermission("supplier.update") ? handleEdit : undefined}
                    onDelete={hasPermission("supplier.delete") ? handleDelete : undefined}
                    onToggleStatus={hasPermission("supplier.update") ? handleToggleStatus : undefined}
                />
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
