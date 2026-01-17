import React, { useState, useEffect, useRef } from "react";
import { FiChevronDown, FiX, FiSearch } from "react-icons/fi";

export interface SearchableSelectOption {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  options?: SearchableSelectOption[];
  value?: string;
  onChange: (value: string) => void;
  onSearch?: (query: string) => void;
  placeholder?: string;
  className?: string;
  isLoading?: boolean;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
  options = [],
  value,
  onChange,
  onSearch,
  placeholder = "Select...",
  className = "",
  isLoading = false,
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

  // Update internal search query when value changes externally (optional, mainly for display)
  // But for this type of "Combobox", we mainly show the SELECTED label when closed, 
  // and the INPUT when open.
  
  const selectedOption = options.find((opt) => opt.value === value);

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
    setSearchQuery(""); // clear search on select? or keep it? usually clear.
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setSearchQuery("");
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
        
      {/* Trigger Area */}
      <div
        onClick={() => {
            setIsOpen(!isOpen);
            if (!isOpen && inputRef.current) {
                setTimeout(() => inputRef.current?.focus(), 10);
            }
        }}
        className={`
          flex items-center justify-between w-full px-3 py-1.5 
          bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 
          rounded-md cursor-pointer hover:border-gray-400 dark:hover:border-gray-600 
          transition-colors select-none
          ${isOpen ? "ring-2 ring-green-500/20 border-green-500 dark:border-green-500" : ""}
        `}
      >
        <div className="flex-1 truncate text-sm text-gray-700 dark:text-gray-200">
             {selectedOption ? selectedOption.label : <span className="text-gray-400">{placeholder}</span>}
        </div>
        
        <div className="flex items-center gap-2 text-gray-400">
            {value && (
                <div 
                    role="button" 
                    onClick={handleClear} 
                    className="hover:text-gray-600 dark:hover:text-gray-300 p-0.5"
                >
                    <FiX size={14} />
                </div>
            )}
           <FiChevronDown size={16} className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
        </div>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-100">
            {/* Search Input inside Dropdown */}
            <div className="p-2 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                    <input
                        ref={inputRef}
                        type="text"
                        value={searchQuery}
                        onChange={handleInputChange}
                        placeholder="Search..."
                        className="w-full pl-9 pr-3 py-1.5 text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-green-500"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            </div>

            {/* Options List */}
            <div className="max-h-60 overflow-y-auto overflow-x-hidden">
                {isLoading ? (
                     <div className="p-4 text-center text-sm text-gray-500">Loading...</div>
                ) : options.length === 0 ? (
                    <div className="p-4 text-center text-sm text-gray-500">No results found</div>
                ) : (
                    <ul className="py-1">
                        {options.map((option) => (
                            <li
                                key={option.value}
                                onClick={() => handleSelect(option.value)}
                                className={`
                                    px-3 py-2 text-sm cursor-pointer truncate
                                    ${value === option.value 
                                        ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 font-medium" 
                                        : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/50"
                                    }
                                `}
                            >
                                {option.label}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;
