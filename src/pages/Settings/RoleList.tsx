import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { FaPlus } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import DataTable from "../../components/common/DataTable";
import CollapsibleForm from "../../components/common/CollapsibleForm";
import FormField from "../../components/common/FormField";
import ConfirmModal from "../../components/common/ConfirmModal";
import { BACKEND_URL } from "../../helper/BaseUrl";
import { usePermission } from "../../context/PermissionContext";
import { useToastContext } from "../../context/ToastContext/ToastContext"; // Import ToastContext

interface Role {
    _id: string;
    name: string;
    description: string;
    permissions: string[];
    isSystem: boolean;
}

export default function RoleList() {
    const { notifySuccess, notifyError } = useToastContext(); // Use Context
    const { hasPermission } = usePermission();
    const [roles, setRoles] = useState<Role[]>([]);
    const [allPermissions, setAllPermissions] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    // Form State
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        permissions: [] as string[]
    });

    // Modal state
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        onConfirm: () => void;
    }>({
        isOpen: false,
        title: "",
        message: "",
        onConfirm: () => { }
    });

    // Role hierarchy (higher number = higher privilege)
    const roleHierarchy: Record<string, number> = {
        "SUPER_ADMIN": 100,
        "ADMIN": 90,
        "PURCHASE_USER": 50,
        "SALES_USER": 50,
        "VIEWER": 10
    };

    // const token = Cookies.get("CBO-Token");
    // const config = { headers: { Authorization: `Bearer ${token}` } };

    // Fetch Data
    const fetchData = async () => {
        setLoading(true);
        try {
            const token = Cookies.get("CBO-Token");
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const [rolesRes, permsRes] = await Promise.all([
                axios.get(`${BACKEND_URL}/roles`, config),
                axios.get(`${BACKEND_URL}/roles/permissions`, config)
            ]);

            // Get current user's role
            const userRole = Cookies.get("CBO-Role") || "";

            // Filter roles based on hierarchy
            const currentRoleLevel = roleHierarchy[userRole] || 0;
            const filteredRoles = rolesRes.data.filter((role: Role) => {
                const roleLevel = roleHierarchy[role.name] || 0;
                // Only show roles with lower privilege than current user
                return roleLevel < currentRoleLevel;
            });

            setRoles(filteredRoles);
            setAllPermissions(permsRes.data);
        } catch (error) {
            console.error(error);
            notifyError("Failed to fetch roles");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = Cookies.get("CBO-Token");
            const config = { headers: { Authorization: `Bearer ${token}` } };

            if (editingId) {
                await axios.put(`${BACKEND_URL}/roles/${editingId}`, formData, config);
                notifySuccess("Role updated successfully");
            } else {
                await axios.post(`${BACKEND_URL}/roles`, formData, config);
                notifySuccess("Role created successfully");
            }
            handleCloseForm();
            fetchData();
        } catch (error: any) {
            notifyError(error.response?.data?.message || "Operation failed");
        }
    };

    const handleEdit = (role: Role) => {
        setEditingId(role._id);
        setFormData({
            name: role.name,
            description: role.description || "",
            permissions: role.permissions
        });
        setShowForm(true);
    };

    const handleDelete = (role: Role) => {
        if (role.isSystem) {
            notifyError("Cannot delete system roles");
            return;
        }
        setConfirmModal({
            isOpen: true,
            title: "Delete Role",
            message: `Are you sure you want to delete role "${role.name}"?`,
            onConfirm: async () => {
                try {
                    const token = Cookies.get("CBO-Token");
                    const config = { headers: { Authorization: `Bearer ${token}` } };
                    await axios.delete(`${BACKEND_URL}/roles/${role._id}`, config);
                    notifySuccess("Role deleted successfully");
                    fetchData();
                } catch (error: any) {
                    notifyError(error.response?.data?.message || "Delete failed");
                }
            }
        });
    };

    const togglePermission = (perm: string) => {
        setFormData(prev => {
            const exists = prev.permissions.includes(perm);
            return {
                ...prev,
                permissions: exists
                    ? prev.permissions.filter(p => p !== perm)
                    : [...prev.permissions, perm]
            };
        });
    };



    const handleCloseForm = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData({ name: "", description: "", permissions: [] });
    };

    const columns = [
        { key: "name", header: "Role Name", className: "font-bold" },
        { key: "description", header: "Description" },
        {
            key: "permissions",
            header: "Permissions Count",
            render: (r: Role) => <span>{r.permissions.length} actions</span>
        },
        {
            key: "isSystem",
            header: "System",
            render: (r: Role) => (
                <span className={`text-xs px-2 py-1 rounded ${r.isSystem ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>
                    {r.isSystem ? "System" : "Custom"}
                </span>
            )
        }
    ];

    return (
        <>
            <PageMeta title="Roles & Permissions | CBO - MANMED" description="Manage Roles" />

            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-200">
                            Roles & Permissions
                        </h1>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            Manage access control levels
                        </p>
                    </div>
                    {hasPermission("role.create") && (
                        <button
                            onClick={() => setShowForm(true)}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm hover:shadow transition-all"
                        >
                            <FaPlus />
                            Add Role
                        </button>
                    )}
                </div>

                <CollapsibleForm
                    isOpen={showForm}
                    onClose={handleCloseForm}
                    title={editingId ? "Edit Role" : "Create New Role"}
                >
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                label="Role Name"
                                name="name"
                                value={formData.name}
                                onChange={(e: any) => setFormData({ ...formData, name: e.target.value })}
                                required
                                disabled={!!editingId}
                                placeholder="ADMIN"
                            />
                            <FormField
                                label="Description"
                                name="description"
                                value={formData.description}
                                onChange={(e: any) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Role description"
                            />
                        </div>

                            <div className="border rounded-md overflow-hidden">
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                        <tr>
                                            <th className="px-4 py-3">Module</th>
                                            <th className="px-4 py-3 text-center">Read</th>
                                            <th className="px-4 py-3 text-center">Create</th>
                                            <th className="px-4 py-3 text-center">Update</th>
                                            <th className="px-4 py-3 text-center">Delete</th>
                                            <th className="px-4 py-3 text-center">All</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                        {(() => {
                                            // Group permissions by resource
                                            const groups: Record<string, Record<string, string>> = {};
                                            allPermissions.forEach(perm => {
                                                const [resource, action] = perm.split(".");
                                                if (!groups[resource]) groups[resource] = {};
                                                groups[resource][action] = perm;
                                            });

                                            return Object.entries(groups).map(([resource, actions]) => {
                                                const rowPerms = Object.values(actions);
                                                const isRowSelected = rowPerms.every(p => formData.permissions.includes(p));

                                                const toggleRow = () => {
                                                    setFormData(prev => {
                                                        const newPerms = new Set(prev.permissions);
                                                        if (isRowSelected) {
                                                            rowPerms.forEach(p => newPerms.delete(p));
                                                        } else {
                                                            rowPerms.forEach(p => newPerms.add(p));
                                                        }
                                                        return { ...prev, permissions: Array.from(newPerms) };
                                                    });
                                                };

                                                return (
                                                    <tr key={resource} className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700">
                                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white capitalize">
                                                            {resource}
                                                        </td>
                                                        {["read", "create", "update", "delete"].map(actionType => (
                                                            <td key={actionType} className="px-4 py-3 text-center">
                                                                {actions[actionType] ? (
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={formData.permissions.includes(actions[actionType])}
                                                                        onChange={() => togglePermission(actions[actionType])}
                                                                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                                                    />
                                                                ) : (
                                                                    <span className="text-gray-300">-</span>
                                                                )}
                                                            </td>
                                                        ))}
                                                        <td className="px-4 py-3 text-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={isRowSelected}
                                                                onChange={toggleRow}
                                                                className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500 dark:focus:ring-purple-600 focus:ring-2"
                                                            />
                                                        </td>
                                                    </tr>
                                                );
                                            });
                                        })()}
                                    </tbody>
                                </table>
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
                                Save Role
                            </button>
                        </div>
                    </form>
                </CollapsibleForm>

                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md border border-slate-200 dark:border-slate-700">
                    <DataTable
                        data={roles}
                        columns={columns}
                        loading={loading}
                        onEdit={hasPermission("role.update") ? handleEdit : undefined}
                        onDelete={hasPermission("role.delete") ? handleDelete : undefined}
                    />
                </div>
            </div>

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                type="danger"
            />
        </>
    );
}
