import React from "react";
import { FaToggleOn, FaToggleOff } from "react-icons/fa";
import { FiEdit, FiTrash2 } from "react-icons/fi";

interface Column<T> {
    key: keyof T | string;
    header: string;
    render?: (item: T, index?: number) => React.ReactNode;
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
    enableExport?: boolean;
    exportFileName?: string;
    minWidth?: string;
}

export default function DataTable<T extends { _id: string; isActive?: boolean }>({
    data,
    columns,
    loading = false,
    onEdit,
    onDelete,
    onToggleStatus,
    canDelete,
    actions = true,
    enableExport = false,
    exportFileName = "export",
    minWidth = "min-w-full"
}: DataTableProps<T>) {
    const handleExport = () => {
        import("../../utils/exportCsv").then(({ exportToCsv }) => {
            const csvCols = columns.map((col) => ({
                header: col.header,
                accessorKey: (row: T) => {
                    const keyStr = String(col.key);
                    return row[keyStr as keyof T] ?? "";
                },
            }));
            exportToCsv(data, csvCols, exportFileName);
        });
    };
    if (loading) {
        return (
            <div className="flex items-center justify-center h-64 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500"></div>
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="flex items-center justify-center p-12 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-medium text-sm">
                <p>No records found</p>
            </div>
        );
    }

    return (
        <div className="w-full overflow-hidden rounded-xl border border-slate-200/90 dark:border-slate-700/80 shadow-2xs bg-white dark:bg-slate-800/90 backdrop-blur-xs">
            {enableExport && (
                <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex justify-end bg-slate-50/70 dark:bg-slate-800/60">
                    <button
                        onClick={handleExport}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-2xs hover:bg-brand-50 dark:hover:bg-slate-600 transition cursor-pointer"
                    >
                        📥 Export to CSV / Excel
                    </button>
                </div>
            )}
            {/* Table View with Horizontal Scroll */}
            <div
                className="hidden md:block overflow-x-auto custom-scrollbar w-full max-w-full"
                style={{ WebkitOverflowScrolling: "touch" }}
            >
                <table className={`w-full text-left text-xs text-slate-600 dark:text-slate-300 ${minWidth}`}>
                    <thead className="bg-slate-50 dark:bg-slate-800/95 text-[11px] uppercase text-slate-500 dark:text-slate-400 font-bold tracking-wider">
                        <tr>
                            {columns.map((column, index) => {
                                const keyStr = String(column.key || "").toLowerCase();
                                const headerStr = String(column.header || "").toLowerCase();
                                const isSno = keyStr === "sno" || keyStr === "#" || headerStr.includes("s.no") || headerStr.includes("s. no");
                                const autoWidth = isSno ? "w-[65px]" : "";

                                return (
                                    <th
                                        key={index}
                                        className={`px-4 py-3 text-xs font-bold tracking-wider border-b border-slate-200 dark:border-slate-700/80 whitespace-nowrap ${autoWidth} ${column.className || ""}`}
                                    >
                                        {column.header}
                                    </th>
                                );
                            })}
                            {actions && (
                                <th className="px-4 py-3 text-xs font-bold tracking-wider border-b border-slate-200 dark:border-slate-700/80 text-right w-[100px] whitespace-nowrap">
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-slate-700/70">
                        {data.map((item, rowIndex) => {
                            const isInactive = item.isActive === false;
                            const rowBgClass = isInactive
                                ? "bg-rose-50/80 dark:bg-rose-950/35 hover:bg-rose-100/70 dark:hover:bg-rose-900/40 text-slate-800 dark:text-slate-200"
                                : "bg-white dark:bg-slate-800/90 hover:bg-brand-50/30 dark:hover:bg-slate-700/50";

                            return (
                                <tr
                                    key={item._id}
                                    className={`${rowBgClass} transition-colors duration-150`}
                                >
                                {columns.map((column, colIndex) => {
                                    const keyStr = String(column.key || "").toLowerCase();
                                    const headerStr = String(column.header || "").toLowerCase();
                                    const isSno = keyStr === "sno" || keyStr === "#" || headerStr.includes("s.no") || headerStr.includes("s. no");
                                    const autoWidth = isSno ? "w-[65px]" : "";

                                    return (
                                        <td
                                            key={colIndex}
                                            className={`px-4 py-3 text-xs align-middle whitespace-nowrap ${autoWidth} ${column.className || "text-slate-700 dark:text-slate-300 font-normal"}`}
                                        >
                                            {column.render
                                                ? column.render(item, rowIndex)
                                                : (() => {
                                                    const rawVal = String(item[column.key as keyof T] ?? "");
                                                    const isLong = rawVal.length > 25;
                                                    const displayVal = isLong ? `${rawVal.slice(0, 25)}...` : (rawVal || "-");
                                                    return (
                                                        <span title={rawVal} className={isLong ? "cursor-help" : ""}>
                                                            {displayVal}
                                                        </span>
                                                    );
                                                })()}
                                        </td>
                                    );
                                })}
                                {actions && (
                                    <td className="px-3.5 py-2.5 text-right w-[120px] whitespace-nowrap">
                                        <div className="flex gap-1 md:gap-1.5 lg:gap-2 justify-end items-center">
                                            {onEdit && (
                                                <button
                                                    onClick={() => onEdit(item)}
                                                    className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
                                                    title="Edit"
                                                >
                                                    <FiEdit size={16} />
                                                </button>
                                            )}
                                            {onToggleStatus && item.isActive !== undefined && (
                                                <button
                                                    onClick={() => onToggleStatus(item)}
                                                    className={`p-1.5 rounded-lg transition-colors flex-shrink-0 cursor-pointer ${item.isActive
                                                        ? "text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                                                        : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                                                        }`}
                                                    title={item.isActive ? "Active" : "Inactive"}
                                                >
                                                    {item.isActive ? <FaToggleOn size={20} /> : <FaToggleOff size={20} />}
                                                </button>
                                            )}
                                            {onDelete && (canDelete ? canDelete(item) : true) && (
                                                <button
                                                    onClick={() => onDelete(item)}
                                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors flex-shrink-0 cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <FiTrash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                )}
                            </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View - Visible only on mobile */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-700/80 p-2 space-y-2.5">
                {data.map((item, cardIndex) => {
                    const isInactive = item.isActive === false;
                    const cardBg = isInactive
                        ? "bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50"
                        : "bg-white dark:bg-slate-800 border-slate-200/90 dark:border-slate-700/80";

                    return (
                        <div
                            key={item._id}
                            className={`p-3.5 sm:p-4 ${cardBg} hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors duration-150 rounded-xl border shadow-2xs`}
                        >
                            <div className="space-y-2.5">
                                {columns.map((column, colIndex) => (
                                    <div key={colIndex} className="flex flex-col gap-0.5">
                                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                                            {column.header}
                                        </span>
                                        <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium text-left break-words">
                                            {column.render ? (
                                                column.render(item, cardIndex)
                                            ) : (() => {
                                                const rawVal = String(item[column.key as keyof T] ?? "");
                                                const isLong = rawVal.length > 35;
                                                const displayVal = isLong ? `${rawVal.slice(0, 35)}...` : (rawVal || "-");
                                                return (
                                                    <span title={rawVal} className={isLong ? "cursor-help" : ""}>
                                                        {displayVal}
                                                    </span>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                ))}
                                {actions && (
                                    <div className="flex justify-between items-center gap-2 pt-2.5 mt-2 border-t border-slate-100 dark:border-slate-700/80">
                                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                                            Actions
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            {onEdit && (
                                                <button
                                                    onClick={() => onEdit(item)}
                                                    className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition-colors cursor-pointer"
                                                    title="Edit"
                                                >
                                                    <FiEdit size={18} />
                                                </button>
                                            )}
                                            {onToggleStatus && item.isActive !== undefined && (
                                                <button
                                                    onClick={() => onToggleStatus(item)}
                                                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${item.isActive
                                                        ? "text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                                                        : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                                                        }`}
                                                    title={item.isActive ? "Active" : "Inactive"}
                                                >
                                                    {item.isActive ? <FaToggleOn size={22} /> : <FaToggleOff size={22} />}
                                                </button>
                                            )}
                                            {onDelete && (canDelete ? canDelete(item) : true) && (
                                                <button
                                                    onClick={() => onDelete(item)}
                                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                                                    title="Delete"
                                                >
                                                    <FiTrash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
