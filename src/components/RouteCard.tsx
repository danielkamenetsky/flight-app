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
    destination,
    destinationName,
    airline,
    airlineName,
    flightNumber,
    departure,
    arrival,
    aircraft,
    duration,
    hasGeneralAvailability,
    numberOfBookableSeats,
  } = route;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          {/* Left: Flight Info */}
          <div className="flex-1 min-w-0">
            {/* Destination */}
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg font-semibold">{destinationName}</span>
              <Badge variant="outline" className="font-mono">
                {destination}
              </Badge>
            </div>

            {/* Airline and Flight Number */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
              <span className="font-medium text-foreground">{airlineName}</span>
              <span className="font-mono">{flightNumber}</span>
              {aircraft && (
                <span className="text-xs bg-muted px-1.5 py-0.5 rounded">
                  {aircraft}
                </span>
              )}
            </div>

            {/* Times */}
            <div className="flex items-center gap-3">
              <div className="text-center">
                <div className="text-lg font-semibold">{formatTime(departure)}</div>
                <div className="text-xs text-muted-foreground">{formatDate(departure)}</div>
              </div>
              <div className="flex-1 flex items-center gap-2">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {duration}
                </span>
                <div className="h-px flex-1 bg-border" />
                <span className="text-muted-foreground">→</span>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold">{formatTime(arrival)}</div>
                <div className="text-xs text-muted-foreground">{formatDate(arrival)}</div>
              </div>
            </div>
          </div>

          {/* Right: Availability */}
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1.5">
              <span
                className={`h-3 w-3 rounded-full ${
                  hasGeneralAvailability ? "bg-green-500" : "bg-yellow-500"
                }`}
              />
              <span className="text-sm">
                {hasGeneralAvailability ? "Available" : "Limited"}
              </span>
            </div>
            {numberOfBookableSeats !== undefined && (
              <span className="text-xs text-muted-foreground">
                {numberOfBookableSeats} seat{numberOfBookableSeats !== 1 ? "s" : ""}
              </span>
            )}
          </div>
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
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold">{destinationName}</h3>
        <Badge variant="secondary" className="font-mono">
          {destination}
        </Badge>
        <Badge variant="outline">{routes.length} flight{routes.length !== 1 ? "s" : ""}</Badge>
      </div>
      <div className="space-y-2">
        {routes.map((route) => (
          <RouteCard key={`${route.flightNumber}-${route.departure}`} route={route} />
        ))}
      </div>
    </div>
  );
}
