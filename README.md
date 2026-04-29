# CampDate ⛺

**Pick your dates. We'll find your campsite.**

CampDate flips the traditional camping search experience: instead of picking a campground then checking availability, you lead with your dates and see every campground with confirmed open sites.

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS + Zustand
- **Backend**: Node.js + Express + TypeScript
- **Map**: Leaflet.js + OpenStreetMap (free, no API key required)
- **Data**: Recreation.gov RIDB API + availability API

## Project Structure

```
/client   → React frontend (Vite)
/server   → Express API + Recreation.gov proxy + 15-min cache
/shared   → TypeScript types shared between client and server
```

## Setup

### 1. Add your Recreation.gov API key

Edit `.env` in the project root:
```
RECREATION_GOV_API_KEY=your_actual_key_here
```
Get a free key at https://ridb.recreation.gov/

### 2. Install dependencies

```bash
npm install
```

### 3. Run in development

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/search` | Search available campgrounds by date range + state |
| GET | `/api/campgrounds/:id` | Get campground detail + availability calendar |

### Search request body

```json
{
  "arrivalDate": "2024-07-04",
  "departureDate": "2024-07-07",
  "state": "CA",
  "siteType": ["tent", "rv"],
  "petFriendly": false,
  "numPeople": 4
}
```

## Features

- **Date-first search** — pick dates first, get campgrounds second
- **Server-side availability filtering** — only returns campgrounds with open sites for your exact dates
- **15-minute response cache** — avoids Recreation.gov rate limits
- **Split list/map view** — Leaflet.js + OpenStreetMap, no credit card needed
- **Campground detail page** — photos, availability calendar, site list
- **Deep-link booking** — "Book Now" links directly to Recreation.gov
- **Favorites** — saved to localStorage via Zustand persist
- **Mobile-first** — responsive, toggle between list and map on mobile
- **Loading skeletons** — shimmer placeholders while fetching
- **Error states** — friendly messages for API failures, no results, invalid dates

## Build for production

```bash
npm run build
```

Output: `client/dist/` (static files), `server/dist/` (Node.js app)
