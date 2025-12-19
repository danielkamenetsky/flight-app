"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RouteSearchParams } from "@/lib/types";
import { airlinesByCategory } from "@/lib/data/airlineCodes";
import { FOCUSED_AIRLINES } from "@/lib/api/amadeus";
import { AirportSelect } from "@/components/AirportSelect";

// LocalStorage key
const PREFS_KEY = "standby-finder-prefs";

interface SearchPreferences {
  origin: string;
  selectedAirlines: string[];
  nonStopOnly: boolean;
  expandedCategories: string[];
}

function loadPreferences(): SearchPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const saved = localStorage.getItem(PREFS_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    // Validate structure
    if (typeof parsed.origin !== "string" || !Array.isArray(parsed.selectedAirlines)) {
      localStorage.removeItem(PREFS_KEY);
      return null;
    }
    return parsed;
  } catch {
    // Clear corrupted data
    localStorage.removeItem(PREFS_KEY);
    return null;
  }
}

function savePreferences(prefs: SearchPreferences) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

interface SearchFormProps {
  onSearch: (params: RouteSearchParams) => void;
  isLoading?: boolean;
}

export function SearchForm({ onSearch, isLoading = false }: SearchFormProps) {
  // Use stable defaults for SSR, then load from localStorage on mount
  const [origin, setOrigin] = useState("YYZ");
  const [destinations, setDestinations] = useState<string[]>([]);
  const [destinationInput, setDestinationInput] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [isRoundTrip, setIsRoundTrip] = useState(false);
  const [returnDate, setReturnDate] = useState("");
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>(FOCUSED_AIRLINES);
  const [nonStopOnly, setNonStopOnly] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<string[]>(["Canadian Majors", "US Majors"]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load preferences from localStorage after hydration
  useEffect(() => {
    const saved = loadPreferences();
    if (saved) {
      setOrigin(saved.origin);
      setSelectedAirlines(saved.selectedAirlines);
      setNonStopOnly(saved.nonStopOnly);
      setExpandedCategories(saved.expandedCategories);
    }
    setIsHydrated(true);
  }, []);

  // Save preferences when they change (only after hydration)
  useEffect(() => {
    if (isHydrated) {
      savePreferences({ origin, selectedAirlines, nonStopOnly, expandedCategories });
    }
  }, [origin, selectedAirlines, nonStopOnly, expandedCategories, isHydrated]);

  // Destination management
  const addDestination = (code: string) => {
    if (code && code.length >= 3 && !destinations.includes(code.toUpperCase())) {
      setDestinations((prev) => [...prev, code.toUpperCase()]);
      setDestinationInput("");
    }
  };

  const removeDestination = (code: string) => {
    setDestinations((prev) => prev.filter((d) => d !== code));
  };

  const handleAirlineToggle = (code: string) => {
    setSelectedAirlines((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleCategoryToggle = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleSelectCategory = (category: string) => {
    const codes = airlinesByCategory[category].map((a) => a.code);
    const allSelected = codes.every((c) => selectedAirlines.includes(c));

    if (allSelected) {
      setSelectedAirlines((prev) => prev.filter((c) => !codes.includes(c)));
    } else {
      setSelectedAirlines((prev) => [...new Set([...prev, ...codes])]);
    }
  };

  const handleSelectAll = () => {
    const allCodes = Object.values(airlinesByCategory)
      .flat()
      .map((a) => a.code);
    setSelectedAirlines(allCodes);
  };

  const handleClearAll = () => {
    setSelectedAirlines([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!origin || origin.length < 3) {
      alert("Please select an origin airport");
      return;
    }

    if (!departureDate) {
      alert("Please select a departure date");
      return;
    }

    if (isRoundTrip && !returnDate) {
      alert("Please select a return date for round-trip");
      return;
    }

    if (isRoundTrip && returnDate && returnDate < departureDate) {
      alert("Return date must be after departure date");
      return;
    }

    if (selectedAirlines.length === 0) {
      alert("Please select at least one airline");
      return;
    }

    const params: RouteSearchParams = {
      origin: origin.toUpperCase(),
      departureDate,
      returnDate: isRoundTrip && returnDate ? returnDate : undefined,
      interlineAirlines: selectedAirlines,
      nonStopOnly,
      maxResults: 250,
      destinations: destinations.length > 0 ? destinations : undefined,
    };

    onSearch(params);
  };

  // Get tomorrow's date as minimum date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  // Set default date to tomorrow if not set
  if (!departureDate) {
    setDepartureDate(minDate);
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3 sm:pb-4 px-3 sm:px-6">
        <CardTitle className="text-lg sm:text-xl">Search Flights</CardTitle>
      </CardHeader>
      <CardContent className="px-3 sm:px-6">
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {/* Origin & Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>From</Label>
              <AirportSelect
                value={origin}
                onChange={setOrigin}
                placeholder="Search origin..."
              />
            </div>
            <div className="space-y-2">
              <Label>To (optional)</Label>
              <AirportSelect
                value={destinationInput}
                onChange={(code) => {
                  if (code) {
                    addDestination(code);
                  }
                }}
                placeholder="Search destination..."
                allowEmpty
                emptyLabel="All major hubs"
              />
              {/* Selected destinations as chips */}
              {destinations.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {destinations.map((dest) => (
                    <span
                      key={dest}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-mono"
                    >
                      {dest}
                      <button
                        type="button"
                        onClick={() => removeDestination(dest)}
                        className="hover:text-destructive"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={() => setDestinations([])}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground -mt-3">
            Leave &quot;To&quot; empty to search all major hubs, or add specific destinations
          </p>

          {/* Trip Type Toggle */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={!isRoundTrip ? "default" : "outline"}
              size="sm"
              onClick={() => setIsRoundTrip(false)}
              className="flex-1"
            >
              One-way
            </Button>
            <Button
              type="button"
              variant={isRoundTrip ? "default" : "outline"}
              size="sm"
              onClick={() => setIsRoundTrip(true)}
              className="flex-1"
            >
              Round-trip
            </Button>
          </div>

          {/* Dates */}
          <div className={`grid gap-3 ${isRoundTrip ? "grid-cols-2" : "grid-cols-1"}`}>
            <div className="space-y-2">
              <Label htmlFor="departureDate">Departure</Label>
              <Input
                id="departureDate"
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                min={minDate}
              />
            </div>
            {isRoundTrip && (
              <div className="space-y-2">
                <Label htmlFor="returnDate">Return</Label>
                <Input
                  id="returnDate"
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  min={departureDate || minDate}
                />
              </div>
            )}
          </div>

          {/* Non-stop Toggle */}
          <label className="flex items-center gap-3 cursor-pointer p-2 rounded-md hover:bg-muted">
            <input
              type="checkbox"
              checked={nonStopOnly}
              onChange={(e) => setNonStopOnly(e.target.checked)}
              className="rounded h-4 w-4"
            />
            <span className="font-medium">Non-stop flights only</span>
          </label>

          {/* Airline Selection */}
          <div className="space-y-2 sm:space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Airlines ({selectedAirlines.length})</Label>
              <div className="flex gap-0.5">
                <Button type="button" variant="ghost" size="sm" onClick={handleSelectAll} className="h-7 text-xs px-2">
                  All
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={handleClearAll} className="h-7 text-xs px-2">
                  None
                </Button>
              </div>
            </div>

            {/* Porter Airlines - Primary */}
            <label className={`flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg border-2 cursor-pointer ${
              selectedAirlines.includes("PD")
                ? "border-primary bg-primary/10"
                : "border-muted hover:border-primary/50"
            }`}>
              <input
                type="checkbox"
                checked={selectedAirlines.includes("PD")}
                onChange={() => handleAirlineToggle("PD")}
                className="rounded h-4 w-4"
              />
              <div className="flex-1 min-w-0">
                <span className="font-semibold text-sm sm:text-base">Porter Airlines</span>
                <span className="text-muted-foreground ml-1 sm:ml-2 font-mono text-xs sm:text-sm">PD</span>
              </div>
              <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">My Airline</span>
            </label>

            <div className="space-y-2 max-h-[250px] sm:max-h-[400px] overflow-y-auto border rounded-md p-1.5 sm:p-2">
              {Object.entries(airlinesByCategory).map(([category, airlines]) => {
                const isExpanded = expandedCategories.includes(category);
                const selectedInCategory = airlines.filter((a) =>
                  selectedAirlines.includes(a.code)
                ).length;

                return (
                  <div key={category} className="border-b last:border-b-0 pb-2">
                    <div
                      className="flex items-center justify-between py-1 cursor-pointer hover:bg-muted rounded px-2"
                      onClick={() => handleCategoryToggle(category)}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{isExpanded ? "▼" : "▶"}</span>
                        <span className="font-medium text-sm">{category}</span>
                        <span className="text-xs text-muted-foreground">
                          ({selectedInCategory}/{airlines.length})
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectCategory(category);
                        }}
                      >
                        Toggle
                      </Button>
                    </div>

                    {isExpanded && (
                      <div className="grid grid-cols-1 gap-1 mt-1 ml-4">
                        {airlines.map((airline) => (
                          <label
                            key={airline.code}
                            className={`flex items-center gap-2 p-1.5 rounded cursor-pointer text-sm ${
                              selectedAirlines.includes(airline.code)
                                ? "bg-primary/10"
                                : "hover:bg-muted"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={selectedAirlines.includes(airline.code)}
                              onChange={() => handleAirlineToggle(airline.code)}
                              className="rounded h-3.5 w-3.5"
                            />
                            <span className="font-mono text-xs w-8">{airline.code}</span>
                            <span className="text-muted-foreground truncate">
                              {airline.name}
                            </span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Searching...
              </span>
            ) : (
              "Find Routes"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
