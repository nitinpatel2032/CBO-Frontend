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
import Button from "@/components/common/Button";
import SearchableSelect from "@/components/common/SearchableSelect";
import { INDIAN_BANKS } from "@/constants/banks";

import TableFilterBar from "../../components/common/TableFilterBar";

interface Warehouse {
    _id: string;
    name: string;
    address?: string;
    pincode?: string;
    phone?: string;
    email?: string;
    gstin?: string;
    dlNo1?: string;
    dlNo2?: string;
    cin?: string;
    bankDetails?: {
        accountName?: string;
        beneficiary: string;
        bankName: string;
        accountNo: string;
        ifsc: string;
        branch: string;
        isDefault: boolean;
    }[];
    isActive: boolean;
    createdAt: string;
}

export default function WarehouseList() {
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [currentUserRole, setCurrentUserRole] = useState<string>("");
    const [currentUserWarehouseId, setCurrentUserWarehouseId] = useState<string>("");

    // Search and Filter States
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [formData, setFormData] = useState({
        name: "",
        address: "",
        pincode: "",
        phone: "",
        email: "",
        gstin: "",
        dlNo1: "",
        dlNo2: "",
        cin: "",
        bankDetails: [{
            accountName: "Current Account",
            beneficiary: "",
            bankName: "",
            accountNo: "",
            ifsc: "",
            branch: "",
            isDefault: true
        }] as { accountName?: string; beneficiary: string; bankName: string; accountNo: string; ifsc: string; branch: string; isDefault: boolean }[],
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

    const { data, loading, fetchAll, create, update, remove } = useCrud<Warehouse>({
        endpoint: "warehouses",
        onSuccess: (message) => showToast(message, "success"),
        onError: (error) => showToast(error, "error")
    });

    const { hasPermission } = usePermission();

    useEffect(() => {
        fetchAll();
        
        // Get User Role & Assigned Warehouse
        const role = Cookies.get(STORAGE_KEYS.ROLE);
        if (role) setCurrentUserRole(role);

        const whCookie = Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
        if (whCookie) {
            try {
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

    const handleEdit = (warehouse: Warehouse) => {
        setEditingId(warehouse._id);
        setFormData({
            name: warehouse.name,
            address: warehouse.address || "",
            pincode: warehouse.pincode || "",
            phone: warehouse.phone || "",
            email: warehouse.email || "",
            gstin: warehouse.gstin || "",
            dlNo1: warehouse.dlNo1 || "",
            dlNo2: warehouse.dlNo2 || "",
            cin: warehouse.cin || "",
            bankDetails: (warehouse.bankDetails && warehouse.bankDetails.length > 0)
                ? warehouse.bankDetails.map(b => ({
                    accountName: b.accountName || "Current Account",
                    beneficiary: b.beneficiary || "",
                    bankName: b.bankName || "",
                    accountNo: b.accountNo || "",
                    ifsc: b.ifsc || "",
                    branch: b.branch || "",
                    isDefault: b.isDefault ?? false
                }))
                : [{ accountName: "Current Account", beneficiary: "", bankName: "", accountNo: "", ifsc: "", branch: "", isDefault: true }],
            isActive: warehouse.isActive
        });
        setShowForm(true);
    };

    const handleDelete = (warehouse: Warehouse) => {
        setConfirmModal({
            isOpen: true,
            title: "Delete Warehouse",
            message: `Are you sure you want to delete "${warehouse.name}"? This action cannot be undone.`,
            type: "danger",
            onConfirm: async () => {
                await remove(warehouse._id);
            }
        });
    };

    const handleToggleStatus = (warehouse: Warehouse) => {
        const action = warehouse.isActive ? "deactivate" : "activate";
        setConfirmModal({
            isOpen: true,
            title: `${action.charAt(0).toUpperCase() + action.slice(1)} Warehouse`,
            message: `Are you sure you want to ${action} "${warehouse.name}"?`,
            type: "warning",
            onConfirm: async () => {
                await update(warehouse._id, { isActive: !warehouse.isActive });
            }
        });
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData({
            name: "",
            address: "",
            pincode: "",
            phone: "",
            email: "",
            gstin: "",
            dlNo1: "",
            dlNo2: "",
            cin: "",
            bankDetails: [{
                accountName: "Current Account",
                beneficiary: "",
                bankName: "",
                accountNo: "",
                ifsc: "",
                branch: "",
                isDefault: true
            }],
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

    const isGstinValid = !formData.gstin || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gstin);
    const isPincodeValid = !formData.pincode || formData.pincode.length === 6;
    const isEmailValid = !formData.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);

    const hasBankErrors = (formData?.bankDetails || []).some(
        b => (b?.ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(b.ifsc.toUpperCase()))
    );

    const isFormInvalid = Boolean(
        !formData?.name?.trim() ||
        !formData?.address?.trim() ||
        !formData?.pincode?.trim() ||
        !isPincodeValid ||
        !formData?.gstin?.trim() ||
        !isGstinValid ||
        !formData?.cin?.trim() ||
        !formData?.dlNo1?.trim() ||
        !formData?.dlNo2?.trim() ||
        !isEmailValid ||
        hasBankErrors
    );

    const columns = [
        {
            key: "name",
            header: "Warehouse Name",
            className: "w-1/2 min-w-[200px]",
            render: (w: Warehouse) => (
                <div>
                    <span title={w.name} className="font-semibold text-slate-900 dark:text-white block cursor-help">
                        {w.name && w.name.length > 25 ? `${w.name.slice(0, 25)}...` : (w.name || "-")}
                    </span>
                    {(w.phone || w.gstin) && (
                        <span className="text-[11px] text-slate-400 font-mono">
                            {[w.phone && `📞 ${w.phone}`, w.gstin && `GST: ${w.gstin}`].filter(Boolean).join(" • ")}
                        </span>
                    )}
                </div>
            )
        },
        {
            key: "address",
            header: "Address & Location",
            className: "w-1/2 min-w-[250px]",
            render: (w: Warehouse) => (
                <div>
                    <span title={w.address} className="text-slate-700 dark:text-slate-300 block cursor-help">
                        {w.address && w.address.length > 25 ? `${w.address.slice(0, 25)}...` : (w.address || "-")}
                    </span>
                    {w.pincode && <span className="text-[11px] text-slate-400 font-medium">PIN: {w.pincode}</span>}
                </div>
            )
        }
    ];

    const baseWarehouses = currentUserRole === "SUPER_ADMIN" ? data : data.filter(w => w._id === currentUserWarehouseId);
    const filteredWarehouses = (baseWarehouses || []).filter((w) => {
        const query = searchTerm.toLowerCase().trim();
        const matchesSearch =
            !query ||
            w.name?.toLowerCase().includes(query) ||
            w.address?.toLowerCase().includes(query) ||
            w.pincode?.includes(query) ||
            w.phone?.includes(query) ||
            w.email?.toLowerCase().includes(query) ||
            w.gstin?.toLowerCase().includes(query) ||
            w.cin?.toLowerCase().includes(query) ||
            w.dlNo1?.toLowerCase().includes(query) ||
            w.dlNo2?.toLowerCase().includes(query);

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && w.isActive) ||
            (statusFilter === "inactive" && !w.isActive);

        return matchesSearch && matchesStatus;
    });

    return (
        <>
            <PageMeta title="Warehouses | CBO - MANMED" description="Manage Warehouses" />

            <div className="space-y-3.5">
                <PageBreadcrumb
                    pageTitle="Warehouses"
                    subTitle="Manage warehouse locations, licenses, and bank account settings"
                    rightAction={
                        hasPermission("warehouse.create") && (
                            <Button
                                variant="primary"
                                icon={<FaPlus />}
                                onClick={() => setShowForm(true)}
                            >
                                Add Warehouse
                            </Button>
                        )
                    }
                />

                {/* Search and Filters Bar */}
                <TableFilterBar
                    searchValue={searchTerm}
                    onSearchChange={setSearchTerm}
                    searchPlaceholder="Search warehouse name, address, GSTIN, CIN, phone..."
                    filteredCount={filteredWarehouses.length}
                    totalCount={baseWarehouses.length}
                    itemName="Warehouses"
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
                    title={editingId ? "Edit Warehouse" : "Add Warehouse"}
                >
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-1 gap-3">
                            <FormField
                                label="Warehouse Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Main Warehouse"
                            />
                        </div>

                        {/* Additional Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FormField
                                label="GSTIN"
                                name="gstin"
                                value={formData.gstin}
                                onChange={handleChange}
                                placeholder="GSTIN"
                                required
                                error={formData.gstin && !isGstinValid ? "Invalid GSTIN format (15 characters, e.g. 27ABCDE1234F1Z5)" : undefined}
                            />
                            <FormField
                                label="CIN"
                                name="cin"
                                value={formData.cin}
                                onChange={handleChange}
                                placeholder="CIN"
                                required
                            />
                            <FormField
                                label="DL No. 1"
                                name="dlNo1"
                                value={formData.dlNo1}
                                onChange={handleChange}
                                placeholder="Drug Licence 1"
                                required
                            />
                            <FormField
                                label="DL No. 2"
                                name="dlNo2"
                                value={formData.dlNo2}
                                onChange={handleChange}
                                placeholder="Drug Licence 2"
                                required
                            />
                        </div>

                        <FormField
                            label="Address"
                            name="address"
                            type="textarea"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder="Enter warehouse address"
                            rows={2}
                            required
                        />

                        {/* Contact Details */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
                            <FormField
                                label="Phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Enter phone number(s)"
                            />
                            <FormField
                                label="Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter email address"
                                error={formData.email && !isEmailValid ? "Invalid email address format" : undefined}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-1 gap-3">
                            {/* Bank Details Section */}
                            <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 mt-4">
                                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex justify-between items-center">
                                    Bank Details
                                    <button
                                        type="button"
                                        onClick={() => setFormData(prev => ({
                                            ...prev,
                                            bankDetails: [...prev.bankDetails, { accountName: "Current Account", beneficiary: "", bankName: "", accountNo: "", ifsc: "", branch: "", isDefault: false }]
                                        }))}
                                        className="text-blue-600 hover:text-blue-800 text-xs flex items-center gap-1"
                                    >
                                        <FaPlus size={10} /> Add Account
                                    </button>
                                </h3>

                                <div className="space-y-4">
                                    {formData.bankDetails.map((bank, index) => {
                                        const ifscError = bank.ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bank.ifsc.toUpperCase())
                                            ? "Invalid IFSC format (e.g. HDFC0001234)"
                                            : undefined;

                                        return (
                                            <div key={index} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-sm relative pt-8">
                                                <div className="absolute top-2 right-2 flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const newBanks = formData.bankDetails.map((b, i) => ({ ...b, isDefault: i === index }));
                                                            setFormData(prev => ({ ...prev, bankDetails: newBanks }));
                                                        }}
                                                        className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase ${bank.isDefault
                                                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                            : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-700"}`}
                                                    >
                                                        {bank.isDefault ? "Default" : "Set Default"}
                                                    </button>
                                                    {formData.bankDetails.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const newBanks = formData.bankDetails.filter((_, i) => i !== index);
                                                                setFormData(prev => ({ ...prev, bankDetails: newBanks }));
                                                            }}
                                                            className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"
                                                        >
                                                            <FaTrash size={12} />
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="space-y-3">
                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                        <FormField
                                                            label="Account Type"
                                                            name={`accountName-${index}`}
                                                            type="select"
                                                            value={bank.accountName}
                                                            options={[
                                                                { value: "Current Account", label: "Current Account" },
                                                                { value: "Savings Account", label: "Savings Account" },
                                                            ]}
                                                            onChange={(e) => {
                                                                const newBanks = [...formData.bankDetails];
                                                                newBanks[index].accountName = e.target.value;
                                                                setFormData(prev => ({ ...prev, bankDetails: newBanks }));
                                                            }}
                                                        />
                                                        <FormField
                                                            label="A/c No."
                                                            name={`accountNo-${index}`}
                                                            value={bank.accountNo}
                                                            onChange={(e) => {
                                                                const newBanks = [...formData.bankDetails];
                                                                newBanks[index].accountNo = e.target.value;
                                                                setFormData(prev => ({ ...prev, bankDetails: newBanks }));
                                                            }}
                                                        />
                                                        <FormField
                                                            label="IFSC"
                                                            name={`ifsc-${index}`}
                                                            value={bank.ifsc}
                                                            error={ifscError}
                                                            onChange={(e) => {
                                                                const newBanks = [...formData.bankDetails];
                                                                newBanks[index].ifsc = e.target.value.toUpperCase();
                                                                setFormData(prev => ({ ...prev, bankDetails: newBanks }));
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        <FormField
                                                            label="Beneficiary"
                                                            name={`beneficiary-${index}`}
                                                            value={bank.beneficiary}
                                                            onChange={(e) => {
                                                                const newBanks = [...formData.bankDetails];
                                                                newBanks[index].beneficiary = e.target.value;
                                                                setFormData(prev => ({ ...prev, bankDetails: newBanks }));
                                                            }}
                                                        />
                                                        <SearchableSelect
                                                            label="Bank Name"
                                                            value={bank.bankName}
                                                            options={INDIAN_BANKS}
                                                            allowCustom={true}
                                                            placeholder="Select or search bank..."
                                                            onChange={(val) => {
                                                                const newBanks = [...formData.bankDetails];
                                                                newBanks[index].bankName = val;
                                                                setFormData(prev => ({ ...prev, bankDetails: newBanks }));
                                                            }}
                                                        />
                                                    </div>
                                                    <FormField
                                                        label="Branch/Address"
                                                        name={`branch-${index}`}
                                                        value={bank.branch}
                                                        onChange={(e) => {
                                                            const newBanks = [...formData.bankDetails];
                                                            newBanks[index].branch = e.target.value;
                                                            setFormData(prev => ({ ...prev, bankDetails: newBanks }));
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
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
                    data={filteredWarehouses}
                    columns={columns}
                    loading={loading}
                    onEdit={hasPermission("warehouse.update") ? handleEdit : undefined}
                    onDelete={hasPermission("warehouse.delete") ? handleDelete : undefined}
                    onToggleStatus={hasPermission("warehouse.update") ? handleToggleStatus : undefined}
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
