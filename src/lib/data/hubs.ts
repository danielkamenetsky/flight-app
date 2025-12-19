export interface Hub {
  name: string;
  airports: string[];
  region: string;
}

export const hubs: Hub[] = [
  {
    name: "New York City",
    airports: ["JFK", "LGA", "EWR"],
    region: "northeast",
  },
  {
    name: "London",
    airports: ["LHR", "LGW", "STN"],
    region: "europe",
  },
  {
    name: "Toronto",
    airports: ["YYZ", "YTZ"],
    region: "canada",
  },
  {
    name: "Vancouver",
    airports: ["YVR"],
    region: "canada",
  },
  {
    name: "Los Angeles",
    airports: ["LAX", "BUR", "SNA"],
    region: "west",
  },
  {
    name: "San Francisco",
    airports: ["SFO", "OAK", "SJC"],
    region: "west",
  },
  {
    name: "Chicago",
    airports: ["ORD", "MDW"],
    region: "midwest",
  },
  {
    name: "Miami",
    airports: ["MIA", "FLL"],
    region: "florida",
  },
];

// Helper to get all airports for a hub by name
export function getHubAirports(hubName: string): string[] {
  const hub = hubs.find(
    (h) => h.name.toLowerCase() === hubName.toLowerCase()
  );
  return hub?.airports ?? [];
}

// Helper to find which hub an airport belongs to
export function findHubForAirport(airportCode: string): Hub | undefined {
  return hubs.find((h) =>
    h.airports.includes(airportCode.toUpperCase())
  );
}
