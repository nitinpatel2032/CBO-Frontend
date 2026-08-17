import React from "react";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";
    footer?: React.ReactNode;
    headerColor?: string;
}

export default function Modal({
    isOpen,
    onClose,
    title,
    children,
    size = "md",
    footer,
    headerColor
}: ModalProps) {
    if (!isOpen) return null;

    const sizeClasses = {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
        xl: "max-w-xl",
        "2xl": "max-w-2xl",
        "3xl": "max-w-3xl",
        "4xl": "max-w-4xl",
        "5xl": "max-w-5xl"
    };

    // Header Color Logic (Simple mapping or direct class)
    // Assuming predefined colors for now or inline style if needed.
    // Let's use a mapping for common colors to Tailwind classes
    const headerBgClasses: Record<string, string> = {
        blue: "bg-blue-600 text-white",
        green: "bg-green-600 text-white",
        emerald: "bg-emerald-600 text-white",
        red: "bg-red-600 text-white",
        purple: "bg-purple-600 text-white",
        default: "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200"
    };

    const headerClass = headerColor ? (headerBgClasses[headerColor] || headerBgClasses.default) : headerBgClasses.default;
    const isColoredHeader = !!headerColor;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[1000] p-2 sm:p-4 animate-fadeIn">
            <div
                className={`bg-white dark:bg-slate-800 rounded-lg w-full ${sizeClasses[size]} max-h-[95vh] sm:max-h-[90vh] flex flex-col shadow-2xl overflow-hidden`}
            >
                <div className={`flex items-center justify-between px-4 sm:px-5 py-2.5 sm:py-3 border-b border-gray-100 dark:border-gray-700 ${headerClass}`}>
                    <h2 className={`text-base sm:text-lg font-bold ${isColoredHeader ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                        {title}
                    </h2>
                    <button
                        onClick={onClose}
                        className={`transition-colors p-1 rounded-md ${isColoredHeader ? 'text-white/80 hover:text-white hover:bg-white/20' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-3 sm:p-4 overflow-y-auto custom-scrollbar flex-1">
                    {children}
                </div>

                {footer && (
                    <div className="px-4 sm:px-5 py-2.5 sm:py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-slate-900/50 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 sticky bottom-0">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
