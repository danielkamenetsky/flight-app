"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StandbyRouteOption } from "@/lib/types";

interface RouteCardProps {
  route: StandbyRouteOption;
}

function formatTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function RouteCard({ route }: RouteCardProps) {
  const {
    airlineName,
    flightNumber,
    departure,
    arrival,
    aircraft,
    duration,
    numberOfBookableSeats,
    originAirport,
  } = route;

  // Seat availability: green 9+, yellow 5-8, red 0-4
  // COMMENTED OUT - Amadeus test API returns unreliable seat data
  // const getAvailabilityColor = (seats?: number) => {
  //   if (seats === undefined) return "bg-gray-400";
  //   if (seats >= 9) return "bg-green-500";
  //   if (seats >= 5) return "bg-yellow-500";
  //   return "bg-red-500";
  // };

  // const getAvailabilityLabel = (seats?: number) => {
  //   if (seats === undefined) return "?";
  //   if (seats >= 9) return "High";
  //   if (seats >= 5) return "Med";
  //   return "Low";
  // };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2 sm:gap-4">
          {/* Left: Flight Info */}
          <div className="flex-1 min-w-0">
            {/* Airline, Flight Number, and Origin */}
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3 flex-wrap">
              {originAirport && (
                <span className="font-mono text-[10px] sm:text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded shrink-0">
                  {originAirport}
                </span>
              )}
              <span className="font-medium text-foreground truncate">{airlineName}</span>
              <span className="font-mono shrink-0">{flightNumber}</span>
              {aircraft && (
                <span className="text-[10px] sm:text-xs bg-muted px-1 sm:px-1.5 py-0.5 rounded hidden sm:inline">
                  {aircraft}
                </span>
              )}
            </div>

            {/* Times */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="text-center">
                <div className="text-base sm:text-lg font-semibold">{formatTime(departure)}</div>
                <div className="text-[10px] sm:text-xs text-muted-foreground">{formatDate(departure)}</div>
              </div>
              <div className="flex-1 flex items-center gap-1 sm:gap-2">
                <div className="h-px flex-1 bg-border" />
                <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">
                  {duration}
                </span>
                <div className="h-px flex-1 bg-border" />
                <span className="text-muted-foreground text-sm">→</span>
              </div>
              <div className="text-center">
                <div className="text-base sm:text-lg font-semibold">{formatTime(arrival)}</div>
                <div className="text-[10px] sm:text-xs text-muted-foreground">{formatDate(arrival)}</div>
              </div>
            </div>
          </div>

          {/* Right: Availability - COMMENTED OUT due to unreliable test API data */}
          {/* <div className="flex flex-col items-end gap-0.5 sm:gap-1 shrink-0">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span
                className={`h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full ${getAvailabilityColor(numberOfBookableSeats)}`}
              />
              <span className="text-xs sm:text-sm">
                {getAvailabilityLabel(numberOfBookableSeats)}
              </span>
            </div>
            {numberOfBookableSeats !== undefined && (
              <span className="text-[10px] sm:text-xs text-muted-foreground">
                {numberOfBookableSeats} seat{numberOfBookableSeats !== 1 ? "s" : ""}
              </span>
            )}
          </div> */}
        </div>
      </CardContent>
    </Card>
  );
}

interface RouteGroupProps {
  destination: string;
  destinationName: string;
  routes: StandbyRouteOption[];
}

export function RouteGroup({ destination, destinationName, routes }: RouteGroupProps) {
  return (
    <div className="space-y-2 sm:space-y-3">
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        <h3 className="text-base sm:text-lg font-semibold">{destinationName}</h3>
        <Badge variant="secondary" className="font-mono text-xs">
          {destination}
        </Badge>
        <Badge variant="outline" className="text-xs">{routes.length} flight{routes.length !== 1 ? "s" : ""}</Badge>
      </div>
      <div className="space-y-1.5 sm:space-y-2">
        {routes.map((route) => (
          <RouteCard key={`${route.flightNumber}-${route.departure}`} route={route} />
        ))}
      </div>
    </div>
  );
}
