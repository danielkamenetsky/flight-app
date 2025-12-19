import {
  Destination,
  DestinationResult,
  UserPreferences,
  FlightOption,
} from "../types";
import {
  defaultWeights,
  riskToleranceModifiers,
  budgetSensitivityModifiers,
  hotelCostBaselines,
  ScoringWeights,
} from "./weights";
import { hubs } from "../data/hubs";

/**
 * Pure function to score a destination based on user preferences
 * Returns a fully scored DestinationResult
 */
export function scoreDestination(
  destination: Destination,
  preferences: UserPreferences,
  flightOptions?: FlightOption[]
): DestinationResult {
  // Calculate individual scores
  const viabilityScore = calculateViabilityScore(destination, preferences, flightOptions);
  const hubOptionalityScore = calculateHubOptionalityScore(destination, preferences);
  const hotelCostIndex = getHotelCostIndex(destination);
  const confidenceScore = calculateConfidenceScore(destination, flightOptions);

  // Get adjusted weights based on user preferences
  const weights = getAdjustedWeights(preferences);

  // Calculate overall score
  const overallScore = calculateOverallScore(
    viabilityScore,
    hubOptionalityScore,
    hotelCostIndex,
    confidenceScore,
    weights
  );

  // Generate notes
  const notes = generateNotes(
    destination,
    viabilityScore,
    hubOptionalityScore,
    hotelCostIndex
  );

  return {
    destination,
    viabilityScore,
    hubOptionalityScore,
    hotelCostIndex,
    confidenceScore,
    overallScore,
    flightOptions,
    notes,
  };
}

/**
 * Calculate viability score based on flight availability
 */
function calculateViabilityScore(
  destination: Destination,
  preferences: UserPreferences,
  flightOptions?: FlightOption[]
): number {
  // If we have flight data, use it
  if (flightOptions && flightOptions.length > 0) {
    const avgLoadFactor =
      flightOptions.reduce((sum, f) => sum + (f.loadFactor ?? 70), 0) /
      flightOptions.length;

    // Lower load factor = higher viability for standby
    const viability = Math.max(0, 100 - avgLoadFactor);

    // Bonus for multiple flight options
    const optionsBonus = Math.min(20, flightOptions.length * 5);

    return Math.min(100, viability + optionsBonus);
  }

  // Default estimate based on destination characteristics
  // Popular destinations tend to have more flights but also more competition
  const regionScores: Record<string, number> = {
    florida: 65, // High frequency, moderate competition
    caribbean: 55, // Seasonal, moderate frequency
    europe: 50, // Large planes, but competitive routes
    asia: 45, // Long haul, fewer options
    "south-america": 50,
    "central-america": 55,
    africa: 40,
    oceania: 35,
  };

  return regionScores[destination.region] ?? 50;
}

/**
 * Calculate hub optionality score based on routing flexibility
 */
function calculateHubOptionalityScore(
  destination: Destination,
  preferences: UserPreferences
): number {
  let score = 50; // Base score

  // Check how many origin airports can reach this destination
  const originCount = preferences.originAirports.length;
  score += originCount * 10;

  // Check if destination is in a hub cluster
  const destHub = hubs.find((h) => h.airports.includes(destination.code));
  if (destHub) {
    // Destination is in a hub = more flexibility
    score += 15;
  }

  // Check if any origin is a major hub
  const originInHub = preferences.originAirports.some((origin) =>
    hubs.some((h) => h.airports.includes(origin))
  );
  if (originInHub) {
    score += 10;
  }

  // European destinations generally have good hub connectivity
  if (destination.region === "europe") {
    score += 10;
  }

  return Math.min(100, Math.max(0, score));
}

/**
 * Get hotel cost index for a destination
 */
function getHotelCostIndex(destination: Destination): number {
  const key = destination.name.toLowerCase();
  return hotelCostBaselines[key] ?? 1.0;
}

/**
 * Calculate confidence score based on data quality
 */
function calculateConfidenceScore(
  destination: Destination,
  flightOptions?: FlightOption[]
): number {
  let score = 50; // Base confidence

  // Higher confidence if we have real flight data
  if (flightOptions && flightOptions.length > 0) {
    score += 30;

    // Even higher if we have load factor data
    const hasLoadData = flightOptions.some((f) => f.loadFactor !== undefined);
    if (hasLoadData) {
      score += 15;
    }
  }

  // Major airports have more reliable data
  const majorAirports = ["LHR", "CDG", "AMS", "MIA", "JFK", "LAX"];
  if (majorAirports.includes(destination.code)) {
    score += 10;
  }

  return Math.min(100, score);
}

/**
 * Get adjusted weights based on user preferences
 */
function getAdjustedWeights(preferences: UserPreferences): ScoringWeights {
  const weights = { ...defaultWeights };

  // Apply risk tolerance modifier
  const riskMod = riskToleranceModifiers[preferences.riskTolerance];
  if (riskMod) {
    Object.assign(weights, riskMod);
  }

  // Apply budget sensitivity modifier
  const budgetMod = budgetSensitivityModifiers[preferences.budgetSensitivity];
  if (budgetMod) {
    weights.hotelCost = budgetMod.hotelCost ?? weights.hotelCost;
  }

  // Normalize weights to sum to 1
  const total = weights.viability + weights.hubOptionality + weights.hotelCost + weights.confidence;
  weights.viability /= total;
  weights.hubOptionality /= total;
  weights.hotelCost /= total;
  weights.confidence /= total;

  return weights;
}

/**
 * Calculate overall weighted score
 */
function calculateOverallScore(
  viabilityScore: number,
  hubOptionalityScore: number,
  hotelCostIndex: number,
  confidenceScore: number,
  weights: ScoringWeights
): number {
  // Convert hotel cost index to a score (lower cost = higher score)
  const hotelScore = Math.max(0, 100 - (hotelCostIndex - 0.5) * 50);

  return (
    viabilityScore * weights.viability +
    hubOptionalityScore * weights.hubOptionality +
    hotelScore * weights.hotelCost +
    confidenceScore * weights.confidence
  );
}

/**
 * Generate helpful notes based on scores
 */
function generateNotes(
  destination: Destination,
  viabilityScore: number,
  hubOptionalityScore: number,
  hotelCostIndex: number
): string[] {
  const notes: string[] = [];

  if (viabilityScore >= 70) {
    notes.push("High likelihood of getting on flights");
  } else if (viabilityScore < 40) {
    notes.push("Flights may be competitive - have backup plans");
  }

  if (hubOptionalityScore >= 70) {
    notes.push("Multiple routing options available");
  }

  if (hotelCostIndex < 0.9) {
    notes.push("Below-average hotel costs");
  } else if (hotelCostIndex > 1.2) {
    notes.push("Higher than average hotel costs");
  }

  if (destination.climate === "tropical") {
    notes.push("Warm weather destination");
  }

  return notes;
}

/**
 * Score multiple destinations and return sorted results
 */
export function scoreDestinations(
  destinations: Destination[],
  preferences: UserPreferences,
  flightOptionsMap?: Map<string, FlightOption[]>
): DestinationResult[] {
  const results = destinations.map((dest) =>
    scoreDestination(
      dest,
      preferences,
      flightOptionsMap?.get(dest.code)
    )
  );

  // Filter by region preference if specified
  const filtered =
    preferences.regionPreference && preferences.regionPreference !== "any"
      ? results.filter((r) => r.destination.region === preferences.regionPreference)
      : results;

  // Sort by overall score descending
  return filtered.sort((a, b) => b.overallScore - a.overallScore);
}
