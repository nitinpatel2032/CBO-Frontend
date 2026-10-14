import React from "react";
import { GoInfo } from "react-icons/go";

interface InputProps {
  type?: "text" | "number" | "email" | "password" | "date" | "time" | string;
  id?: string;
  name?: string;
  placeholder?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  className?: string;
  min?: string;
  max?: string;
  step?: number | string;
  maxLength?: number;
  pattern?: string;
  title?: string;
  disabled?: boolean;
  success?: boolean;
  error?: boolean;
  hint?: string;
  readOnly?: boolean;
  list?: string;
  suffix?: React.ReactNode;
  inputMode?: "none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url";
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type = "text",
      id,
      name,
      placeholder,
      value,
      onChange,
      onBlur,
      onKeyDown,
      min,
      max,
      step,
      maxLength,
      pattern,
      title,
      success = false,
      error = false,
      hint,
      className = "",
      disabled,
      readOnly,
      list,
      suffix,
      inputMode,
    },
    ref
  ) => {
    const resolvedStep = step !== undefined ? step : (type === "number" ? "any" : undefined);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (type === "number") {
        // Disallow non-numeric characters/symbols for number inputs
        if (
          e.key.length === 1 &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey
        ) {
          if (!/[0-9.]/.test(e.key)) {
            e.preventDefault();
            return;
          }
          if (e.key === ".") {
            const val = String(e.currentTarget.value);
            const selStart = e.currentTarget.selectionStart ?? 0;
            const selEnd = e.currentTarget.selectionEnd ?? 0;
            const selectedText = val.substring(selStart, selEnd);
            // If value already has a dot and the dot is not part of the selected text being replaced
            if (val.includes(".") && !selectedText.includes(".")) {
              e.preventDefault();
              return;
            }
          }
        }
      }
      onKeyDown?.(e);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // If browser reported badInput (e.g. invalid character or symbol entered into number input),
      // avoid vacating the field by ignoring the event.
      if (type === "number" && e.target.validity?.badInput) {
        return;
      }
      onChange?.(e);
    };

    return (
      <div className="relative w-full">
        <div className="relative flex items-center w-full">
          <input
            ref={ref}
            type={type}
            id={id}
            name={name}
            list={list}
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            onBlur={onBlur}
            onKeyDown={handleKeyDown}
            min={min}
            max={max}
            step={resolvedStep}
            maxLength={maxLength}
            pattern={pattern}
            title={title}
            inputMode={inputMode}
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
            className={`block w-full px-2.5 py-1.5 border border-slate-300 dark:border-slate-700/80 rounded-lg text-xs sm:text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-2xs ${className} ${suffix ? "!pr-20" : ""}`}
            disabled={disabled}
            readOnly={readOnly}
          />
          {suffix && (
            <div className="absolute right-2 flex items-center pointer-events-none select-none">
              {typeof suffix === "string" ? (
                <span className="px-2 py-0.5 rounded text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-600/60">
                  {suffix}
                </span>
              ) : (
                suffix
              )}
            </div>
          )}
        </div>

        {hint && (
          <p
            className={`mt-1.5 flex items-center gap-1 text-[13px] tracking-wide ${error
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

Input.displayName = "Input"; // Required for debugging with forwardRef

export default Input;
