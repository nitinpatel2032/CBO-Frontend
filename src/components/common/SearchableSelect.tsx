import React, { useState, useEffect, useRef } from "react";
import { FiChevronDown, FiX, FiCheck } from "react-icons/fi";

export interface SearchableSelectOption {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  label?: string;
  required?: boolean;
  options?: SearchableSelectOption[];
  value?: string;
  onChange: (value: string) => void;
  onSearch?: (query: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  className?: string;
  isLoading?: boolean;
  disabled?: boolean;
  error?: string;
  allowCustom?: boolean;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  required = false,
  options = [],
  value,
  onChange,
  onSearch,
  placeholder = "Search or select...",
  className = "",
  isLoading = false,
  disabled = false,
  error,
  allowCustom = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Find currently selected option
  const selectedOption = options.find((opt) => opt.value === value || opt.label === value);

  // Sync internal display input with incoming `value` prop
  useEffect(() => {
    if (selectedOption) {
      setInputValue(selectedOption.label);
    } else if (value && allowCustom) {
      setInputValue(value);
    } else if (value) {
      const match = options.find((o) => o.value === value || o.label === value);
      setInputValue(match ? match.label : "");
    } else {
      setInputValue("");
    }
  }, [value, selectedOption, options, allowCustom]);

  // Filter options based on typed input when dropdown is open
  const filteredOptions = React.useMemo(() => {
    if (onSearch) return options;
    if (!isOpen || !inputValue.trim()) return options;

    // If typed input matches current selected label exactly, show all options
    if (selectedOption && inputValue === selectedOption.label) {
      return options;
    }

    const query = inputValue.toLowerCase().trim();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        opt.value.toLowerCase().includes(query)
    );
  }, [options, inputValue, isOpen, onSearch, selectedOption]);

  // Handle clicking outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        // Revert input text to valid selected option label or value
        if (selectedOption) {
          setInputValue(selectedOption.label);
        } else if (value && allowCustom) {
          setInputValue(value);
        } else {
          setInputValue("");
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectedOption, value, allowCustom]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setInputValue(text);
    setHighlightedIndex(-1);
    if (!isOpen) setIsOpen(true);
    if (onSearch) {
      onSearch(text);
    }
  };

  const handleSelect = (option: SearchableSelectOption) => {
    onChange(option.value);
    setInputValue(option.label);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setInputValue("");
    setIsOpen(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleCustomSubmit = () => {
    if (allowCustom && inputValue.trim()) {
      onChange(inputValue.trim());
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        );
        break;
      case "Enter":
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
          handleSelect(filteredOptions[highlightedIndex]);
        } else if (filteredOptions.length > 0) {
          handleSelect(filteredOptions[0]);
        } else if (allowCustom && inputValue.trim()) {
          handleCustomSubmit();
        } else {
          // If not found and not allowed custom, close and revert
          setIsOpen(false);
          if (selectedOption) {
            setInputValue(selectedOption.label);
          } else {
            setInputValue("");
          }
        }
        break;
      case "Escape":
        e.preventDefault();
        setIsOpen(false);
        if (selectedOption) {
          setInputValue(selectedOption.label);
        } else if (value && allowCustom) {
          setInputValue(value);
        } else {
          setInputValue("");
        }
        break;
    }
  };

  const borderClass = error
    ? "border-rose-500 dark:border-rose-500 focus-within:border-rose-500 focus-within:ring-2 focus-within:ring-rose-500/20"
    : isOpen
    ? "border-brand-500 dark:border-brand-500 ring-2 ring-brand-500/20"
    : "border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600";

  const hasValue = Boolean(value || (selectedOption && selectedOption.value));

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Main Single Input Area */}
      <div
        className={`
          flex items-center w-full px-3 py-1.5 
          text-xs font-normal rounded-lg bg-white dark:bg-slate-800 
          border transition-all shadow-2xs
          ${disabled ? "opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-800" : ""}
          ${borderClass}
        `}
      >
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => {
            if (!disabled) setIsOpen(true);
          }}
          onClick={() => {
            if (!disabled) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          className="flex-1 min-w-0 bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none text-xs"
        />

        {/* Action Controls: Clear Cross Button + Dropdown Chevron */}
        <div className="flex items-center gap-1.5 ml-2 text-slate-400">
          {hasValue && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition-colors cursor-pointer"
              title="Clear selection"
            >
              <FiX size={14} />
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.preventDefault();
              if (disabled) return;
              setIsOpen(!isOpen);
              if (!isOpen && inputRef.current) {
                inputRef.current.focus();
              }
            }}
            className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <FiChevronDown
              size={15}
              className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      {error && <p className="mt-1 text-[11px] text-rose-500 font-medium">{error}</p>}

      {/* Dropdown Options Popup Menu (No inner search box, searches directly from main input!) */}
      {isOpen && !disabled && (
        <div className="absolute z-[70] left-0 right-0 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="max-h-56 overflow-y-auto overscroll-contain custom-scrollbar">
            {isLoading ? (
              <div className="p-3 text-center text-xs text-slate-500 dark:text-slate-400">
                Loading...
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="p-2.5">
                <div className="p-2 text-center text-xs text-slate-500 dark:text-slate-400">
                  No matching options found
                </div>
                {allowCustom && inputValue.trim() && (
                  <button
                    type="button"
                    onClick={handleCustomSubmit}
                    className="w-full mt-1 px-3 py-1.5 text-xs text-left bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/30 dark:hover:bg-brand-900/50 text-brand-700 dark:text-brand-300 rounded font-medium transition-colors cursor-pointer"
                  >
                    Use &ldquo;<span className="font-bold">{inputValue.trim()}</span>&rdquo;
                  </button>
                )}
              </div>
            ) : (
              <ul className="py-1 divide-y divide-slate-100 dark:divide-slate-700/50">
                {filteredOptions.map((option, idx) => {
                  const isSelected = value === option.value || value === option.label;
                  const isHighlighted = idx === highlightedIndex;

                  return (
                    <li
                      key={option.value || idx}
                      onMouseDown={(e) => {
                        // Use onMouseDown so it fires before onBlur
                        e.preventDefault();
                        handleSelect(option);
                      }}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={`
                        px-3 py-2 text-xs cursor-pointer flex items-center justify-between transition-colors
                        ${
                          isSelected
                            ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-semibold"
                            : isHighlighted
                            ? "bg-slate-100 dark:bg-slate-700/60 text-slate-900 dark:text-white"
                            : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/40"
                        }
                      `}
                    >
                      <span className="truncate flex-1 pr-2">{option.label}</span>
                      {isSelected && (
                        <FiCheck size={14} className="text-brand-600 dark:text-brand-400 flex-shrink-0" />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;
