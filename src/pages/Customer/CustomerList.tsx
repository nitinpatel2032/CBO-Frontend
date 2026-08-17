import { STORAGE_KEYS } from "@/constants";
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


import Cookies from "js-cookie";
import { invalidateListCache } from "@/utils/sessionCache";
import Button from "@/components/common/Button";

import TableFilterBar from "../../components/common/TableFilterBar";

interface Customer {
    _id: string;
    name: string;
    gstin?: string;
    panNo?: string;
    drugLicenseNo?: string;
    address: string;
    pincode: string;
    contactPersons: { name: string; phone?: string; email?: string }[];
    warehouseId?: string | { _id: string; name: string };
    isActive: boolean;
}

interface Warehouse {
    _id: string;
    name: string;
}

export default function CustomerList() {
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [currentUserRole, setCurrentUserRole] = useState<string>("");
    const [currentUserWarehouseId, setCurrentUserWarehouseId] = useState<string>("");

    // Search and Filter States
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [formData, setFormData] = useState({
        name: "",
        gstin: "",
        panNo: "",
        drugLicenseNo: "",
        address: "",
        pincode: "",
        warehouseId: "",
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

    const { data, loading, fetchAll, create, update, remove } = useCrud<Customer>({
        endpoint: "customers",
        onSuccess: (message) => showToast(message, "success"),
        onError: (error) => showToast(error, "error")
    });

    const { data: warehouses, fetchAll: fetchWarehouses } = useCrud<Warehouse>({
        endpoint: "warehouses"
    });

    const { hasPermission } = usePermission();

    useEffect(() => {
        fetchAll();
        fetchWarehouses();

        // Get User Role & Assigned Warehouse
        const role = Cookies.get(STORAGE_KEYS.ROLE);
        if (role) setCurrentUserRole(role);

        const whCookie = Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
        if (whCookie) {
            try {
                // It might be stored as an object or string
                const parsed = JSON.parse(whCookie);
                setCurrentUserWarehouseId(parsed._id || parsed);
            } catch (e) {
                setCurrentUserWarehouseId(whCookie);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = { ...formData };

            // Auto-inject Warehouse for Non-Super Admin
            if (currentUserRole !== "SUPER_ADMIN") {
                if (!currentUserWarehouseId) {
                    showToast("You are not assigned to a warehouse. Cannot create/edit customers.", "error");
                    return;
                }
                payload.warehouseId = currentUserWarehouseId;
            }

            // Validation
            if (!payload.warehouseId) {
                showToast("Please assign a warehouse.", "error");
                return;
            }

            if (editingId) {
                await update(editingId, payload);
            } else {
                await create(payload);
            }
            invalidateListCache("customers");
            handleCloseForm();
        } catch (error) {
            // Error handled by useCrud hook
        }
    };

    const handleEdit = (customer: Customer) => {
        setEditingId(customer._id);
        const contactPersons = customer.contactPersons && customer.contactPersons.length > 0
            ? customer.contactPersons.map(cp => ({
                name: cp.name,
                phone: cp.phone || "",
                email: cp.email || ""
            }))
            : [{ name: "", phone: "", email: "" }];

        setFormData({
            name: customer.name,
            gstin: customer.gstin || "",
            panNo: customer.panNo || "",
            drugLicenseNo: customer.drugLicenseNo || "",
            address: customer.address,
            pincode: customer.pincode,
            warehouseId: typeof customer.warehouseId === 'object' ? customer.warehouseId?._id : customer.warehouseId || "",
            contactPersons: contactPersons,
            isActive: customer.isActive
        });
        setShowForm(true);
    };

    const handleDelete = (customer: Customer) => {
        setConfirmModal({
            isOpen: true,
            title: "Delete Customer",
            message: `Are you sure you want to delete "${customer.name}"? This action cannot be undone.`,
            type: "danger",
            onConfirm: async () => {
                await remove(customer._id);
            }
        });
    };

    const handleToggleStatus = (customer: Customer) => {
        const action = customer.isActive ? "deactivate" : "activate";
        setConfirmModal({
            isOpen: true,
            title: `${action.charAt(0).toUpperCase() + action.slice(1)} Customer`,
            message: `Are you sure you want to ${action} "${customer.name}"?`,
            type: "warning",
            onConfirm: async () => {
                await update(customer._id, { isActive: !customer.isActive });
            }
        });
    };



    const handleCloseForm = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData({
            name: "",
            gstin: "",
            panNo: "",
            drugLicenseNo: "",
            address: "",
            pincode: "",
            warehouseId: "",
            contactPersons: [{ name: "", phone: "", email: "" }],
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

    const handleContactChange = (index: number, field: keyof typeof formData.contactPersons[0], value: string) => {
        const newContacts = [...formData.contactPersons];
        newContacts[index] = { ...newContacts[index], [field]: value };
        setFormData(prev => ({ ...prev, contactPersons: newContacts }));
    };

    const columns = [
        {
            key: "name",
            header: "Name",
            render: (c: Customer) => (
                <span title={c.name} className="font-semibold text-slate-900 dark:text-white cursor-help">
                    {c.name && c.name.length > 25 ? `${c.name.slice(0, 25)}...` : (c.name || "-")}
                </span>
            )
        },
        {
            key: "contactPersons",
            header: "Contact Person",
            render: (c: Customer) => {
                const contactName = c.contactPersons?.[0]?.name || "-";
                return (
                    <div>
                        <span title={contactName} className="font-medium block cursor-help">
                            {contactName.length > 25 ? `${contactName.slice(0, 25)}...` : contactName}
                        </span>
                        {c.contactPersons?.[0]?.phone && (
                            <span className="text-[11px] text-slate-400 font-mono">📞 {c.contactPersons[0].phone}</span>
                        )}
                    </div>
                );
            }
        },
        {
            key: "address",
            header: "Address",
            render: (c: Customer) => (
                <span title={c.address} className="text-slate-700 dark:text-slate-300 cursor-help">
                    {c.address && c.address.length > 25 ? `${c.address.slice(0, 25)}...` : (c.address || "-")}
                </span>
            )
        },
        ...(currentUserRole === "SUPER_ADMIN" ? [{
            key: "warehouse",
            header: "Warehouse",
            render: (c: Customer) => {
                const whName = typeof c.warehouseId === 'object' ? c.warehouseId?.name : "-";
                return (
                    <span title={whName} className={whName && whName.length > 25 ? "cursor-help" : ""}>
                        {whName && whName.length > 25 ? `${whName.slice(0, 25)}...` : whName}
                    </span>
                );
            }
        }] : [])
    ];

    const isGstinValid = !formData?.gstin || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gstin);
    const isPincodeValid = !formData?.pincode || formData.pincode.length === 6;

    const hasContactErrors = (formData?.contactPersons || []).some(
        cp => !cp?.name?.trim() ||
            (cp.phone && !/^[6-9]\d{9}$/.test(cp.phone)) ||
            (cp.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cp.email))
    );

    const isFormInvalid = Boolean(
        !formData?.name?.trim() ||
        !formData?.address?.trim() ||
        !formData?.pincode?.trim() ||
        !isPincodeValid ||
        (formData?.gstin && !isGstinValid) ||
        (currentUserRole === "SUPER_ADMIN" && !formData?.warehouseId) ||
        !formData?.contactPersons ||
        formData.contactPersons.length === 0 ||
        hasContactErrors
    );

    // Search and Filter Logic
    const filteredCustomers = (data || []).filter((customer) => {
        const query = searchTerm.toLowerCase().trim();
        const matchesSearch =
            !query ||
            customer.name?.toLowerCase().includes(query) ||
            customer.gstin?.toLowerCase().includes(query) ||
            customer.panNo?.toLowerCase().includes(query) ||
            customer.drugLicenseNo?.toLowerCase().includes(query) ||
            customer.address?.toLowerCase().includes(query) ||
            customer.pincode?.includes(query) ||
            (customer.contactPersons || []).some(
                cp => cp.name?.toLowerCase().includes(query) || cp.phone?.includes(query) || cp.email?.toLowerCase().includes(query)
            );

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && customer.isActive) ||
            (statusFilter === "inactive" && !customer.isActive);

        return matchesSearch && matchesStatus;
    });

    return (
        <>
            <PageMeta title="Customers | CBO - MANMED" description="Manage Customers" />

            <div className="space-y-3.5">
                <PageBreadcrumb
                    pageTitle="Customers"
                    subTitle="Manage customer records, contact information, and billing defaults"
                    rightAction={
                        hasPermission("customer.create") && (
                            <Button
                                variant="primary"
                                icon={<FaPlus />}
                                onClick={() => setShowForm(true)}
                            >
                                Add Customer
                            </Button>
                        )
                    }
                />

                {/* Search and Filters Bar */}
                <TableFilterBar
                    searchValue={searchTerm}
                    onSearchChange={setSearchTerm}
                    searchPlaceholder="Search customer name, GSTIN, phone, email, address..."
                    filteredCount={filteredCustomers.length}
                    totalCount={data.length}
                    itemName="Customers"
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
                    title={editingId ? "Edit Customer" : "Add Customer"}
                >
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {currentUserRole === "SUPER_ADMIN" && (
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                                        Assigned Warehouse <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        name="warehouseId"
                                        value={formData.warehouseId}
                                        onChange={handleChange}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    >
                                        <option value="">Select Warehouse</option>
                                        {warehouses.map(w => (
                                            <option key={w._id} value={w._id}>{w.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <FormField
                                label="Customer Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Enter customer name"
                            />
                            <FormField
                                label="GSTIN"
                                name="gstin"
                                value={formData.gstin}
                                onChange={(e) => setFormData(prev => ({ ...prev, gstin: e.target.value.toUpperCase() }))}
                                placeholder="Enter GSTIN"
                                error={formData.gstin && !isGstinValid ? "Invalid GSTIN format (15 characters, e.g. 27ABCDE1234F1Z5)" : undefined}
                            />
                            <FormField
                                label="PAN"
                                name="panNo"
                                value={formData.panNo}
                                onChange={(e) => setFormData(prev => ({ ...prev, panNo: e.target.value.toUpperCase() }))}
                                placeholder="Enter PAN"
                            />
                            <FormField
                                label="Drug License No"
                                name="drugLicenseNo"
                                value={formData.drugLicenseNo}
                                onChange={handleChange}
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
                            placeholder="Enter customer address"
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
                    data={filteredCustomers}
                    columns={columns}
                    loading={loading}
                    onEdit={hasPermission("customer.update") ? handleEdit : undefined}
                    onDelete={hasPermission("customer.delete") ? handleDelete : undefined}
                    onToggleStatus={hasPermission("customer.update") ? handleToggleStatus : undefined}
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
