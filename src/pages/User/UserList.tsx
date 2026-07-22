import { useState, useEffect } from "react";
import { FaPlus, FaFlask, FaEye, FaEyeSlash } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import DataTable from "../../components/common/DataTable";
import CollapsibleForm from "../../components/common/CollapsibleForm";
import FormField from "../../components/common/FormField";
import ConfirmModal from "../../components/common/ConfirmModal";
import { useCrud } from "../../hooks/useCrud";
import { usePermission } from "../../context/PermissionContext";
import { useToastContext } from "../../context/ToastContext/ToastContext";
import axios from "axios";
import { BACKEND_URL } from "../../helper/BaseUrl";
import { getCachedList, setCachedList } from "../../helper/sessionCache";
import Cookies from "js-cookie";

interface Warehouse {
    _id: string;
    name: string;
}

interface Role {
    _id: string;
    name: string;
}

interface User {
    _id: string;
    name: string;
    email: string;
    mobileNo: string;
    role: Role | string; // Can be populated object or string
    isActive: boolean;
    assignedWarehouse?: Warehouse | null; // Populated object or ID
    createdAt: string;
}

export default function UserList() {
    const { hasPermission } = usePermission();
    const { notifySuccess, notifyError } = useToastContext();
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [availableRoles, setAvailableRoles] = useState<Array<{ value: string; label: string }>>([]);

    // Role Visibility State
    const [currentUserRole, setCurrentUserRole] = useState<string>("");
    const [currentUserWarehouseId, setCurrentUserWarehouseId] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        mobileNo: "",
        password: "",
        role: "",
        assignedWarehouse: "", // ID string
        isActive: true
    });

    // Modal state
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

    const { data, loading, fetchAll, create, update, remove } = useCrud<User>({
        endpoint: "users",
        onSuccess: (message) => notifySuccess(message),
        onError: (error) => notifyError(error)
    });

    useEffect(() => {
        if (hasPermission("user.read")) {
            fetchAll();
        }
        fetchWarehouses();
        fetchRoles();
        // Get Current User Role
        const role = Cookies.get("CBO-Role") || "";
        setCurrentUserRole(role);

        // Get Current User Warehouse
        const whCookie = Cookies.get("CBO-AssignedWarehouse");
        if (whCookie) {
            try {
                // Cookie stores JSON string of warehouse object or direct ID
                const parsed = JSON.parse(whCookie);
                setCurrentUserWarehouseId(parsed._id || parsed);
            } catch (e) {
                // If not JSON, assume it's the ID string
                setCurrentUserWarehouseId(whCookie);
            }
        }
    }, [hasPermission]);

    const fetchWarehouses = async () => {
        const cached = getCachedList("warehouses_minimal");
        if (cached) {
            setWarehouses(cached);
            return;
        }

        try {
            const token = Cookies.get("CBO-Token");
            const res = await axios.get(`${BACKEND_URL}/warehouses?minimal=true`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const whs = res.data.data || res.data || [];
            setCachedList("warehouses_minimal", whs);
            setWarehouses(whs);
        } catch (error) {
            console.error("Failed to fetch warehouses", error);
        }
    };

    const fetchRoles = async () => {
        const cached = getCachedList("roles_list");
        if (cached) {
            setAvailableRoles(cached);
            return;
        }

        try {
            const token = Cookies.get("CBO-Token");
            const res = await axios.get(`${BACKEND_URL}/roles`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const roles = res.data || [];
            // Convert roles to dropdown format
            const roleOptions = roles.map((role: any) => ({
                value: role.name,
                label: role.name.replace(/_/g, " ")
            }));
            setCachedList("roles_list", roleOptions);
            setAvailableRoles(roleOptions);
        } catch (error) {
            console.error("Failed to fetch roles", error);
        }
    };

    // Protect the page
    if (!hasPermission("user.read")) {
        return (
            <div className="flex items-center justify-center h-[50vh] text-slate-500 dark:text-slate-400">
                You do not have permission to view this page.
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload: any = { ...formData };

            // Auto-inject Warehouse for non-SUPER_ADMIN creators
            if (currentUserRole !== "SUPER_ADMIN") {
                if (!currentUserWarehouseId) {
                    notifyError("You are not assigned to a warehouse. Cannot create/edit users.");
                    return;
                }
                payload.assignedWarehouse = currentUserWarehouseId;
            }

            // Validation: Warehouse is mandatory for non-SUPER_ADMIN (Target Role)
            if (payload.role !== "SUPER_ADMIN" && !payload.assignedWarehouse) {
                notifyError("Assigned Warehouse is required for this role.");
                return;
            }

            if (!payload.assignedWarehouse) {
                delete payload.assignedWarehouse;
            }

            if (editingId) {
                if (!payload.password) {
                    delete payload.password;
                }
                await update(editingId, payload);
            } else {
                await create(payload);
            }
            handleCloseForm();
        } catch (error) {
            // Error handled by useCrud hook
        }
    };

    const handleEdit = (user: User) => {
        setEditingId(user._id);
        const whId = user.assignedWarehouse ? (typeof user.assignedWarehouse === 'object' ? user.assignedWarehouse._id : user.assignedWarehouse) : "";
        const roleName = typeof user.role === 'string' ? user.role : user.role.name;
        setFormData({
            name: user.name,
            email: user.email,
            mobileNo: user.mobileNo,
            password: "",
            role: roleName,
            assignedWarehouse: whId || "",
            isActive: user.isActive
        });
        setShowForm(true);
    };

    const handleDelete = (user: User) => {
        setConfirmModal({
            isOpen: true,
            title: "Delete User",
            message: `Are you sure you want to delete "${user.name}"? This action cannot be undone.`,
            type: "danger",
            onConfirm: async () => {
                await remove(user._id);
            }
        });
    };

    const handleToggleStatus = (user: User) => {
        const action = user.isActive ? "deactivate" : "activate";
        setConfirmModal({
            isOpen: true,
            title: `${action.charAt(0).toUpperCase() + action.slice(1)} User`,
            message: `Are you sure you want to ${action} "${user.name}"?`,
            type: "warning",
            onConfirm: async () => {
                await update(user._id, { isActive: !user.isActive });
            }
        });
    };

    // DEV ONLY - Fill form with sample data
    const fillSampleData = () => {
        setFormData({
            name: "John Doe",
            email: "john.doe@example.com",
            mobileNo: "9876543210",
            password: "Password@123",
            role: "SALES_USER",
            assignedWarehouse: "",
            isActive: true
        });
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingId(null);
        setShowPassword(false);
        setFormData({
            name: "",
            email: "",
            mobileNo: "",
            password: "",
            role: "",
            assignedWarehouse: "",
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
        { key: "name", header: "Name", className: "font-medium text-slate-900 dark:text-white" },
        {
            key: "email",
            header: "Email",
            render: (u: User) => (
                <span title={u.email}>
                    {u.email.length > 20 ? u.email.substring(0, 20) + "..." : u.email}
                </span>
            )
        },
        { key: "mobileNo", header: "Mobile" },
        {
            key: "role",
            header: "Role",
            render: (u: User) => {
                const roleName = typeof u.role === 'string' ? u.role : u.role.name;
                return (
                    <span className="px-2 py-1 rounded-md text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {roleName.replace(/_/g, " ")}
                    </span>
                );
            }
        },
        {
            key: "assignedWarehouse",
            header: "Warehouse",
            render: (u: User) => {
                const whName = u.assignedWarehouse ? u.assignedWarehouse.name : "-";
                return (
                    <span title={whName}>
                        {whName.length > 20 ? whName.substring(0, 20) + "..." : whName}
                    </span>
                );
            }
        },
        {
            key: "isActive",
            header: "Status",
            render: (u: User) => (
                <span className={`px-2 py-1 rounded-full text-xs ${u.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}>
                    {u.isActive ? "Active" : "Inactive"}
                </span>
            )
        }
    ];

    // Hierarchy Logic
    const isSuperAdmin = currentUserRole === "SUPER_ADMIN";

    // Filter Data: 
    // SUPER_ADMIN sees all.
    // ADMIN sees only roles below ADMIN (PURCHASE, SALES, VIEWER).
    // Others see roles below ADMIN (or restrict further if needed, but assuming they don't access this).
    const filteredData = data.filter(u => {
        const userRole = typeof u.role === 'string' ? u.role : u.role.name;
        if (isSuperAdmin) return true;
        if (currentUserRole === "ADMIN") {
            return userRole !== "SUPER_ADMIN" && userRole !== "ADMIN";
        }
        // Fallback for others (e.g. Purchase User with read permission? - Hide Admins/Super)
        return userRole !== "SUPER_ADMIN" && userRole !== "ADMIN";
    });

    // Filter Role Options for Dropdown:
    // SUPER_ADMIN can create all.
    // ADMIN can create only roles below ADMIN.
    const roleOptions = availableRoles.filter(opt => {
        if (isSuperAdmin) return true;
        if (currentUserRole === "ADMIN") {
            // Admin cannot create Super Admin OR Admin
            return opt.value !== "SUPER_ADMIN" && opt.value !== "ADMIN";
        }
        // Others (if they have create permission)
        return opt.value !== "SUPER_ADMIN" && opt.value !== "ADMIN";
    });

    return (
        <>
            <PageMeta title="Users | CBO - MANMED" description="Manage User Accounts" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-200">
                            User Accounts
                        </h1>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            Manage users and assign warehouses
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {hasPermission("user.create") && (
                            <button
                                onClick={() => setShowForm(true)}
                                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm hover:shadow transition-all"
                            >
                                <FaPlus />
                                Add User
                            </button>
                        )}
                        {hasPermission("user.create") && (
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

                <CollapsibleForm
                    isOpen={showForm}
                    onClose={handleCloseForm}
                    title={editingId ? "Edit User" : "Create New User"}
                >
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FormField
                                label="Full Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="John Doe"
                            />
                            <FormField
                                label="Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="john@example.com"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FormField
                                label="Mobile Number"
                                name="mobileNo"
                                value={formData.mobileNo}
                                onChange={handleChange}
                                required
                                placeholder="9876543210"
                                maxLength={10}
                            />
                            <FormField
                                label="Role"
                                name="role"
                                type="select"
                                value={formData.role}
                                onChange={handleChange}
                                required
                                options={roleOptions}
                            />
                        </div>

                        {/* Assigned Warehouse Selection - Only visible to SUPER_ADMIN */}
                        {currentUserRole === "SUPER_ADMIN" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <FormField
                                    label="Assigned Warehouse"
                                    name="assignedWarehouse"
                                    type="select"
                                    value={formData.assignedWarehouse}
                                    onChange={handleChange}
                                    placeholder="Select Warehouse"
                                    required={formData.role !== "SUPER_ADMIN"}
                                    options={[
                                        ...warehouses.map(w => ({ value: w._id, label: w.name }))
                                    ]}
                                />
                            </div>
                        )}

                        <div className="relative">
                            <FormField
                                label={editingId ? "Password (leave blank to keep current)" : "Password"}
                                name="password"
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={handleChange}
                                required={!editingId}
                                placeholder="Enter strong password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-8 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                            >
                                {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                            </button>
                        </div>

                        {editingId && (
                            <div className="text-xs text-slate-500 dark:text-slate-400 -mt-2">
                                Leave password blank to keep the current password
                            </div>
                        )}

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
                                {editingId ? "Update User" : "Create User"}
                            </button>
                        </div>
                    </form>
                </CollapsibleForm>

                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                    <DataTable
                        data={filteredData}
                        columns={columns}
                        loading={loading}
                        onEdit={hasPermission("user.update") ? handleEdit : undefined}
                        onDelete={hasPermission("user.delete") ? handleDelete : undefined}
                        onToggleStatus={hasPermission("user.update") ? handleToggleStatus : undefined}
                    />
                </div>
            </div>

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                type={confirmModal.type}
                confirmText={confirmModal.type === "danger" ? "Delete" : "Confirm"}
            />
        </>
    );
}
