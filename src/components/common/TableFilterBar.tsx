import React from "react";
import { FaSearch, FaTimes } from "react-icons/fa";

export interface FilterOption {
    label: string;
    value: string;
}

export interface TableFilter {
    id: string;
    label?: string;
    value: string;
    options: FilterOption[];
    onChange: (value: string) => void;
}

export interface TableFilterBarProps {
    searchValue: string;
    onSearchChange: (value: string) => void;
    searchPlaceholder?: string;
    filters?: TableFilter[];
    customFilters?: React.ReactNode;
    filteredCount?: number;
    totalCount?: number;
    itemName?: string;
    className?: string;
}

export const TableFilterBar: React.FC<TableFilterBarProps> = ({
    searchValue,
    onSearchChange,
    searchPlaceholder = "Search records...",
    filters = [],
    customFilters,
    filteredCount,
    totalCount,
    itemName = "Records",
    className = ""
}) => {
    return (
        <div className={`bg-white dark:bg-slate-800 p-2.5 sm:p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3 ${className}`}>
            <div className="flex flex-1 flex-wrap items-center gap-2">
                {/* Search Input Box */}
                <div className="relative flex-1 min-w-[200px] max-w-md">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none" />
                    <input
                        type="text"
                        placeholder={searchPlaceholder}
                        value={searchValue}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full pl-8 pr-8 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                    />
                    {searchValue && (
                        <button
                            type="button"
                            onClick={() => onSearchChange("")}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs cursor-pointer p-0.5"
                            title="Clear search"
                        >
                            <FaTimes />
                        </button>
                    )}
                </div>

                {/* Dropdown Filters */}
                {filters.map((filter) => (
                    <select
                        key={filter.id}
                        value={filter.value}
                        onChange={(e) => filter.onChange(e.target.value)}
                        className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 cursor-pointer transition-all"
                    >
                        {filter.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                ))}

                {/* Custom Filters (e.g. date pickers, pill toggles) */}
                {customFilters}
            </div>

            {/* Results Count Badge */}
            {typeof filteredCount === "number" && typeof totalCount === "number" && (
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 self-end md:self-center shrink-0">
                    Showing <span className="text-blue-600 dark:text-cyan-400 font-bold">{filteredCount}</span> of {totalCount} {itemName}
                </div>
            )}
        </div>
    );
};

export default TableFilterBar;
