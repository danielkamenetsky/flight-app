import { StandbyRouteOption, RouteSearchParams, RouteSearchResults } from "../types";
import { airlineCodeToName } from "../data/airlineCodes";
import { getAirportCodes } from "../data/airports";

// Amadeus API base URL (use test.api for test credentials, api for production)
const AMADEUS_BASE_URL = "https://test.api.amadeus.com";

// Rate limiting configuration
const RATE_LIMIT = {
  requestsPerSecond: 5, // Conservative limit
  delayBetweenRequests: 200, // 200ms between requests
  delayBetweenBatches: 1000, // 1 second between batches
  batchSize: 5, // Process 5 destinations at a time
  maxRetries: 2,
  retryDelay: 2000, // 2 seconds before retry
};

// Token cache
let accessToken: string | null = null;
let tokenExpiry: number = 0;

// ============================================
// TESTING MODE: Set to true for focused testing with limited API calls
// ============================================
const USE_FOCUSED_MODE = true;

// Focused destinations for testing (saves API calls)
const FOCUSED_HUB_DESTINATIONS = [
  // Toronto
  "YYZ", "YTZ",
  // Ottawa
  "YOW",
  // Vancouver
  "YVR",
  // New York
  "JFK", "EWR", "LGA",
  // Florida
  "MIA", "FLL", "TPA", "MCO", "PBI", "RSW",
  // London
  "LHR", "LGW",
  // Paris
  "CDG", "ORY",
  // Bahamas
  "NAS",
  // Mexico
  "CUN", "MEX", "GDL",
];

// Focused airlines for testing (Porter + major carriers with most routes)
export const FOCUSED_AIRLINES = [
  "PD", // Porter Airlines
  "WS", // WestJet
  "TS", // Air Transat
  "AA", // American Airlines
  "DL", // Delta
  "UA", // United
  "BA", // British Airways
  "AF", // Air France
  "AM", // Aeromexico
];

// Full hub destinations (used when USE_FOCUSED_MODE = false)
const FULL_HUB_DESTINATIONS = [
  // Canadian Hubs
  "YVR", "YYC", "YUL", "YOW", "YWG", "YHZ", "YEG", "YQB",
  // US Northeast
  "JFK", "EWR", "LGA", "BOS", "PHL", "DCA", "IAD", "BWI",
  // US Major Hubs
  "ORD", "LAX", "SFO", "DFW", "ATL", "MIA", "DEN", "SEA", "MSP", "DTW", "CLT",
  // Florida
  "FLL", "TPA", "MCO", "PBI", "RSW",
  // Caribbean & Mexico
  "CUN", "SJU", "MBJ", "NAS", "PUJ", "MEX", "GDL",
  // Europe
  "LHR", "LGW", "CDG", "AMS", "FRA", "MUC", "DUB", "LIS", "BCN", "FCO", "ZRH", "VIE",
  // Other International
  "HKG", "SIN", "NRT", "ICN", "DXB", "DOH",
];

// Active hub list based on mode
const HUB_DESTINATIONS = USE_FOCUSED_MODE ? FOCUSED_HUB_DESTINATIONS : FULL_HUB_DESTINATIONS;

// Airport name mapping
const airportNames: Record<string, string> = {
  // Canadian
  YYZ: "Toronto Pearson", YTZ: "Toronto Billy Bishop", YVR: "Vancouver",
  YUL: "Montreal", YYC: "Calgary", YOW: "Ottawa", YWG: "Winnipeg",
  YHZ: "Halifax", YEG: "Edmonton", YQB: "Quebec City",
  // US Northeast
  JFK: "New York JFK", EWR: "Newark", LGA: "New York LaGuardia",
  BOS: "Boston", PHL: "Philadelphia", DCA: "Washington Reagan",
  IAD: "Washington Dulles", BWI: "Baltimore",
  // US Major
  ORD: "Chicago O'Hare", LAX: "Los Angeles", SFO: "San Francisco",
  DFW: "Dallas/Fort Worth", ATL: "Atlanta", MIA: "Miami",
  DEN: "Denver", SEA: "Seattle", MSP: "Minneapolis", DTW: "Detroit",
  CLT: "Charlotte", PHX: "Phoenix", LAS: "Las Vegas",
  // Florida
  FLL: "Fort Lauderdale", TPA: "Tampa", MCO: "Orlando",
  PBI: "West Palm Beach", RSW: "Fort Myers",
  // Caribbean & Mexico
  CUN: "Cancun", SJU: "San Juan", MBJ: "Montego Bay",
  NAS: "Nassau", PUJ: "Punta Cana", MEX: "Mexico City", GDL: "Guadalajara",
  // Europe
  LHR: "London Heathrow", LGW: "London Gatwick", CDG: "Paris CDG", ORY: "Paris Orly",
  AMS: "Amsterdam", FRA: "Frankfurt", MUC: "Munich",
  DUB: "Dublin", LIS: "Lisbon", BCN: "Barcelona", FCO: "Rome",
  ZRH: "Zurich", VIE: "Vienna", MAD: "Madrid",
  // Asia & Middle East
  HKG: "Hong Kong", SIN: "Singapore", NRT: "Tokyo Narita",
  ICN: "Seoul", DXB: "Dubai", DOH: "Doha",
};

// Progress callback type
export type ProgressCallback = (progress: {
  current: number;
  total: number;
  destination: string;
  routesFound: number;
}) => void;

/**
 * Get OAuth2 access token from Amadeus
 */
async function getAccessToken(): Promise<string> {
  if (accessToken && Date.now() < tokenExpiry) {
    return accessToken;
  }

  const clientId = process.env.NEXT_PUBLIC_AMADEUS_API_KEY;
  const clientSecret = process.env.NEXT_PUBLIC_AMADEUS_API_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Amadeus API credentials not configured");
  }

  const response = await fetch(`${AMADEUS_BASE_URL}/v1/security/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get access token: ${error}`);
  }

  const data = await response.json();
  accessToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in - 300) * 1000;

  return accessToken as string;
}

/**
 * Sleep for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Make API request with retry logic
 */
async function fetchWithRetry(
  url: string,
  token: string,
  retries = RATE_LIMIT.maxRetries
): Promise<Response | null> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 429) {
        // Rate limited - wait and retry
        console.log(`Rate limited, waiting ${RATE_LIMIT.retryDelay}ms...`);
        await sleep(RATE_LIMIT.retryDelay * (attempt + 1));
        continue;
      }

      return response;
    } catch (error) {
      if (attempt === retries) throw error;
      await sleep(RATE_LIMIT.retryDelay);
    }
  }
  return null;
}

/**
 * Get airline name from code
 */
export function getAirlineName(code: string): string {
  return airlineCodeToName[code] || code;
}

/**
 * Get airport/city name from code
 */
export function getAirportName(code: string): string {
  return airportNames[code] || code;
}

/**
 * Calculate duration between two ISO datetime strings
 */
export function calculateDuration(departure: string, arrival: string): string {
  const dep = new Date(departure);
  const arr = new Date(arrival);
  const diffMs = arr.getTime() - dep.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `${hours}h ${mins}m`;
}

/**
 * Deduplicate routes by flight number and sort by departure time
 */
function deduplicateAndSort(routes: StandbyRouteOption[]): StandbyRouteOption[] {
  const seen = new Map<string, StandbyRouteOption>();

  for (const route of routes) {
    const key = `${route.flightNumber}-${route.departure}`;
    if (!seen.has(key)) {
      seen.set(key, route);
    }
  }

  return Array.from(seen.values()).sort(
    (a, b) => new Date(a.departure).getTime() - new Date(b.departure).getTime()
  );
}

/**
 * Search flights for a single destination
 */
async function searchDestination(
  origin: string,
  destination: string,
  departureDate: string,
  airlines: string[],
  nonStopOnly: boolean,
  token: string
): Promise<StandbyRouteOption[]> {
  const routes: StandbyRouteOption[] = [];

  const searchParams = new URLSearchParams({
    originLocationCode: origin,
    destinationLocationCode: destination,
    departureDate: departureDate,
    adults: "1",
    includedAirlineCodes: airlines.join(","),
    max: "50",
    currencyCode: "USD",
  });

  if (nonStopOnly) {
    searchParams.append("nonStop", "true");
  }

  const response = await fetchWithRetry(
    `${AMADEUS_BASE_URL}/v2/shopping/flight-offers?${searchParams}`,
    token
  );

  if (!response || !response.ok) {
    return routes;
  }

  const data = await response.json();

  if (!data.data || !Array.isArray(data.data)) {
    return routes;
  }

  for (const offer of data.data) {
    if (!offer.itineraries?.[0]?.segments) continue;

    const segment = offer.itineraries[0].segments[0];

    if (nonStopOnly && offer.itineraries[0].segments.length > 1) {
      continue;
    }

    routes.push({
      destination: segment.arrival.iataCode,
      destinationName: getAirportName(segment.arrival.iataCode),
      airline: segment.carrierCode,
      airlineName: getAirlineName(segment.carrierCode),
      flightNumber: `${segment.carrierCode}${segment.number}`,
      departure: segment.departure.at,
      arrival: segment.arrival.at,
      aircraft: segment.aircraft?.code,
      duration: calculateDuration(segment.departure.at, segment.arrival.at),
      hasGeneralAvailability: offer.numberOfBookableSeats > 0,
      numberOfBookableSeats: offer.numberOfBookableSeats,
    });
  }

  return routes;
}

/**
 * Discover standby routes with rate limiting and progress updates
 */
export async function discoverStandbyRoutes(
  params: RouteSearchParams,
  onProgress?: ProgressCallback
): Promise<StandbyRouteOption[]> {
  const token = await getAccessToken();
  const allRoutes: StandbyRouteOption[] = [];

  // Expand origin to multiple airports if it's a city group
  const originAirports = getAirportCodes(params.origin);
  const isMultiOrigin = originAirports.length > 1;

  console.log(`Searching from ${isMultiOrigin ? originAirports.join(", ") : params.origin}...`);

  // If a specific destination is provided, only search that one
  if (params.destination) {
    // Also expand destination if it's a city group
    const destAirports = getAirportCodes(params.destination);
    const totalSearches = originAirports.length * destAirports.length;
    let currentSearch = 0;

    console.log(`Searching ${destAirports.join(", ")} with ${params.interlineAirlines.length} airlines...`);

    for (const origin of originAirports) {
      for (const dest of destAirports) {
        currentSearch++;

        if (onProgress) {
          onProgress({
            current: currentSearch,
            total: totalSearches,
            destination: dest,
            routesFound: allRoutes.length,
          });
        }

        const routes = await searchDestination(
          origin,
          dest,
          params.departureDate,
          params.interlineAirlines,
          params.nonStopOnly || false,
          token
        );

        // Add origin airport to each route for clarity
        allRoutes.push(...routes.map(r => ({
          ...r,
          originAirport: origin, // Track which origin this came from
        })));

        // Delay between requests
        if (currentSearch < totalSearches) {
          await sleep(RATE_LIMIT.delayBetweenRequests);
        }
      }
    }

    if (onProgress) {
      onProgress({
        current: totalSearches,
        total: totalSearches,
        destination: params.destination.toUpperCase(),
        routesFound: allRoutes.length,
      });
    }

    return deduplicateAndSort(allRoutes);
  }

  // Otherwise, search all hub destinations from each origin airport
  // Filter out any origin airports from destinations
  const destinations = HUB_DESTINATIONS.filter((d) => !originAirports.includes(d));
  const totalSearches = originAirports.length * destinations.length;

  console.log(`Searching ${destinations.length} destinations from ${originAirports.length} origin(s)...`);

  // Process each origin airport
  let globalProgress = 0;
  for (const origin of originAirports) {
    // Process destinations in batches
    for (let i = 0; i < destinations.length; i += RATE_LIMIT.batchSize) {
      const batch = destinations.slice(i, i + RATE_LIMIT.batchSize);

      // Process batch sequentially with delays
      for (let j = 0; j < batch.length; j++) {
        const destination = batch[j];
        globalProgress++;

        try {
          const routes = await searchDestination(
            origin,
            destination,
            params.departureDate,
            params.interlineAirlines,
            params.nonStopOnly || false,
            token
          );

          // Add origin airport to each route for multi-origin searches
          allRoutes.push(...routes.map(r => ({
            ...r,
            originAirport: origin,
          })));

          // Report progress
          if (onProgress) {
            onProgress({
              current: globalProgress,
              total: totalSearches,
              destination: isMultiOrigin ? `${origin}→${destination}` : destination,
              routesFound: allRoutes.length,
            });
          }

          console.log(`[${globalProgress}/${totalSearches}] ${origin}→${destination}: ${routes.length} routes (total: ${allRoutes.length})`);
        } catch (error) {
          console.error(`Error searching ${origin}→${destination}:`, error);
        }

        // Delay between requests
        if (j < batch.length - 1) {
          await sleep(RATE_LIMIT.delayBetweenRequests);
        }
      }

      // Longer delay between batches
      if (i + RATE_LIMIT.batchSize < destinations.length) {
        await sleep(RATE_LIMIT.delayBetweenBatches);
      }
    }
  }

  return deduplicateAndSort(allRoutes);
}

/**
 * Search for round-trip routes (outbound + return)
 */
export async function discoverRoundTripRoutes(
  params: RouteSearchParams,
  onProgress?: ProgressCallback
): Promise<RouteSearchResults> {
  // Search outbound flights
  const outbound = await discoverStandbyRoutes(params, onProgress);

  // If no return date, just return outbound
  if (!params.returnDate || !params.destination) {
    return { outbound };
  }

  // Search return flights (swap origin and destination)
  const returnParams: RouteSearchParams = {
    ...params,
    origin: params.destination,
    destination: params.origin,
    departureDate: params.returnDate,
  };

  const returnFlights = await discoverStandbyRoutes(returnParams, (p) => {
    if (onProgress) {
      onProgress({
        ...p,
        destination: `Return: ${p.destination}`,
      });
    }
  });

  // Mark return flights
  const markedReturn = returnFlights.map((r) => ({ ...r, isReturn: true }));

  return {
    outbound,
    return: markedReturn,
  };
}

/**
 * Group routes by destination
 */
export function groupRoutesByDestination(
  routes: StandbyRouteOption[]
): Map<string, StandbyRouteOption[]> {
  const grouped = new Map<string, StandbyRouteOption[]>();

  for (const route of routes) {
    const existing = grouped.get(route.destination) || [];
    existing.push(route);
    grouped.set(route.destination, existing);
  }

  return grouped;
}

/**
 * Check if Amadeus credentials are configured
 */
export function isAmadeusConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_AMADEUS_API_KEY &&
    process.env.NEXT_PUBLIC_AMADEUS_API_SECRET
  );
}
