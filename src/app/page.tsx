"use client";

import { useState, useMemo } from "react";
import { SearchForm } from "@/components/SearchForm";
import { RouteGroup } from "@/components/RouteCard";
import { RouteSearchParams, StandbyRouteOption } from "@/lib/types";
import {
  discoverRoundTripRoutes,
  groupRoutesByDestination,
  getAirportName,
  ProgressCallback,
} from "@/lib/api/amadeus";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

interface SearchProgress {
  current: number;
  total: number;
  destination: string;
  routesFound: number;
}

type SortOption = "time" | "airline" | "duration" | "destination";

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
  const [showReturn, setShowReturn] = useState(false);

  // Get the active routes based on outbound/return toggle
  const activeRoutes = showReturn ? returnRoutes : routes;

  // Get unique airlines from results
  const uniqueAirlines = useMemo(() => {
    const airlines = new Set(activeRoutes.map((r) => r.airline));
    return Array.from(airlines).sort();
  }, [activeRoutes]);

  // Sort and filter routes
  const processedRoutes = useMemo(() => {
    let filtered = activeRoutes;

    // Apply airline filter
    if (filterAirline) {
      filtered = filtered.filter((r) => r.airline === filterAirline);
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
        default:
          return 0;
      }
    });
  }, [activeRoutes, sortBy, filterAirline]);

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

  const handleSearch = async (params: RouteSearchParams) => {
    setIsLoading(true);
    setHasSearched(true);
    setError(null);
    setSearchParams(params);
    setProgress(null);
    setRoutes([]);
    setReturnRoutes([]);
    setShowReturn(false);

    const onProgress: ProgressCallback = (p) => {
      setProgress(p);
    };

    try {
      const results = await discoverRoundTripRoutes(params, onProgress);
      setRoutes(results.outbound);
      if (results.return) {
        setReturnRoutes(results.return);
      }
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

  // Group routes by destination (using processed/filtered routes)
  const groupedRoutes = groupRoutesByDestination(processedRoutes);
  const sortedDestinations = Array.from(groupedRoutes.entries()).sort(
    ([, a], [, b]) => b.length - a.length
  );

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-end mb-2">
            <ThemeToggle />
          </div>
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight">
              Standby Route Finder
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Discover available interline routes from your airport
            </p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
          {/* Search Form */}
          <div className="lg:sticky lg:top-8 lg:self-start">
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
                <div className="flex items-center justify-between p-4 rounded-lg bg-card border">
                  <div>
                    <h2 className="text-xl font-semibold">
                      {showReturn ? "Return" : "Outbound"} Routes {showReturn ? "to" : "from"} {getAirportName(searchParams?.origin || "")}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {processedRoutes.length} flights to {groupedRoutes.size} destinations
                      {filterAirline && ` (filtered from ${showReturn ? returnRoutes.length : routes.length})`}
                    </p>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <p>{searchParams?.interlineAirlines.length} airlines searched</p>
                    <p>{searchParams?.nonStopOnly ? "Non-stop only" : "Including connections"}</p>
                  </div>
                </div>

                {/* Sort, Filter & Export Controls */}
                <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-muted/50 border">
                  {/* Sort */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Sort:</span>
                    <div className="flex gap-1">
                      {[
                        { value: "time", label: "Time" },
                        { value: "airline", label: "Airline" },
                        { value: "duration", label: "Duration" },
                        { value: "destination", label: "Dest" },
                      ].map((option) => (
                        <Button
                          key={option.value}
                          variant={sortBy === option.value ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSortBy(option.value as SortOption)}
                          className="h-7 text-xs"
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Filter by Airline */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Airline:</span>
                    <select
                      value={filterAirline}
                      onChange={(e) => setFilterAirline(e.target.value)}
                      className="h-7 text-xs rounded border bg-background px-2"
                    >
                      <option value="">All ({uniqueAirlines.length})</option>
                      {uniqueAirlines.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Export */}
                  <div className="ml-auto">
                    <Button variant="outline" size="sm" onClick={exportToCSV} className="h-7 text-xs">
                      Export CSV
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
