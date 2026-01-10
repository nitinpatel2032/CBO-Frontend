import React from "react";

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    action?: {
        label: string;
        onClick: () => void;
        icon?: React.ReactNode;
    };
}

export default function PageHeader({ title, subtitle, action }: PageHeaderProps) {
    return (
        <div className="flex items-center justify-between mb-4">
            <div>
                <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-200">
                    {title}
                </h1>
                {subtitle && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {subtitle}
                    </p>
                )}
            </div>
            {action && (
                <button
                    onClick={action.onClick}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm hover:shadow transition-all"
                >
                    {action.icon}
                    {action.label}
                </button>
            )}
        </div>
    );
}
