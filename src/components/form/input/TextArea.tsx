import type React from "react";
import { forwardRef } from "react";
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

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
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
          className={`mt-1 block w-full border text-md focus:outline-none ${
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
