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
    error?: string;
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
    disabled = false,
    error
}: FormFieldProps) {
    const inputBorderClass = error
        ? "border-rose-500 dark:border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"
        : "border-slate-300 dark:border-slate-700/80 focus:ring-brand-500/20 focus:border-brand-500";

    const baseInputClass = `w-full px-3 py-2 text-xs font-normal border rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all shadow-2xs ${inputBorderClass}`;

    if (type === "checkbox") {
        return (
            <div className={`flex items-center gap-2 ${className}`}>
                <input
                    type="checkbox"
                    id={name}
                    name={name}
                    checked={value}
                    onChange={onChange}
                    className="w-4 h-4 text-brand-500 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 rounded focus:ring-2 focus:ring-brand-500/20 cursor-pointer"
                />
                <label htmlFor={name} className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                    {label}
                </label>
            </div>
        );
    }

    return (
        <div className={className}>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {label} {required && <span className="text-rose-500">*</span>}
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
            {error && <p className="mt-1 text-[11px] text-rose-500 font-medium">{error}</p>}
        </div>
    );
}
