# Standby Route Finder

A web app for airline employees and their families to discover available standby/interline flight options. Search across 125+ interline partner airlines to find the best routes for non-revenue travel.

## What is Standby Travel?

Airline employees can fly standby (space-available) on their own airline and interline partners at heavily discounted rates. The challenge is knowing which flights have availability. This app helps by:

- Searching multiple airlines at once for available seats
- Showing all flight options to your destination(s)
- Letting you compare times, durations, and carriers
- Working from your phone so you can check at the airport

## Features

### Search
- **Airport Autocomplete** - Search 180+ airports by code, city, or name
- **Multi-Airport Cities** - Search "Toronto All" to check YYZ + YTZ together
- **Multiple Destinations** - Add several destinations to search at once
- **One-way or Round-trip** - Toggle between trip types
- **Non-stop Filter** - Optionally exclude connecting flights

### Airlines
- **125+ Interline Airlines** - Organized by region (Canadian, US, European, Asian, etc.)
- **Quick Airline Selection** - Toggle entire categories at once
- **Porter Airlines Highlighted** - Primary airline checkbox for quick access
- **Saved Preferences** - Your airline selections persist between sessions

### Results
- **Grouped by Destination** - See all flights to each city together
- **Sort Options** - By departure time, airline, duration, or destination
- **Filter by Airline** - Narrow down to specific carriers
- **Filter by Origin** - When searching from multiple airports
- **CSV Export** - Download results as spreadsheet

### Technical
- **Smart Caching** - Results cached for 30 minutes to save API calls
- **Rate Limiting** - Built-in throttling to avoid API limits
- **Mobile Responsive** - Works great on phones (PWA-ready)
- **Dark Mode** - Toggle between light and dark themes

## Getting Started

### Prerequisites
- Node.js 18+
- Amadeus API credentials (free tier available)

### Installation

```bash
# Clone the repository
git clone https://github.com/danielkamenetsky/flight-app.git
cd flight-app

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
```

### Amadeus API Setup

1. Create a free account at [Amadeus for Developers](https://developers.amadeus.com/)
2. Create a new app in your dashboard
3. Copy your API Key and API Secret
4. Add them to `.env.local`:

```env
NEXT_PUBLIC_AMADEUS_API_KEY=your_api_key_here
NEXT_PUBLIC_AMADEUS_API_SECRET=your_api_secret_here
```

**Note:** The free tier includes 2,000 API calls/month. Each destination searched uses 1 call.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_AMADEUS_API_KEY`
   - `NEXT_PUBLIC_AMADEUS_API_SECRET`
4. Deploy

Or deploy via CLI:
```bash
npm install -g vercel
vercel --prod
```

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS
- **UI Components:** shadcn/ui
- **Flight Data:** Amadeus Flight Offers API
- **Language:** TypeScript

## Project Structure

```
src/
├── app/
│   ├── page.tsx          # Main search page
│   ├── layout.tsx        # Root layout with PWA config
│   └── globals.css       # Global styles
├── components/
│   ├── SearchForm.tsx    # Search form with airline selection
│   ├── RouteCard.tsx     # Flight result cards
│   ├── AirportSelect.tsx # Airport autocomplete dropdown
│   └── ui/               # shadcn/ui components
└── lib/
    ├── api/
    │   └── amadeus.ts    # Amadeus API integration
    ├── data/
    │   ├── airports.ts   # Airport database
    │   └── airlineCodes.ts # Airline code mappings
    ├── cache.ts          # LocalStorage caching
    └── types.ts          # TypeScript types
```

## API Limits

The Amadeus test environment has these limits:
- **2,000 calls/month** (free tier)
- **~10 requests/second** rate limit

The app is configured to:
- Search ~25 major hub destinations by default
- Use 200ms delays between requests
- Cache results for 30 minutes
- Show a progress bar during searches

## Known Limitations

- **Test API Data:** Amadeus test environment returns simulated data. Seat availability numbers may not reflect real-world availability.
- **Interline Coverage:** Not all airline partnerships are reflected in the API.
- **Cache Persistence:** Cached results are stored in localStorage and cleared when you clear browser data.

## License

MIT
