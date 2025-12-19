// Scoring weights configuration
// Adjust these to tune the scoring algorithm

export interface ScoringWeights {
  viability: number; // weight for flight viability score
  hubOptionality: number; // weight for routing flexibility
  hotelCost: number; // weight for accommodation costs
  confidence: number; // weight for data confidence
}

// Default weights - these should sum to 1.0
export const defaultWeights: ScoringWeights = {
  viability: 0.40, // Most important: can we get there?
  hubOptionality: 0.25, // Important: routing options
  hotelCost: 0.20, // Moderate: budget consideration
  confidence: 0.15, // Lower: data quality factor
};

// Risk tolerance adjustments
export const riskToleranceModifiers: Record<string, Partial<ScoringWeights>> = {
  conservative: {
    viability: 0.50, // More weight on reliable flights
    hubOptionality: 0.30, // More backup options
    hotelCost: 0.10,
    confidence: 0.10,
  },
  moderate: {
    viability: 0.40,
    hubOptionality: 0.25,
    hotelCost: 0.20,
    confidence: 0.15,
  },
  aggressive: {
    viability: 0.30, // Accept more risk
    hubOptionality: 0.20,
    hotelCost: 0.30, // Prioritize savings
    confidence: 0.20,
  },
};

// Budget sensitivity adjustments
export const budgetSensitivityModifiers: Record<string, Partial<ScoringWeights>> = {
  low: {
    hotelCost: 0.10, // Don't care much about cost
  },
  medium: {
    hotelCost: 0.20, // Moderate cost consideration
  },
  high: {
    hotelCost: 0.35, // Cost is very important
  },
};

// Viability score thresholds
export const viabilityThresholds = {
  excellent: 80, // Very likely to get on
  good: 60, // Good chances
  moderate: 40, // Might work out
  risky: 20, // Low probability
  veryRisky: 0, // Very unlikely
};

// Hotel cost index baselines (relative to US average)
export const hotelCostBaselines: Record<string, number> = {
  // Florida & Caribbean
  tampa: 0.85,
  miami: 1.15,
  "fort lauderdale": 0.95,
  "san juan": 1.10,
  cancun: 0.80,
  // Europe
  lisbon: 0.90,
  london: 1.50,
  paris: 1.40,
  amsterdam: 1.25,
  dublin: 1.20,
  barcelona: 1.00,
  rome: 1.10,
};
