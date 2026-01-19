import React from "react";

interface FormFieldProps {
    label: string;
    name: string;
    type?: "text" | "number" | "email" | "password" | "textarea" | "select" | "checkbox" | "date";
    value: any;
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
    required?: boolean;
    placeholder?: string;
    options?: { value: string; label: string }[];
    rows?: number;
    className?: string;
    maxLength?: number;
    disabled?: boolean;
}

export default function FormField({
    label,
    name,
    type = "text",
    value,
    onChange,
    required = false,
    placeholder,
    options,
    rows = 2,
    className = "",
    maxLength,
    disabled = false
}: FormFieldProps) {
    const baseInputClass = "w-full px-3 py-1.5 text-sm border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors";

    if (type === "checkbox") {
        return (
            <div className={`flex items-center gap-2 ${className}`}>
                <input
                    type="checkbox"
                    id={name}
                    name={name}
                    checked={value}
                    onChange={onChange}
                    className="w-4 h-4 text-blue-600 bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor={name} className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    {label}
                </label>
            </div>
        );
    }

    return (
        <div className={className}>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            {type === "textarea" ? (
                <textarea
                    name={name}
                    value={value}
                    onChange={onChange}
                    required={required}
                    placeholder={placeholder}
                    rows={rows}
                    maxLength={maxLength}
                    disabled={disabled}
                    className={`${baseInputClass} ${disabled ? "opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-800" : ""}`}
                />
            ) : type === "select" ? (
                <select
                    name={name}
                    value={value}
                    onChange={onChange}
                    required={required}
                    disabled={disabled}
                    className={`${baseInputClass} ${disabled ? "opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-800" : ""}`}
                >
                    <option value="">{placeholder || `Select ${label}`}</option>
                    {options?.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    required={required}
                    placeholder={placeholder}
                    maxLength={maxLength}
                    disabled={disabled}
                    className={`${baseInputClass} ${disabled ? "opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-800" : ""}`}
                />
            )}
        </div>
    );
}
