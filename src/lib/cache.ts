// Cache utility for route data
// Flight schedules are stable, so we cache them with a longer TTL
// Seat availability is more dynamic

const CACHE_KEY_PREFIX = "standby-cache-";
const CACHE_VERSION = "v2"; // Increment to clear old cache
const CACHE_VERSION_KEY = "standby-cache-version";
const SCHEDULE_TTL_HOURS = 12; // Flight schedules valid for 12 hours
const SEATS_TTL_MINUTES = 30; // Seat counts valid for 30 minutes

// Clear all old data on version mismatch
export function initCache(): void {
  if (typeof window === "undefined") return;
  try {
    const currentVersion = localStorage.getItem(CACHE_VERSION_KEY);
    if (currentVersion !== CACHE_VERSION) {
      // Clear all app data
      const keys = Object.keys(localStorage);
      for (const key of keys) {
        if (key.startsWith("standby-")) {
          localStorage.removeItem(key);
        }
      }
      localStorage.setItem(CACHE_VERSION_KEY, CACHE_VERSION);
    }
  } catch {
    // Ignore
  }
}

interface CachedData<T> {
  data: T;
  timestamp: number;
  ttl: number; // in milliseconds
}

function getCacheKey(type: "schedule" | "search", params: string): string {
  return `${CACHE_KEY_PREFIX}${type}-${params}`;
}

export function getCached<T>(type: "schedule" | "search", params: string): T | null {
  if (typeof window === "undefined") return null;

  try {
    const key = getCacheKey(type, params);
    const cached = localStorage.getItem(key);

    if (!cached) return null;

    const parsed: CachedData<T> = JSON.parse(cached);

    // Validate structure
    if (!parsed || typeof parsed.timestamp !== "number" || !parsed.data) {
      localStorage.removeItem(key);
      return null;
    }

    const now = Date.now();

    // Check if cache is still valid
    if (now - parsed.timestamp > parsed.ttl) {
      localStorage.removeItem(key);
      return null;
    }

    return parsed.data;
  } catch {
    // Clear corrupted cache entry
    try {
      const key = getCacheKey(type, params);
      localStorage.removeItem(key);
    } catch { /* ignore */ }
    return null;
  }
}

export function setCache<T>(type: "schedule" | "search", params: string, data: T): void {
  if (typeof window === "undefined") return;

  try {
    const key = getCacheKey(type, params);
    const ttl = type === "schedule"
      ? SCHEDULE_TTL_HOURS * 60 * 60 * 1000
      : SEATS_TTL_MINUTES * 60 * 1000;

    const cached: CachedData<T> = {
      data,
      timestamp: Date.now(),
      ttl,
    };

    localStorage.setItem(key, JSON.stringify(cached));
  } catch {
    // Storage full or other error - ignore
  }
}

export function clearCache(): void {
  if (typeof window === "undefined") return;

  try {
    const keys = Object.keys(localStorage);
    for (const key of keys) {
      if (key.startsWith(CACHE_KEY_PREFIX)) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore errors
  }
}

// Generate a cache key from search params
export function getSearchCacheKey(params: {
  origin: string;
  departureDate: string;
  destinations?: string[];
  interlineAirlines: string[];
  nonStopOnly?: boolean;
}): string {
  const destKey = params.destinations?.sort().join(",") || "all";
  const airlinesKey = params.interlineAirlines.slice().sort().join(",");
  return `${params.origin}-${params.departureDate}-${destKey}-${airlinesKey}-${params.nonStopOnly ? "ns" : "conn"}`;
}

// Get cache info for display
export function getCacheInfo(): { count: number; size: string } {
  if (typeof window === "undefined") return { count: 0, size: "0 KB" };

  try {
    const keys = Object.keys(localStorage);
    let count = 0;
    let totalSize = 0;

    for (const key of keys) {
      if (key.startsWith(CACHE_KEY_PREFIX)) {
        count++;
        const value = localStorage.getItem(key);
        if (value) {
          totalSize += value.length * 2; // Rough estimate in bytes (UTF-16)
        }
      }
    }

    const sizeKB = (totalSize / 1024).toFixed(1);
    return { count, size: `${sizeKB} KB` };
  } catch {
    return { count: 0, size: "0 KB" };
  }
}
