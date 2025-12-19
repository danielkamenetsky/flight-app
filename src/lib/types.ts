// Destination types
export type Region =
  | "florida"
  | "caribbean"
  | "europe"
  | "asia"
  | "south-america"
  | "central-america"
  | "africa"
  | "oceania";

export type Climate =
  | "tropical"
  | "mediterranean"
  | "temperate"
  | "arid"
  | "continental"
  | "polar";

export interface Destination {
  code: string;
  name: string;
  region: Region;
  climate: Climate;
}

// Scored destination result
export interface DestinationResult {
  destination: Destination;
  viabilityScore: number; // 0-100: likelihood of getting on a flight
  hubOptionalityScore: number; // 0-100: flexibility in routing/hub options
  hotelCostIndex: number; // relative cost index (1 = average, <1 = cheaper, >1 = expensive)
  confidenceScore: number; // 0-100: confidence in our data/estimates
  overallScore: number; // weighted composite score
  flightOptions?: FlightOption[];
  notes?: string[];
}

// Flight option from API
export interface FlightOption {
  airline: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  departureTime: string;
  arrivalTime: string;
  aircraft?: string;
  seatsAvailable?: number;
  loadFactor?: number; // percentage of seats filled
  price?: number;
}

// User preferences for search
export interface UserPreferences {
  originAirports: string[]; // IATA codes of origin airports
  dateRange: {
    start: string; // ISO date string
    end: string; // ISO date string
  };
  regionPreference?: Region | "any";
  riskTolerance: RiskTolerance;
  budgetSensitivity: BudgetSensitivity;
  preferredClimates?: Climate[];
  maxConnections?: number;
  flexibleDates?: boolean;
}

// Risk tolerance levels
export type RiskTolerance = "conservative" | "moderate" | "aggressive";

// Budget sensitivity levels
export type BudgetSensitivity = "low" | "medium" | "high";

// Search results
export interface SearchResults {
  query: UserPreferences;
  results: DestinationResult[];
  searchedAt: string;
  dataFreshness: "live" | "cached" | "stale";
}

// API response types
export interface AmadeusFlightOffer {
  id: string;
  source: string;
  instantTicketingRequired: boolean;
  nonHomogeneous: boolean;
  oneWay: boolean;
  lastTicketingDate: string;
  numberOfBookableSeats: number;
  itineraries: Array<{
    duration: string;
    segments: Array<{
      departure: {
        iataCode: string;
        terminal?: string;
        at: string;
      };
      arrival: {
        iataCode: string;
        terminal?: string;
        at: string;
      };
      carrierCode: string;
      number: string;
      aircraft: {
        code: string;
      };
      operating?: {
        carrierCode: string;
      };
      duration: string;
      numberOfStops: number;
    }>;
  }>;
  price: {
    currency: string;
    total: string;
    base: string;
    grandTotal: string;
  };
}

export interface HotelOffer {
  hotelId: string;
  name: string;
  rating?: number;
  pricePerNight: number;
  currency: string;
  available: boolean;
}

// Standby Route Finder types
export interface StandbyRouteOption {
  destination: string;
  destinationName: string;
  airline: string;
  airlineName: string;
  flightNumber: string;
  departure: string;
  arrival: string;
  aircraft?: string;
  duration: string;
  hasGeneralAvailability: boolean;
  numberOfBookableSeats?: number;
  originAirport?: string; // For multi-airport city searches
  isReturn?: boolean; // True if this is a return flight
}

export interface RouteSearchResults {
  outbound: StandbyRouteOption[];
  return?: StandbyRouteOption[];
}

export interface RouteSearchParams {
  origin: string;
  departureDate: string;
  returnDate?: string; // Optional: for round-trip searches
  interlineAirlines: string[];
  maxResults?: number;
  nonStopOnly?: boolean;
  destination?: string; // Optional: if set, only search this destination (deprecated, use destinations)
  destinations?: string[]; // Optional: if set, search these specific destinations
}
