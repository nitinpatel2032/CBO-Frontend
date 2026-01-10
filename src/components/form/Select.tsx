import React, { forwardRef, useState } from "react";
import { GoInfo } from "react-icons/go";

interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  id?: string;
  name?: string;
  options: Option[];
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLSelectElement>) => void;
  className?: string;
  disabled?: boolean;
  success?: boolean;
  error?: boolean;
  hint?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      id,
      name,
      options,
      placeholder = "Select an option",
      value = "",
      onChange,
      onBlur,
      className = "",
      disabled = false,
      success = false,
      error = false,
      hint,
    },
    ref
  ) => {
    const [selectedValue, setSelectedValue] = useState<string>(value);

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setSelectedValue(e.target.value);
      onChange?.(e);
    };

    return (
      <div className="relative">
        <select
          ref={ref}
          id={id}
          name={name}
          value={selectedValue}
          onChange={handleChange}
          onBlur={onBlur}
          disabled={disabled}
          className={`mt-1 block w-full rounded-md border text-md focus:outline-none 
            ${
              error
                ? "border-red-500 focus:ring-red-500"
                : success
                ? "border-green-500 focus:ring-green-500"
                : "border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500"
            }
            bg-white dark:bg-gray-950 dark:text-slate-300
            transition-all duration-200 ${className}`}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {hint && (
          <p
            className={`mt-1.5 flex items-center gap-1 text-[13px] tracking-wide ${
              error
                ? "text-error-500"
                : success
                ? "text-success-500"
                : "text-gray-500"
            }`}
          >
            <GoInfo />
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";

export default Select;
