"use client";

import { useMemo, useState } from "react";
import { dialogFieldClassName } from "@/lib/form-field-styles";

type CatalogAutocompleteProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  suggestions: readonly string[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  /** Shown below the field when no error */
  hint?: string;
  error?: string | null;
  onBlur?: () => void;
};

export function CatalogAutocomplete({
  id,
  value,
  onChange,
  suggestions,
  placeholder,
  className = dialogFieldClassName,
  disabled,
  hint,
  error,
  onBlur,
}: CatalogAutocompleteProps) {
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return suggestions.slice(0, 12);
    return suggestions.filter((s) => s.toLowerCase().includes(q)).slice(0, 12);
  }, [suggestions, value]);

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        className={`${className}${error ? " border-red-400" : ""}`}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setTimeout(() => setOpen(false), 120);
          onBlur?.();
        }}
        autoComplete="off"
      />
      {open && filtered.length > 0 ? (
        <ul
          className="absolute z-30 mt-1 max-h-48 w-full overflow-auto rounded-xl border border-[#E5E7EB] bg-white py-1 shadow-lg"
          role="listbox"
        >
          {filtered.map((item) => (
            <li key={item}>
              <button
                type="button"
                className="block w-full px-3 py-2 text-left text-sm text-[#18181B] hover:bg-[#F8FAFC]"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(item);
                  setOpen(false);
                }}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-[#64748B]">{hint}</p>
      ) : null}
    </div>
  );
}
