"use client";

import { useState } from "react";
import { SearchForm } from "@/components/SearchForm";
import { RouteGroup } from "@/components/RouteCard";
import { RouteSearchParams, StandbyRouteOption } from "@/lib/types";
import {
  discoverStandbyRoutes,
  groupRoutesByDestination,
  getAirportName,
  ProgressCallback,
} from "@/lib/api/amadeus";

interface SearchProgress {
  current: number;
  total: number;
  destination: string;
  routesFound: number;
}

export default function Home() {
  const [routes, setRoutes] = useState<StandbyRouteOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useState<RouteSearchParams | null>(null);
  const [progress, setProgress] = useState<SearchProgress | null>(null);

  const handleSearch = async (params: RouteSearchParams) => {
    setIsLoading(true);
    setHasSearched(true);
    setError(null);
    setSearchParams(params);
    setProgress(null);
    setRoutes([]);

    const onProgress: ProgressCallback = (p) => {
      setProgress(p);
    };

    try {
      const results = await discoverStandbyRoutes(params, onProgress);
      setRoutes(results);
    } catch (err) {
      console.error("Error searching routes:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to search routes. Please try again."
      );
      setRoutes([]);
    } finally {
      setIsLoading(false);
      setProgress(null);
    }
  };

  // Group routes by destination
  const groupedRoutes = groupRoutesByDestination(routes);
  const sortedDestinations = Array.from(groupedRoutes.entries()).sort(
    ([, a], [, b]) => b.length - a.length
  );

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight">
            Standby Route Finder
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Discover available interline routes from your airport
          </p>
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
                {/* Summary */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-card border">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Routes from {getAirportName(searchParams?.origin || "")}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {routes.length} flights to {groupedRoutes.size} destinations
                    </p>
                  </div>
                  <div className="text-right text-sm text-muted-foreground">
                    <p>{searchParams?.interlineAirlines.length} airlines searched</p>
                    <p>{searchParams?.nonStopOnly ? "Non-stop only" : "Including connections"}</p>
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
