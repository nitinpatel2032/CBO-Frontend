import React from "react";
import { GoInfo } from "react-icons/go";

interface TextareaProps {
  id?: string;
  name?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  className?: string;
  rows?: number;
  cols?: number;
  disabled?: boolean;
  success?: boolean;
  error?: boolean;
  hint?: string;
  readOnly?: boolean;
  maxLength?: number;
  minLength?: number;
  resize?: boolean; // allows optional resize control
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      id,
      name,
      placeholder,
      value,
      onChange,
      onBlur,
      rows = 4,
      cols,
      success = false,
      error = false,
      hint,
      className = "",
      disabled,
      readOnly,
      maxLength,
      minLength,
      resize = true,
    },
    ref
  ) => {
    return (
      <div className="relative">
        <textarea
          ref={ref}
          id={id}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          rows={rows}
          cols={cols}
          maxLength={maxLength}
          minLength={minLength}
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          disabled={disabled}
          readOnly={readOnly}
          className={`block w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700/80 rounded-lg text-xs sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-2xs ${
            resize ? "resize-y" : "resize-none"
          } ${className}`}
        />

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

Textarea.displayName = "Textarea";

export default Textarea;
