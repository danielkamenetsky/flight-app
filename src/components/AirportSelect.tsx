"use client";

import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { searchAirports, getAirportByCode, Airport } from "@/lib/data/airports";

interface AirportSelectProps {
  value: string;
  onChange: (code: string) => void;
  placeholder?: string;
  allowEmpty?: boolean;
  emptyLabel?: string;
}

export function AirportSelect({
  value,
  onChange,
  placeholder = "Search airports...",
  allowEmpty = false,
  emptyLabel = "All destinations",
}: AirportSelectProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<Airport[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get display value
  const displayValue = value
    ? (() => {
        const airport = getAirportByCode(value);
        return airport ? `${airport.code} - ${airport.city}` : value;
      })()
    : "";

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value.toUpperCase();
    setQuery(newQuery);
    setIsOpen(true);
    setSelectedIndex(0);

    if (newQuery.length > 0) {
      setResults(searchAirports(newQuery, 8));
    } else {
      setResults([]);
    }
  };

  // Handle selection
  const handleSelect = (airport: Airport | null) => {
    if (airport) {
      onChange(airport.code);
      setQuery("");
    } else {
      onChange("");
      setQuery("");
    }
    setIsOpen(false);
    inputRef.current?.blur();
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    const totalItems = results.length + (allowEmpty ? 1 : 0);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % totalItems);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + totalItems) % totalItems);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (allowEmpty && selectedIndex === 0 && results.length > 0) {
        handleSelect(null);
      } else {
        const adjustedIndex = allowEmpty ? selectedIndex - 1 : selectedIndex;
        if (results[adjustedIndex]) {
          handleSelect(results[adjustedIndex]);
        } else if (query.length === 3) {
          // If 3 chars entered, accept as airport code
          onChange(query);
          setQuery("");
          setIsOpen(false);
        }
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setQuery("");
    }
  };

  // Handle focus
  const handleFocus = () => {
    setIsOpen(true);
    if (query.length > 0) {
      setResults(searchAirports(query, 8));
    }
  };

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative">
      <Input
        ref={inputRef}
        value={isOpen ? query : displayValue}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="uppercase font-mono"
      />

      {isOpen && (query.length > 0 || allowEmpty) && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-64 overflow-y-auto"
        >
          {/* Empty option */}
          {allowEmpty && (
            <div
              className={`px-3 py-2 cursor-pointer text-sm ${
                selectedIndex === 0
                  ? "bg-accent text-accent-foreground"
                  : "hover:bg-muted"
              }`}
              onClick={() => handleSelect(null)}
            >
              <span className="text-muted-foreground italic">{emptyLabel}</span>
            </div>
          )}

          {/* Results */}
          {results.map((airport, index) => {
            const adjustedIndex = allowEmpty ? index + 1 : index;
            return (
              <div
                key={airport.code}
                className={`px-3 py-2 cursor-pointer ${
                  selectedIndex === adjustedIndex
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-muted"
                }`}
                onClick={() => handleSelect(airport)}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-sm w-10">
                    {airport.code}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">{airport.city}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {airport.name}, {airport.country}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* No results */}
          {results.length === 0 && query.length > 0 && (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              {query.length === 3 ? (
                <span>
                  Press Enter to use <strong>{query}</strong>
                </span>
              ) : (
                "No airports found"
              )}
            </div>
          )}
        </div>
      )}

      {/* Clear button */}
      {value && (
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          onClick={() => {
            onChange("");
            setQuery("");
            inputRef.current?.focus();
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
}
