import React, { useState, useEffect, useRef } from "react";
import { FiChevronDown, FiX, FiSearch } from "react-icons/fi";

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
  placeholder = "Select...",
  className = "",
  isLoading = false,
  disabled = false,
  error,
  allowCustom = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value || opt.label === value);

  const filteredOptions = onSearch
    ? options
    : options.filter((opt) =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opt.value.toLowerCase().includes(searchQuery.toLowerCase())
      );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (onSearch) {
      onSearch(query);
    }
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    setSearchQuery("");
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setSearchQuery("");
  };

  const handleCustomSelect = () => {
    if (searchQuery.trim()) {
      onChange(searchQuery.trim());
      setIsOpen(false);
      setSearchQuery("");
    }
  };

  const borderClass = error
    ? "border-rose-500 dark:border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"
    : isOpen
    ? "border-brand-500 dark:border-brand-500 ring-2 ring-brand-500/20"
    : "border-slate-300 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-600";

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Trigger Area */}
      <div
        onClick={() => {
          if (disabled) return;
          setIsOpen(!isOpen);
          if (!isOpen && inputRef.current) {
            setTimeout(() => inputRef.current?.focus(), 50);
          }
        }}
        className={`
          flex items-center justify-between w-full px-3 py-2 
          text-xs font-normal rounded-lg bg-white dark:bg-slate-800 
          border transition-all shadow-2xs select-none
          ${disabled ? "opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-800" : "cursor-pointer"}
          ${borderClass}
        `}
      >
        <div className="flex-1 truncate text-slate-900 dark:text-slate-100">
          {selectedOption ? (
            selectedOption.label
          ) : value ? (
            value
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-slate-400">
          {value && !disabled && (
            <div
              role="button"
              onClick={handleClear}
              className="hover:text-slate-600 dark:hover:text-slate-200 p-0.5"
              title="Clear selection"
            >
              <FiX size={13} />
            </div>
          )}
          <FiChevronDown
            size={14}
            className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          />
        </div>
      </div>

      {error && <p className="mt-1 text-[11px] text-rose-500 font-medium">{error}</p>}

      {/* Dropdown Menu */}
      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          {/* Search Input inside Dropdown */}
          <div className="p-2 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
            <div className="relative">
              <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (filteredOptions.length > 0) {
                      handleSelect(filteredOptions[0].value);
                    } else if (allowCustom && searchQuery.trim()) {
                      handleCustomSelect();
                    }
                  }
                }}
                placeholder="Search or enter bank name..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-56 overflow-y-auto overflow-x-hidden">
            {isLoading ? (
              <div className="p-3 text-center text-xs text-slate-500 dark:text-slate-400">Loading...</div>
            ) : filteredOptions.length === 0 ? (
              <div className="p-2">
                <div className="p-2 text-center text-xs text-slate-500 dark:text-slate-400">
                  No predefined bank matching &ldquo;{searchQuery}&rdquo;
                </div>
                {allowCustom && searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={handleCustomSelect}
                    className="w-full mt-1 px-3 py-1.5 text-xs text-left bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/30 dark:hover:bg-brand-900/50 text-brand-700 dark:text-brand-300 rounded font-medium transition-colors"
                  >
                    Use &ldquo;<span className="font-bold">{searchQuery.trim()}</span>&rdquo;
                  </button>
                )}
              </div>
            ) : (
              <ul className="py-1">
                {filteredOptions.map((option) => {
                  const isSelected = value === option.value || value === option.label;
                  return (
                    <li
                      key={option.value}
                      onClick={() => handleSelect(option.value)}
                      className={`
                        px-3 py-2 text-xs cursor-pointer truncate transition-colors
                        ${
                          isSelected
                            ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-semibold"
                            : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60"
                        }
                      `}
                    >
                      {option.label}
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
