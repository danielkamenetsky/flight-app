"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DestinationResult } from "@/lib/types";

interface DestinationCardProps {
  result: DestinationResult;
  rank: number;
}

function ScoreBar({ score, label }: { score: number; label: string }) {
  const getColor = (score: number) => {
    if (score >= 70) return "bg-green-500";
    if (score >= 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{Math.round(score)}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-secondary">
        <div
          className={`h-2 rounded-full ${getColor(score)}`}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
    </div>
  );
}

function CostIndicator({ costIndex }: { costIndex: number }) {
  const getLabel = (cost: number) => {
    if (cost < 0.85) return { text: "Budget-friendly", color: "bg-green-100 text-green-800" };
    if (cost < 1.0) return { text: "Below average", color: "bg-green-50 text-green-700" };
    if (cost < 1.2) return { text: "Average", color: "bg-yellow-100 text-yellow-800" };
    if (cost < 1.4) return { text: "Above average", color: "bg-orange-100 text-orange-800" };
    return { text: "Expensive", color: "bg-red-100 text-red-800" };
  };

  const { text, color } = getLabel(costIndex);

  return (
    <Badge variant="secondary" className={color}>
      {text}
    </Badge>
  );
}

export function DestinationCard({ result, rank }: DestinationCardProps) {
  const { destination, viabilityScore, hubOptionalityScore, hotelCostIndex, confidenceScore, overallScore, notes } =
    result;

  const getClimateEmoji = (climate: string) => {
    switch (climate) {
      case "tropical":
        return "🌴";
      case "mediterranean":
        return "🌊";
      case "temperate":
        return "🌤️";
      case "arid":
        return "🏜️";
      default:
        return "✈️";
    }
  };

  const getRegionLabel = (region: string) => {
    return region
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <Card className="relative overflow-hidden">
      {/* Rank badge */}
      <div className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
        {rank}
      </div>

      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2">
          <span className="text-2xl">{getClimateEmoji(destination.climate)}</span>
          <div>
            <div className="text-xl">{destination.name}</div>
            <div className="text-sm font-normal text-muted-foreground">
              {destination.code} • {getRegionLabel(destination.region)}
            </div>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Overall Score */}
        <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-3">
          <span className="font-medium">Overall Score</span>
          <span className="text-2xl font-bold text-primary">
            {Math.round(overallScore)}
          </span>
        </div>

        {/* Individual Scores */}
        <div className="space-y-3">
          <ScoreBar score={viabilityScore} label="Flight Viability" />
          <ScoreBar score={hubOptionalityScore} label="Routing Options" />
          <ScoreBar score={confidenceScore} label="Data Confidence" />
        </div>

        {/* Hotel Cost */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Hotel Costs</span>
          <CostIndicator costIndex={hotelCostIndex} />
        </div>

        {/* Notes */}
        {notes && notes.length > 0 && (
          <div className="space-y-2 border-t pt-4">
            <p className="text-sm font-medium">Notes</p>
            <ul className="space-y-1">
              {notes.map((note, index) => (
                <li key={index} className="text-sm text-muted-foreground">
                  • {note}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
