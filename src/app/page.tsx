"use client";

import { useState, useMemo, useEffect } from "react";
import { SearchForm } from "@/components/SearchForm";
import { RouteGroup } from "@/components/RouteCard";
import { RouteSearchParams, StandbyRouteOption, RouteSearchResults } from "@/lib/types";
import {
  discoverRoundTripRoutes,
  groupRoutesByDestination,
  getAirportName,
  getAirlineName,
  ProgressCallback,
} from "@/lib/api/amadeus";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getCached, setCache, getSearchCacheKey, getCacheInfo, clearCache, initCache } from "@/lib/cache";

interface SearchProgress {
  current: number;
  total: number;
  destination: string;
  routesFound: number;
}

type SortOption = "time" | "airline" | "duration" | "destination"; // | "availability" - commented out due to unreliable test API data

export default function Home() {
  const [routes, setRoutes] = useState<StandbyRouteOption[]>([]);
  const [returnRoutes, setReturnRoutes] = useState<StandbyRouteOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useState<RouteSearchParams | null>(null);
  const [progress, setProgress] = useState<SearchProgress | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("time");
  const [filterAirline, setFilterAirline] = useState<string>("");
  const [filterOrigin, setFilterOrigin] = useState<string>("");
  const [showReturn, setShowReturn] = useState(false);
  const [cacheInfo, setCacheInfo] = useState({ count: 0, size: "0 KB" });
  const [usedCache, setUsedCache] = useState(false);

  // Initialize cache and update info on mount
  useEffect(() => {
    initCache(); // Clear old/corrupted data
    setCacheInfo(getCacheInfo());
  }, []);

  // Update cache info after searches
  useEffect(() => {
    setCacheInfo(getCacheInfo());
  }, [routes]);

  // Get the active routes based on outbound/return toggle
  const activeRoutes = showReturn ? returnRoutes : routes;

  // Get unique airlines from results
  const uniqueAirlines = useMemo(() => {
    const airlines = new Set(activeRoutes.map((r) => r.airline));
    return Array.from(airlines).sort();
  }, [activeRoutes]);

  // Get unique origin airports from results
  const uniqueOrigins = useMemo(() => {
    const origins = new Set(activeRoutes.map((r) => r.originAirport).filter(Boolean));
    return Array.from(origins).sort() as string[];
  }, [activeRoutes]);

  // Sort and filter routes
  const processedRoutes = useMemo(() => {
    let filtered = activeRoutes;

    // Apply airline filter
    if (filterAirline) {
      filtered = filtered.filter((r) => r.airline === filterAirline);
    }

    // Apply origin airport filter
    if (filterOrigin) {
      filtered = filtered.filter((r) => r.originAirport === filterOrigin);
    }

    // Apply sorting
    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "time":
          return new Date(a.departure).getTime() - new Date(b.departure).getTime();
        case "airline":
          return a.airline.localeCompare(b.airline);
        case "duration":
          // Parse duration like "2h 30m" to minutes
          const parseDuration = (d: string) => {
            const match = d.match(/(\d+)h\s*(\d+)?m?/);
            if (!match) return 0;
            return parseInt(match[1]) * 60 + (parseInt(match[2]) || 0);
          };
          return parseDuration(a.duration) - parseDuration(b.duration);
        case "destination":
          return a.destination.localeCompare(b.destination);
        // COMMENTED OUT - Amadeus test API returns unreliable seat data
        // case "availability":
        //   const getPriority = (seats?: number) => {
        //     if (seats === undefined) return 4;
        //     if (seats >= 9) return 1;
        //     if (seats >= 5) return 2;
        //     return 3;
        //   };
        //   const priorityA = getPriority(a.numberOfBookableSeats);
        //   const priorityB = getPriority(b.numberOfBookableSeats);
        //   if (priorityA !== priorityB) return priorityA - priorityB;
        //   const seatsA = a.numberOfBookableSeats ?? -1;
        //   const seatsB = b.numberOfBookableSeats ?? -1;
        //   if (seatsA !== seatsB) return seatsB - seatsA;
        //   return new Date(a.departure).getTime() - new Date(b.departure).getTime();
        default:
          return 0;
      }
    });
  }, [activeRoutes, sortBy, filterAirline, filterOrigin]);

  // Export to CSV
  const exportToCSV = () => {
    const headers = ["Destination", "City", "Airline", "Flight", "Departure", "Arrival", "Duration", "Seats"];
    const rows = processedRoutes.map((r) => [
      r.destination,
      r.destinationName,
      r.airlineName,
      r.flightNumber,
      new Date(r.departure).toLocaleString(),
      new Date(r.arrival).toLocaleString(),
      r.duration,
      r.numberOfBookableSeats || "N/A",
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `standby-routes-${searchParams?.origin}-${searchParams?.departureDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSearch = async (params: RouteSearchParams, forceRefresh = false) => {
    setHasSearched(true);
    setError(null);
    setSearchParams(params);
    setShowReturn(false);
    setUsedCache(false);
    setFilterAirline("");
    setFilterOrigin("");

    // Check cache first (unless force refresh)
    const cacheKey = getSearchCacheKey(params);
    if (!forceRefresh) {
      const cached = getCached<RouteSearchResults>("search", cacheKey);
      if (cached) {
        console.log("Using cached results");
        setRoutes(cached.outbound);
        setReturnRoutes(cached.return || []);
        setUsedCache(true);
        return;
      }
    }

    // No cache, fetch from API
    setIsLoading(true);
    setProgress(null);
    setRoutes([]);
    setReturnRoutes([]);

    const onProgress: ProgressCallback = (p) => {
      setProgress(p);
    };

    try {
      const results = await discoverRoundTripRoutes(params, onProgress);
      setRoutes(results.outbound);
      if (results.return) {
        setReturnRoutes(results.return);
      }

      // Cache the results
      setCache("search", cacheKey, results);
    } catch (err) {
      console.error("Error searching routes:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to search routes. Please try again."
      );
      setRoutes([]);
      setReturnRoutes([]);
    } finally {
      setIsLoading(false);
      setProgress(null);
    }
  };

  const handleClearCache = () => {
    clearCache();
    setCacheInfo(getCacheInfo());
  };

  // Group routes by destination (using processed/filtered routes)
  const groupedRoutes = groupRoutesByDestination(processedRoutes);
  const sortedDestinations = Array.from(groupedRoutes.entries()).sort(
    ([, a], [, b]) => b.length - a.length
  );

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-4 sm:mb-8">
          <div className="flex justify-end items-center gap-2 mb-2">
            {cacheInfo.count > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearCache}
                className="h-7 text-xs text-muted-foreground"
              >
                Clear cache ({cacheInfo.count})
              </Button>
            )}
            <ThemeToggle />
          </div>
          <div className="text-center">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
              Standby Route Finder
            </h1>
            <p className="mt-1 sm:mt-2 text-sm sm:text-lg text-muted-foreground">
              Discover available interline routes from your airport
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:gap-8 lg:grid-cols-[380px_1fr]">
          {/* Search Form */}
          <div className="lg:sticky lg:top-4 lg:self-start">
            <SearchForm onSearch={handleSearch} isLoading={isLoading} />
          </div>

          {/* Results */}
          <div>
            {/* Progress Indicator */}
            {isLoading && progress && (
              <div className="mb-6 p-4 rounded-lg border bg-card">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">
                    Searching destinations...
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {progress.current}/{progress.total}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{
                      width: `${(progress.current / progress.total) * 100}%`,
                    }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    Currently: {getAirportName(progress.destination)} ({progress.destination})
                  </span>
                  <span>{progress.routesFound} routes found</span>
                </div>
              </div>
            )}

            {/* Loading State (before progress starts) */}
            {isLoading && !progress && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
                  <p className="text-muted-foreground">Initializing search...</p>
                </div>
              </div>
            )}

            {/* Error State */}
            {!isLoading && error && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
                <p className="text-destructive font-medium">Error</p>
                <p className="text-sm text-muted-foreground mt-1">{error}</p>
              </div>
            )}

            {/* No Results */}
            {!isLoading && hasSearched && !error && routes.length === 0 && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <p className="text-lg font-medium mb-2">No routes found</p>
                  <p className="text-muted-foreground">
                    Try selecting different airlines or a different date.
                  </p>
                </div>
              </div>
            )}

            {/* Results */}
            {!isLoading && routes.length > 0 && (
              <div className="space-y-6">
                {/* Outbound/Return Toggle (for round-trip) */}
                {returnRoutes.length > 0 && (
                  <div className="flex gap-2">
                    <Button
                      variant={!showReturn ? "default" : "outline"}
                      onClick={() => setShowReturn(false)}
                      className="flex-1"
                    >
                      Outbound ({routes.length})
                    </Button>
                    <Button
                      variant={showReturn ? "default" : "outline"}
                      onClick={() => setShowReturn(true)}
                      className="flex-1"
                    >
                      Return ({returnRoutes.length})
                    </Button>
                  </div>
                )}

                {/* Summary */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 sm:p-4 rounded-lg bg-card border">
                  <div>
                    <h2 className="text-lg sm:text-xl font-semibold">
                      {showReturn ? "Return" : "Outbound"} Routes {showReturn ? "to" : "from"} {getAirportName(searchParams?.origin || "")}
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {processedRoutes.length} flights to {groupedRoutes.size} destinations
                      {(filterAirline || filterOrigin) && ` (filtered from ${showReturn ? returnRoutes.length : routes.length})`}
                    </p>
                    {usedCache && (
                      <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                        <span>Cached results</span>
                        <Button
                          variant="link"
                          size="sm"
                          className="h-auto p-0 text-xs underline"
                          onClick={() => searchParams && handleSearch(searchParams, true)}
                        >
                          Refresh
                        </Button>
                      </p>
                    )}
                  </div>
                  <div className="text-left sm:text-right text-xs sm:text-sm text-muted-foreground">
                    <p>{searchParams?.interlineAirlines.length} airlines searched</p>
                    <p>{searchParams?.nonStopOnly ? "Non-stop only" : "Including connections"}</p>
                  </div>
                </div>

                {/* Sort, Filter & Export Controls */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg bg-muted/50 border">
                  {/* Sort */}
                  <div className="flex items-center gap-1 sm:gap-2">
                    <span className="text-xs sm:text-sm font-medium">Sort:</span>
                    <div className="flex gap-0.5 sm:gap-1 flex-wrap">
                      {[
                        { value: "time", label: "Time" },
                        // { value: "availability", label: "Seats" }, // Commented out - unreliable test API data
                        { value: "airline", label: "Airline" },
                        { value: "duration", label: "Dur" },
                        { value: "destination", label: "Dest" },
                      ].map((option) => (
                        <Button
                          key={option.value}
                          variant={sortBy === option.value ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSortBy(option.value as SortOption)}
                          className="h-6 sm:h-7 text-[10px] sm:text-xs px-1.5 sm:px-2"
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Filter by Origin Airport */}
                  {uniqueOrigins.length > 1 && (
                    <div className="flex items-center gap-1 sm:gap-2">
                      <span className="text-xs sm:text-sm font-medium">From:</span>
                      <select
                        value={filterOrigin}
                        onChange={(e) => setFilterOrigin(e.target.value)}
                        className="h-6 sm:h-7 text-xs rounded border bg-background px-1 sm:px-2"
                      >
                        <option value="">All ({uniqueOrigins.length})</option>
                        {uniqueOrigins.map((code) => (
                          <option key={code} value={code}>
                            {code}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Filter by Airline */}
                  <div className="flex items-center gap-1 sm:gap-2">
                    <span className="text-xs sm:text-sm font-medium">Airline:</span>
                    <select
                      value={filterAirline}
                      onChange={(e) => setFilterAirline(e.target.value)}
                      className="h-6 sm:h-7 text-xs rounded border bg-background px-1 sm:px-2"
                    >
                      <option value="">All ({uniqueAirlines.length})</option>
                      {uniqueAirlines.map((code) => (
                        <option key={code} value={code}>
                          {getAirlineName(code)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Export */}
                  <div className="ml-auto">
                    <Button variant="outline" size="sm" onClick={exportToCSV} className="h-6 sm:h-7 text-[10px] sm:text-xs px-2">
                      Export
                    </Button>
                  </div>
                </div>

                {/* Grouped Routes */}
                <div className="space-y-8">
                  {sortedDestinations.map(([destination, destRoutes]) => (
                    <RouteGroup
                      key={destination}
                      destination={destination}
                      destinationName={getAirportName(destination)}
                      routes={destRoutes}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Initial State */}
            {!hasSearched && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center max-w-md">
                  <p className="text-lg font-medium mb-2">Ready to search?</p>
                  <p className="text-muted-foreground">
                    Select your origin airport and interline airlines to discover
                    available standby routes. The search will check ~50 major hub
                    destinations with rate limiting to avoid API limits.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
