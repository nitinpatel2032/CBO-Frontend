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
        <div className={`bg-white dark:bg-slate-800/95 rounded-xl shadow-2xs border border-slate-200/90 dark:border-slate-700/80 mb-6 transition-all duration-200 ${isCollapsed ? "overflow-hidden" : "overflow-visible"}`}>
            {/* Header */}
            <div className={`flex items-center justify-between px-4 py-3 bg-slate-50/90 dark:bg-slate-800/90 ${!isCollapsed ? "border-b border-slate-200/80 dark:border-slate-700/80 rounded-t-xl" : "rounded-xl"}`}>
                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-brand-500 dark:hover:text-brand-400 hover:bg-white dark:hover:bg-slate-700 rounded-md transition-all cursor-pointer"
                    >
                        {isCollapsed ? <FaChevronDown size={13} /> : <FaChevronUp size={13} />}
                    </button>
                    <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {title}
                    </h2>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-all cursor-pointer"
                >
                    <FaTimes size={13} />
                </button>
            </div>

            {/* Content */}
            {!isCollapsed && (
                <div className="p-4 bg-white dark:bg-slate-800/95 rounded-b-xl overflow-visible">
                    {children}
                </div>
            )}
        </div>
    );
}
