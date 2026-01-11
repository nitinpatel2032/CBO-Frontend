import React from "react";
import { FaEdit, FaTrash, FaToggleOn, FaToggleOff } from "react-icons/fa";

interface Column<T> {
    key: keyof T | string;
    header: string;
    render?: (item: T) => React.ReactNode;
    className?: string; // Can include text-alignment, width, etc.
}

interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    loading?: boolean;
    onEdit?: (item: T) => void;
    onDelete?: (item: T) => void;
    onToggleStatus?: (item: T) => void;
    canDelete?: (item: T) => boolean;
    actions?: boolean;
}

export default function DataTable<T extends { _id: string; isActive?: boolean }>({
    data,
    columns,
    loading = false,
    onEdit,
    onDelete,
    onToggleStatus,
    canDelete,
    actions = true
}: DataTableProps<T>) {
    if (loading) {
        return (
            <div className="flex items-center justify-center h-64 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="flex items-center justify-center p-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 text-slate-500 dark:text-slate-400">
                <p>No data available</p>
            </div>
        );
    }

    return (
        <div className="w-full overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm bg-white dark:bg-gray-800">
            {/* Desktop Table View - Hidden on mobile */}
            <div className="hidden md:block overflow-x-auto w-full">
                <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400 table-auto">
                    <thead className="bg-gray-50 dark:bg-gray-700 text-xs uppercase text-gray-700 dark:text-gray-200">
                        <tr>
                            {columns.map((column, index) => (
                                <th
                                    key={index}
                                    className="px-2 md:px-3 lg:px-4 py-3 font-semibold whitespace-nowrap tracking-wider border-b border-gray-200 dark:border-gray-700"
                                >
                                    {column.header}
                                </th>
                            ))}
                            {actions && (
                                <th className="px-2 md:px-3 lg:px-4 py-3 font-semibold whitespace-nowrap tracking-wider border-b border-gray-200 dark:border-gray-700 text-right w-[120px]">
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {data.map((item) => (
                            <tr
                                key={item._id}
                                className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-150"
                            >
                                {columns.map((column, colIndex) => (
                                    <td
                                        key={colIndex}
                                        className={`px-2 md:px-3 lg:px-4 py-3 ${column.className || "text-gray-700 dark:text-gray-300"}`}
                                        style={{ maxWidth: '250px' }}
                                    >
                                        {column.render ? (
                                            column.render(item)
                                        ) : (
                                            <span
                                                title={String(item[column.key as keyof T] || "")}
                                                className="block truncate"
                                            >
                                                {String(item[column.key as keyof T] || "-")}
                                            </span>
                                        )}
                                    </td>
                                ))}
                                {actions && (
                                    <td className="px-2 md:px-3 lg:px-4 py-3 text-right w-[120px]">
                                        <div className="flex gap-1 md:gap-1.5 lg:gap-2 justify-end items-center">
                                            {onEdit && (
                                                <button
                                                    onClick={() => onEdit(item)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors flex-shrink-0"
                                                    title="Edit"
                                                >
                                                    <FaEdit size={16} />
                                                </button>
                                            )}
                                            {onToggleStatus && item.isActive !== undefined && (
                                                <button
                                                    onClick={() => onToggleStatus(item)}
                                                    className={`p-1.5 rounded transition-colors flex-shrink-0 ${item.isActive
                                                        ? "text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30"
                                                        : "text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                                                        }`}
                                                    title={item.isActive ? "Active" : "Inactive"}
                                                >
                                                    {item.isActive ? <FaToggleOn size={22} /> : <FaToggleOff size={22} />}
                                                </button>
                                            )}
                                            {onDelete && (canDelete ? canDelete(item) : true) && (
                                                <button
                                                    onClick={() => onDelete(item)}
                                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors flex-shrink-0"
                                                    title="Delete"
                                                >
                                                    <FaTrash size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View - Visible only on mobile */}
            <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-700">
                {data.map((item) => (
                    <div
                        key={item._id}
                        className="p-4 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors duration-150"
                    >
                        <div className="space-y-2.5">
                            {columns.map((column, colIndex) => (
                                <div key={colIndex} className="flex justify-between items-start gap-3">
                                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase min-w-[100px]">
                                        {column.header}:
                                    </span>
                                    <span className={`text-sm flex-1 text-right ${column.className || "text-gray-700 dark:text-gray-300"}`}>
                                        {column.render ? (
                                            column.render(item)
                                        ) : (
                                            <span title={String(item[column.key as keyof T] || "")}>
                                                {String(item[column.key as keyof T] || "-")}
                                            </span>
                                        )}
                                    </span>
                                </div>
                            ))}
                            {actions && (
                                <div className="flex justify-between items-center gap-3 pt-2 mt-2 border-t border-gray-200 dark:border-gray-700">
                                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                                        Actions:
                                    </span>
                                    <div className="flex gap-2">
                                        {onEdit && (
                                            <button
                                                onClick={() => onEdit(item)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                                                title="Edit"
                                            >
                                                <FaEdit size={18} />
                                            </button>
                                        )}
                                        {onToggleStatus && item.isActive !== undefined && (
                                            <button
                                                onClick={() => onToggleStatus(item)}
                                                className={`p-2 rounded transition-colors ${item.isActive
                                                    ? "text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30"
                                                    : "text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                                                    }`}
                                                title={item.isActive ? "Active" : "Inactive"}
                                            >
                                                {item.isActive ? <FaToggleOn size={24} /> : <FaToggleOff size={24} />}
                                            </button>
                                        )}
                                        {onDelete && (canDelete ? canDelete(item) : true) && (
                                            <button
                                                onClick={() => onDelete(item)}
                                                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                                                title="Delete"
                                            >
                                                <FaTrash size={18} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
