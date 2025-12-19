// Airport data for autocomplete
export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
}

export const airports: Airport[] = [
  // Canada
  { code: "YYZ", name: "Toronto Pearson", city: "Toronto", country: "Canada" },
  { code: "YTZ", name: "Billy Bishop", city: "Toronto", country: "Canada" },
  { code: "YVR", name: "Vancouver International", city: "Vancouver", country: "Canada" },
  { code: "YUL", name: "Montréal-Trudeau", city: "Montreal", country: "Canada" },
  { code: "YYC", name: "Calgary International", city: "Calgary", country: "Canada" },
  { code: "YOW", name: "Ottawa International", city: "Ottawa", country: "Canada" },
  { code: "YWG", name: "Winnipeg Richardson", city: "Winnipeg", country: "Canada" },
  { code: "YHZ", name: "Halifax Stanfield", city: "Halifax", country: "Canada" },
  { code: "YEG", name: "Edmonton International", city: "Edmonton", country: "Canada" },
  { code: "YQB", name: "Québec City Jean Lesage", city: "Quebec City", country: "Canada" },
  { code: "YYJ", name: "Victoria International", city: "Victoria", country: "Canada" },
  { code: "YXE", name: "Saskatoon John G. Diefenbaker", city: "Saskatoon", country: "Canada" },
  { code: "YQR", name: "Regina International", city: "Regina", country: "Canada" },
  { code: "YLW", name: "Kelowna International", city: "Kelowna", country: "Canada" },
  { code: "YXU", name: "London International", city: "London", country: "Canada" },
  { code: "YKF", name: "Region of Waterloo", city: "Kitchener", country: "Canada" },
  { code: "YHM", name: "John C. Munro Hamilton", city: "Hamilton", country: "Canada" },

  // US - Northeast
  { code: "JFK", name: "John F. Kennedy", city: "New York", country: "USA" },
  { code: "LGA", name: "LaGuardia", city: "New York", country: "USA" },
  { code: "EWR", name: "Newark Liberty", city: "Newark", country: "USA" },
  { code: "BOS", name: "Logan International", city: "Boston", country: "USA" },
  { code: "PHL", name: "Philadelphia International", city: "Philadelphia", country: "USA" },
  { code: "DCA", name: "Reagan National", city: "Washington", country: "USA" },
  { code: "IAD", name: "Dulles International", city: "Washington", country: "USA" },
  { code: "BWI", name: "Baltimore/Washington", city: "Baltimore", country: "USA" },
  { code: "PIT", name: "Pittsburgh International", city: "Pittsburgh", country: "USA" },
  { code: "BUF", name: "Buffalo Niagara", city: "Buffalo", country: "USA" },
  { code: "ROC", name: "Greater Rochester", city: "Rochester", country: "USA" },
  { code: "SYR", name: "Syracuse Hancock", city: "Syracuse", country: "USA" },
  { code: "ALB", name: "Albany International", city: "Albany", country: "USA" },
  { code: "BDL", name: "Bradley International", city: "Hartford", country: "USA" },
  { code: "PVD", name: "T.F. Green", city: "Providence", country: "USA" },
  { code: "PWM", name: "Portland International Jetport", city: "Portland ME", country: "USA" },

  // US - Major Hubs
  { code: "ORD", name: "O'Hare International", city: "Chicago", country: "USA" },
  { code: "MDW", name: "Midway International", city: "Chicago", country: "USA" },
  { code: "LAX", name: "Los Angeles International", city: "Los Angeles", country: "USA" },
  { code: "SFO", name: "San Francisco International", city: "San Francisco", country: "USA" },
  { code: "DFW", name: "Dallas/Fort Worth", city: "Dallas", country: "USA" },
  { code: "ATL", name: "Hartsfield-Jackson", city: "Atlanta", country: "USA" },
  { code: "DEN", name: "Denver International", city: "Denver", country: "USA" },
  { code: "SEA", name: "Seattle-Tacoma", city: "Seattle", country: "USA" },
  { code: "MSP", name: "Minneapolis-Saint Paul", city: "Minneapolis", country: "USA" },
  { code: "DTW", name: "Detroit Metro", city: "Detroit", country: "USA" },
  { code: "CLT", name: "Charlotte Douglas", city: "Charlotte", country: "USA" },
  { code: "PHX", name: "Phoenix Sky Harbor", city: "Phoenix", country: "USA" },
  { code: "LAS", name: "Harry Reid International", city: "Las Vegas", country: "USA" },
  { code: "IAH", name: "George Bush Intercontinental", city: "Houston", country: "USA" },
  { code: "HOU", name: "William P. Hobby", city: "Houston", country: "USA" },

  // US - Florida
  { code: "MIA", name: "Miami International", city: "Miami", country: "USA" },
  { code: "FLL", name: "Fort Lauderdale-Hollywood", city: "Fort Lauderdale", country: "USA" },
  { code: "TPA", name: "Tampa International", city: "Tampa", country: "USA" },
  { code: "MCO", name: "Orlando International", city: "Orlando", country: "USA" },
  { code: "PBI", name: "Palm Beach International", city: "West Palm Beach", country: "USA" },
  { code: "RSW", name: "Southwest Florida", city: "Fort Myers", country: "USA" },
  { code: "JAX", name: "Jacksonville International", city: "Jacksonville", country: "USA" },
  { code: "SRQ", name: "Sarasota-Bradenton", city: "Sarasota", country: "USA" },

  // US - West Coast
  { code: "SAN", name: "San Diego International", city: "San Diego", country: "USA" },
  { code: "SJC", name: "San Jose International", city: "San Jose", country: "USA" },
  { code: "OAK", name: "Oakland International", city: "Oakland", country: "USA" },
  { code: "PDX", name: "Portland International", city: "Portland OR", country: "USA" },
  { code: "SMF", name: "Sacramento International", city: "Sacramento", country: "USA" },
  { code: "SNA", name: "John Wayne", city: "Orange County", country: "USA" },
  { code: "BUR", name: "Hollywood Burbank", city: "Burbank", country: "USA" },
  { code: "ONT", name: "Ontario International", city: "Ontario", country: "USA" },

  // US - Other
  { code: "AUS", name: "Austin-Bergstrom", city: "Austin", country: "USA" },
  { code: "SAT", name: "San Antonio International", city: "San Antonio", country: "USA" },
  { code: "MSY", name: "Louis Armstrong", city: "New Orleans", country: "USA" },
  { code: "BNA", name: "Nashville International", city: "Nashville", country: "USA" },
  { code: "RDU", name: "Raleigh-Durham", city: "Raleigh", country: "USA" },
  { code: "SLC", name: "Salt Lake City International", city: "Salt Lake City", country: "USA" },
  { code: "IND", name: "Indianapolis International", city: "Indianapolis", country: "USA" },
  { code: "CLE", name: "Cleveland Hopkins", city: "Cleveland", country: "USA" },
  { code: "CMH", name: "John Glenn Columbus", city: "Columbus", country: "USA" },
  { code: "CVG", name: "Cincinnati/Northern Kentucky", city: "Cincinnati", country: "USA" },
  { code: "MKE", name: "General Mitchell", city: "Milwaukee", country: "USA" },
  { code: "STL", name: "St. Louis Lambert", city: "St. Louis", country: "USA" },
  { code: "MCI", name: "Kansas City International", city: "Kansas City", country: "USA" },
  { code: "OMA", name: "Eppley Airfield", city: "Omaha", country: "USA" },
  { code: "HNL", name: "Daniel K. Inouye", city: "Honolulu", country: "USA" },
  { code: "OGG", name: "Kahului", city: "Maui", country: "USA" },
  { code: "ANC", name: "Ted Stevens Anchorage", city: "Anchorage", country: "USA" },

  // Caribbean
  { code: "SJU", name: "Luis Muñoz Marín", city: "San Juan", country: "Puerto Rico" },
  { code: "NAS", name: "Lynden Pindling", city: "Nassau", country: "Bahamas" },
  { code: "MBJ", name: "Sangster International", city: "Montego Bay", country: "Jamaica" },
  { code: "KIN", name: "Norman Manley", city: "Kingston", country: "Jamaica" },
  { code: "PUJ", name: "Punta Cana International", city: "Punta Cana", country: "Dominican Republic" },
  { code: "SDQ", name: "Las Américas", city: "Santo Domingo", country: "Dominican Republic" },
  { code: "AUA", name: "Queen Beatrix", city: "Aruba", country: "Aruba" },
  { code: "CUR", name: "Hato International", city: "Curaçao", country: "Curaçao" },
  { code: "SXM", name: "Princess Juliana", city: "St. Maarten", country: "St. Maarten" },
  { code: "BGI", name: "Grantley Adams", city: "Bridgetown", country: "Barbados" },
  { code: "GCM", name: "Owen Roberts", city: "Grand Cayman", country: "Cayman Islands" },
  { code: "POS", name: "Piarco International", city: "Port of Spain", country: "Trinidad" },

  // Mexico
  { code: "CUN", name: "Cancún International", city: "Cancún", country: "Mexico" },
  { code: "MEX", name: "Benito Juárez", city: "Mexico City", country: "Mexico" },
  { code: "GDL", name: "Miguel Hidalgo", city: "Guadalajara", country: "Mexico" },
  { code: "SJD", name: "Los Cabos", city: "San José del Cabo", country: "Mexico" },
  { code: "PVR", name: "Gustavo Díaz Ordaz", city: "Puerto Vallarta", country: "Mexico" },
  { code: "MTY", name: "Monterrey International", city: "Monterrey", country: "Mexico" },

  // Central/South America
  { code: "PTY", name: "Tocumen International", city: "Panama City", country: "Panama" },
  { code: "SJO", name: "Juan Santamaría", city: "San José", country: "Costa Rica" },
  { code: "BOG", name: "El Dorado", city: "Bogotá", country: "Colombia" },
  { code: "LIM", name: "Jorge Chávez", city: "Lima", country: "Peru" },
  { code: "SCL", name: "Arturo Merino Benítez", city: "Santiago", country: "Chile" },
  { code: "GRU", name: "São Paulo–Guarulhos", city: "São Paulo", country: "Brazil" },
  { code: "GIG", name: "Galeão–Antonio Carlos Jobim", city: "Rio de Janeiro", country: "Brazil" },
  { code: "EZE", name: "Ministro Pistarini", city: "Buenos Aires", country: "Argentina" },

  // Europe - UK & Ireland
  { code: "LHR", name: "Heathrow", city: "London", country: "UK" },
  { code: "LGW", name: "Gatwick", city: "London", country: "UK" },
  { code: "STN", name: "Stansted", city: "London", country: "UK" },
  { code: "LTN", name: "Luton", city: "London", country: "UK" },
  { code: "MAN", name: "Manchester", city: "Manchester", country: "UK" },
  { code: "EDI", name: "Edinburgh", city: "Edinburgh", country: "UK" },
  { code: "GLA", name: "Glasgow", city: "Glasgow", country: "UK" },
  { code: "BHX", name: "Birmingham", city: "Birmingham", country: "UK" },
  { code: "DUB", name: "Dublin", city: "Dublin", country: "Ireland" },
  { code: "SNN", name: "Shannon", city: "Shannon", country: "Ireland" },

  // Europe - Western
  { code: "CDG", name: "Charles de Gaulle", city: "Paris", country: "France" },
  { code: "ORY", name: "Orly", city: "Paris", country: "France" },
  { code: "NCE", name: "Nice Côte d'Azur", city: "Nice", country: "France" },
  { code: "AMS", name: "Schiphol", city: "Amsterdam", country: "Netherlands" },
  { code: "BRU", name: "Brussels", city: "Brussels", country: "Belgium" },
  { code: "FRA", name: "Frankfurt", city: "Frankfurt", country: "Germany" },
  { code: "MUC", name: "Munich", city: "Munich", country: "Germany" },
  { code: "ZRH", name: "Zurich", city: "Zurich", country: "Switzerland" },
  { code: "GVA", name: "Geneva", city: "Geneva", country: "Switzerland" },
  { code: "VIE", name: "Vienna International", city: "Vienna", country: "Austria" },

  // Europe - Southern
  { code: "MAD", name: "Adolfo Suárez Madrid–Barajas", city: "Madrid", country: "Spain" },
  { code: "BCN", name: "Barcelona–El Prat", city: "Barcelona", country: "Spain" },
  { code: "LIS", name: "Humberto Delgado", city: "Lisbon", country: "Portugal" },
  { code: "FCO", name: "Leonardo da Vinci–Fiumicino", city: "Rome", country: "Italy" },
  { code: "MXP", name: "Milan Malpensa", city: "Milan", country: "Italy" },
  { code: "VCE", name: "Marco Polo", city: "Venice", country: "Italy" },
  { code: "ATH", name: "Eleftherios Venizelos", city: "Athens", country: "Greece" },

  // Europe - Nordic
  { code: "CPH", name: "Copenhagen", city: "Copenhagen", country: "Denmark" },
  { code: "ARN", name: "Stockholm Arlanda", city: "Stockholm", country: "Sweden" },
  { code: "OSL", name: "Oslo Gardermoen", city: "Oslo", country: "Norway" },
  { code: "HEL", name: "Helsinki-Vantaa", city: "Helsinki", country: "Finland" },
  { code: "KEF", name: "Keflavík", city: "Reykjavik", country: "Iceland" },

  // Europe - Eastern
  { code: "WAW", name: "Warsaw Chopin", city: "Warsaw", country: "Poland" },
  { code: "PRG", name: "Václav Havel", city: "Prague", country: "Czech Republic" },
  { code: "BUD", name: "Budapest Ferenc Liszt", city: "Budapest", country: "Hungary" },

  // Middle East
  { code: "DXB", name: "Dubai International", city: "Dubai", country: "UAE" },
  { code: "AUH", name: "Abu Dhabi International", city: "Abu Dhabi", country: "UAE" },
  { code: "DOH", name: "Hamad International", city: "Doha", country: "Qatar" },
  { code: "IST", name: "Istanbul Airport", city: "Istanbul", country: "Turkey" },
  { code: "TLV", name: "Ben Gurion", city: "Tel Aviv", country: "Israel" },
  { code: "AMM", name: "Queen Alia", city: "Amman", country: "Jordan" },
  { code: "RUH", name: "King Khalid", city: "Riyadh", country: "Saudi Arabia" },
  { code: "JED", name: "King Abdulaziz", city: "Jeddah", country: "Saudi Arabia" },

  // Asia
  { code: "HKG", name: "Hong Kong International", city: "Hong Kong", country: "Hong Kong" },
  { code: "SIN", name: "Singapore Changi", city: "Singapore", country: "Singapore" },
  { code: "NRT", name: "Narita International", city: "Tokyo", country: "Japan" },
  { code: "HND", name: "Haneda", city: "Tokyo", country: "Japan" },
  { code: "ICN", name: "Incheon International", city: "Seoul", country: "South Korea" },
  { code: "PEK", name: "Beijing Capital", city: "Beijing", country: "China" },
  { code: "PVG", name: "Shanghai Pudong", city: "Shanghai", country: "China" },
  { code: "TPE", name: "Taiwan Taoyuan", city: "Taipei", country: "Taiwan" },
  { code: "BKK", name: "Suvarnabhumi", city: "Bangkok", country: "Thailand" },
  { code: "KUL", name: "Kuala Lumpur International", city: "Kuala Lumpur", country: "Malaysia" },
  { code: "MNL", name: "Ninoy Aquino", city: "Manila", country: "Philippines" },
  { code: "DEL", name: "Indira Gandhi", city: "New Delhi", country: "India" },
  { code: "BOM", name: "Chhatrapati Shivaji", city: "Mumbai", country: "India" },

  // Oceania
  { code: "SYD", name: "Sydney Kingsford Smith", city: "Sydney", country: "Australia" },
  { code: "MEL", name: "Melbourne", city: "Melbourne", country: "Australia" },
  { code: "BNE", name: "Brisbane", city: "Brisbane", country: "Australia" },
  { code: "AKL", name: "Auckland", city: "Auckland", country: "New Zealand" },
  { code: "NAN", name: "Nadi International", city: "Nadi", country: "Fiji" },

  // Africa
  { code: "JNB", name: "O.R. Tambo", city: "Johannesburg", country: "South Africa" },
  { code: "CPT", name: "Cape Town International", city: "Cape Town", country: "South Africa" },
  { code: "CAI", name: "Cairo International", city: "Cairo", country: "Egypt" },
  { code: "CMN", name: "Mohammed V", city: "Casablanca", country: "Morocco" },
  { code: "ADD", name: "Bole International", city: "Addis Ababa", country: "Ethiopia" },
  { code: "NBO", name: "Jomo Kenyatta", city: "Nairobi", country: "Kenya" },
  { code: "LOS", name: "Murtala Muhammed", city: "Lagos", country: "Nigeria" },
];

// Search airports by query (code, name, or city)
export function searchAirports(query: string, limit = 10): Airport[] {
  if (!query || query.length === 0) return [];

  const q = query.toLowerCase();

  return airports
    .filter(
      (a) =>
        a.code.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q)
    )
    .slice(0, limit);
}

// Get airport by code
export function getAirportByCode(code: string): Airport | undefined {
  return airports.find((a) => a.code === code.toUpperCase());
}

// City groups for multi-airport cities
export interface CityGroup {
  id: string; // e.g., "TOR" for Toronto
  name: string; // e.g., "Toronto (All Airports)"
  city: string;
  country: string;
  airports: string[]; // Airport codes
}

export const cityGroups: CityGroup[] = [
  // Canada
  { id: "TOR", name: "Toronto (All Airports)", city: "Toronto", country: "Canada", airports: ["YYZ", "YTZ", "YHM"] },

  // USA
  { id: "NYC", name: "New York (All Airports)", city: "New York", country: "USA", airports: ["JFK", "LGA", "EWR"] },
  { id: "WAS", name: "Washington DC (All Airports)", city: "Washington", country: "USA", airports: ["DCA", "IAD", "BWI"] },
  { id: "CHI", name: "Chicago (All Airports)", city: "Chicago", country: "USA", airports: ["ORD", "MDW"] },
  { id: "LAA", name: "Los Angeles (All Airports)", city: "Los Angeles", country: "USA", airports: ["LAX", "SNA", "BUR", "ONT"] },
  { id: "SFB", name: "San Francisco Bay (All Airports)", city: "San Francisco", country: "USA", airports: ["SFO", "OAK", "SJC"] },
  { id: "MFL", name: "Miami/Fort Lauderdale (All Airports)", city: "Miami", country: "USA", airports: ["MIA", "FLL", "PBI"] },
  { id: "DFW", name: "Dallas/Fort Worth (All Airports)", city: "Dallas", country: "USA", airports: ["DFW", "DAL"] },
  { id: "HOU", name: "Houston (All Airports)", city: "Houston", country: "USA", airports: ["IAH", "HOU"] },

  // UK
  { id: "LON", name: "London (All Airports)", city: "London", country: "UK", airports: ["LHR", "LGW", "STN", "LTN", "LCY"] },

  // France
  { id: "PAR", name: "Paris (All Airports)", city: "Paris", country: "France", airports: ["CDG", "ORY"] },

  // Japan
  { id: "TYO", name: "Tokyo (All Airports)", city: "Tokyo", country: "Japan", airports: ["NRT", "HND"] },
];

// Search both airports and city groups
export interface SearchResult {
  type: "airport" | "city";
  code: string; // Airport code or city group ID
  name: string;
  city: string;
  country: string;
  airports?: string[]; // For city groups, the list of airport codes
}

export function searchAirportsAndCities(query: string, limit = 10): SearchResult[] {
  if (!query || query.length === 0) return [];

  const q = query.toLowerCase();
  const results: SearchResult[] = [];

  // Search city groups first
  for (const group of cityGroups) {
    if (
      group.id.toLowerCase().includes(q) ||
      group.name.toLowerCase().includes(q) ||
      group.city.toLowerCase().includes(q)
    ) {
      results.push({
        type: "city",
        code: group.id,
        name: group.name,
        city: group.city,
        country: group.country,
        airports: group.airports,
      });
    }
  }

  // Then search individual airports
  for (const airport of airports) {
    if (
      airport.code.toLowerCase().includes(q) ||
      airport.name.toLowerCase().includes(q) ||
      airport.city.toLowerCase().includes(q)
    ) {
      results.push({
        type: "airport",
        code: airport.code,
        name: airport.name,
        city: airport.city,
        country: airport.country,
      });
    }
  }

  return results.slice(0, limit);
}

// Get city group by ID
export function getCityGroupById(id: string): CityGroup | undefined {
  return cityGroups.find((g) => g.id === id.toUpperCase());
}

// Check if a code is a city group
export function isCityGroup(code: string): boolean {
  return cityGroups.some((g) => g.id === code.toUpperCase());
}

// Get airport codes for a selection (either single airport or city group)
export function getAirportCodes(code: string): string[] {
  const group = getCityGroupById(code);
  if (group) {
    return group.airports;
  }
  return [code.toUpperCase()];
}
