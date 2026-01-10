import React, { useState } from "react";
import { FaTimes, FaChevronDown, FaChevronUp } from "react-icons/fa";

interface CollapsibleFormProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    defaultCollapsed?: boolean;
}

export default function CollapsibleForm({
    isOpen,
    onClose,
    title,
    children,
    defaultCollapsed = false
}: CollapsibleFormProps) {
    const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

    if (!isOpen) return null;

    return (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 mb-4 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 border-b border-slate-200 dark:border-slate-600">
                <div className="flex items-center gap-2 sm:gap-3">
                    <button
                        type="button"
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="p-1 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-600 rounded transition-all"
                    >
                        {isCollapsed ? <FaChevronDown size={14} /> : <FaChevronUp size={14} />}
                    </button>
                    <h2 className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {title}
                    </h2>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="p-1.5 text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-all"
                >
                    <FaTimes size={14} />
                </button>
            </div>

            {/* Content */}
            {!isCollapsed && (
                <div className="p-3 sm:p-4 bg-slate-50/50 dark:bg-slate-800/50">
                    {children}
                </div>
            )}
        </div>
    );
}
