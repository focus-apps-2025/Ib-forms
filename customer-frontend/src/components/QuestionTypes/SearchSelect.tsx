import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Search, ChevronDown, X } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

interface Option {
  value: string;
  label: string;
}

interface SearchSelectProps {
  options: Option[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  placeholder?: string;
  multiple?: boolean;
  required?: boolean;
  readOnly?: boolean;
  size?: "sm" | "md";
  error?: boolean;
}

export default function SearchSelect({
  options,
  value,
  onChange,
  placeholder = "Select an option...",
  multiple = false,
  required = false,
  readOnly = false,
  size = "md",
  error = false,
}: SearchSelectProps) {
  const { darkMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [openUpward, setOpenUpward] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownStyles, setDropdownStyles] = useState<React.CSSProperties>({});

  const isSmall = size === "sm";

  useEffect(() => {
    if (isOpen && dropdownRef.current) {
      const rect = dropdownRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const dropdownHeight = isSmall ? 280 : 380;
      const spaceBelow = windowHeight - rect.bottom;
      
      const up = spaceBelow < dropdownHeight && rect.top > dropdownHeight;
      setOpenUpward(up);

      setDropdownStyles({
        position: 'fixed',
        left: rect.left,
        width: rect.width,
        ...(up ? { bottom: windowHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
        zIndex: 99999
      });
    }
  }, [isOpen, isSmall, searchTerm]);

  useEffect(() => {
    if (!isOpen) return;

    const handleScroll = (e: Event) => {
      const isDropdownScroll = (e.target as HTMLElement)?.closest?.('.search-select-dropdown');
      if (!isDropdownScroll) {
        setIsOpen(false);
      }
    };

    const handleResize = () => {
      if (dropdownRef.current) {
        const rect = dropdownRef.current.getBoundingClientRect();
        setDropdownStyles(prev => ({
          ...prev,
          left: rect.left,
          width: rect.width,
        }));
      }
    };

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isDropdownClick = (event.target as HTMLElement)?.closest?.('.search-select-dropdown');
      
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !isDropdownClick
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (option: Option) => {
    if (multiple) {
      const currentValues = Array.isArray(value) ? value : [];
      const newValues = currentValues.includes(option.value)
        ? currentValues.filter((v) => v !== option.value)
        : [...currentValues, option.value];
      onChange(newValues);
    } else {
      onChange(option.value);
      setIsOpen(false);
    }
    setSearchTerm("");
  };

  const handleRemoveValue = (optionValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (multiple) {
      const currentValues = Array.isArray(value) ? value : [];
      onChange(currentValues.filter((v) => v !== optionValue));
    } else {
      onChange("");
    }
  };

  const getSelectedLabels = () => {
    if (multiple && Array.isArray(value)) {
      return value.map(
        (v) => options.find((opt) => opt.value === v)?.label || v
      );
    }
    return options.find((opt) => opt.value === value)?.label || "";
  };

  return (
    <div className="relative group/select w-full" ref={dropdownRef}>
      <div
        className={`flex items-center justify-between transition-all duration-300 shadow-sm ${
          isSmall ? "px-3 py-2 border rounded-xl" : "px-5 py-4 border-2 rounded-2xl"
        } ${
          readOnly 
            ? "cursor-not-allowed opacity-50 bg-slate-50 dark:bg-slate-800/50" 
            : "cursor-pointer bg-white dark:bg-slate-900"
        } ${
          darkMode 
            ? `bg-slate-900 border-slate-700 ${isOpen ? 'ring-2 ring-blue-500/20 border-blue-500 shadow-xl' : 'hover:border-slate-600'}` 
            : `bg-white border-slate-200 ${isOpen ? 'ring-2 ring-blue-500/20 border-blue-500 shadow-lg' : 'hover:border-blue-300'}`
        } ${
          error ? "border-red-500 ring-4 ring-red-500/10" : ""
        }`}
        onClick={() => !readOnly && setIsOpen(!isOpen)}
      >
        <div className="flex-1 flex flex-wrap gap-2 items-center mr-2 min-w-0">
          {multiple ? (
            Array.isArray(value) && value.length > 0 ? (
              value.map((v) => (
                <span
                  key={v}
                  className={`inline-flex items-center rounded-xl text-xs font-bold uppercase tracking-[0.05em] border animate-in zoom-in-95 duration-200 ${
                    isSmall ? "px-2 py-0.5" : "px-3 py-1"
                  } ${
                    darkMode 
                      ? 'bg-blue-500/15 text-blue-400 border-blue-500/30' 
                      : 'bg-blue-50 text-blue-700 border-blue-100'
                  }`}
                >
                  {options.find((opt) => opt.value === v)?.label || v}
                  {!readOnly && (
                    <button
                      onClick={(e) => handleRemoveValue(v, e)}
                      className="ml-2 hover:text-red-500 transition-colors"
                    >
                      <X className={isSmall ? "w-2.5 h-2.5" : "w-3 h-3"} />
                    </button>
                  )}
                </span>
              ))
            ) : (
              <span className={`text-slate-400 font-medium italic opacity-70 truncate ${isSmall ? "text-xs" : "text-sm"}`}>{placeholder}</span>
            )
          ) : (
            <span className={`tracking-tight truncate ${
              isSmall ? "text-xs sm:text-sm font-semibold" : "text-sm sm:text-base font-bold"
            } ${value ? (darkMode ? 'text-white' : 'text-slate-900') : 'text-slate-400 italic opacity-70'}`}>
              {getSelectedLabels() || placeholder}
            </span>
          )}
        </div>
        <div className={`transition-all duration-300 flex-shrink-0 ${
          isSmall ? "p-1 rounded-lg" : "p-2 rounded-xl"
        } ${isOpen ? "bg-blue-600 text-white rotate-180" : "bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover/select:text-blue-500"}`}>
          <ChevronDown className={isSmall ? "w-4 h-4" : "w-5 h-5"} />
        </div>
      </div>

      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          className={`search-select-dropdown fixed bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden animate-in fade-in duration-200 ${
            openUpward 
              ? `${isSmall ? "rounded-xl mb-1" : "rounded-2xl mb-2"}` 
              : `${isSmall ? "rounded-xl mt-1" : "rounded-2xl mt-2"}`
          }`}
          style={dropdownStyles}
        >
          <div className={`${isSmall ? "p-2" : "p-3"} bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700`}>
            <div className="relative flex items-center">
              <Search className={`absolute text-blue-500 ${isSmall ? "left-2.5 w-4 h-4" : "left-3 w-4 h-4"}`} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Type to search..."
                className={`w-full text-xs sm:text-sm font-semibold transition-all border ${
                  isSmall ? "pl-8 pr-7 py-1.5 rounded-lg" : "pl-9 pr-8 py-2 rounded-xl border"
                } ${
                  darkMode 
                    ? 'bg-slate-900 border-slate-700 text-white focus:border-blue-500 focus:outline-none placeholder-slate-500' 
                    : 'bg-white border-slate-300 text-slate-900 focus:border-blue-500 focus:outline-none placeholder-slate-400'
                }`}
                onClick={(e) => e.stopPropagation()}
                autoFocus
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className={`absolute right-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
          <div className={`${isSmall ? "max-h-48" : "max-h-64"} overflow-y-auto p-1 custom-scrollbar`}>
            {filteredOptions.length > 0 ? (
              <div className="grid grid-cols-1 gap-0.5">
                {filteredOptions.map((option) => {
                  const isSelected = multiple
                    ? Array.isArray(value) && value.includes(option.value)
                    : value === option.value;
                  
                  return (
                    <div
                      key={option.value}
                      className={`text-xs sm:text-sm font-bold cursor-pointer transition-all duration-150 flex items-center justify-between group/opt ${
                        isSmall ? "px-2.5 py-1.5 rounded-lg" : "px-4 py-2.5 rounded-xl"
                      } ${
                        isSelected
                          ? darkMode ? 'bg-blue-600 text-white shadow-md' : 'bg-blue-600 text-white shadow-md'
                          : darkMode ? 'text-slate-300 hover:bg-slate-800 hover:text-white' : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                      onClick={() => handleSelect(option)}
                    >
                      <span className="tracking-tight truncate">{option.label}</span>
                      {isSelected && (
                        <div className="w-4 h-4 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 ml-2">
                          <span className="text-[9px] font-black text-white">✓</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={`${isSmall ? "py-4" : "py-8"} flex flex-col items-center justify-center text-slate-400`}>
                <Search className={`${isSmall ? "w-6 h-6 mb-1.5" : "w-8 h-8 mb-2"} opacity-30`} />
                <p className="text-xs font-semibold">No results found</p>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      {required && (
        <input
          type="text"
          tabIndex={-1}
          className="sr-only"
          required={
            required && (!value || (Array.isArray(value) && value.length === 0))
          }
          value={value ? "valid" : ""}
          onChange={() => {}}
        />
      )}
    </div>
  );
}
