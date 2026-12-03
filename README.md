# Gulfstone & Linen — Southwest Florida Luxury Cleaning Subscription Site

Full-width, high-converting residential cleaning subscription website for Southwest Florida (Naples, Bonita Springs, Estero, Marco Island, Fort Myers, Sanibel & Captiva) with a simple Express backend for bookings, photo uploads, route availability, and concierge chat.

## Features
- **3 Monthly Subscription Tiers**: Coastal Breeze ($480/mo), Gulf Estate ($890/mo), and Sanctuary Reserve ($1,650/mo) with synced cards, side-by-side comparison matrix, and mobile stacked view.
- **60-Second Home Estimator**: Interactive square-footage slider and coastal add-on toggles that recommend a tier and pre-fill the quote form.
- **50-Point Room-by-Room Explorer**: Interactive tabs for Kitchen & Quartz, Primary Bath & Marble, Lanai & Impact Glass, and Suites & Great Room.
- **Live Route Availability Bar**: Authentic SWFL route-capacity indicators.
- **Flexible Consultation Flow**: In-Person Walkthrough, Live Video Call (FaceTime, Zoom, Google Meet, WhatsApp), or Submit Home Photos (drag-and-drop multi-image upload).
- **Intercom-Style Concierge Chat**: Floating messenger widget with quick consultation shortcuts and live `/api/chat` logging.
- **Simple Node/Express Backend (`server/index.ts`)**:
  - `GET /api/health`
  - `GET /api/availability`
  - `POST /api/bookings` (accepts `multipart/form-data` with up to 10 uploaded photos saved to `server/uploads/` and persisted to `server/data/bookings.json`)
  - `GET /api/bookings`
  - `POST /api/chat`

## Run Locally
```bash
npm install

# Terminal 1: Express API (http://localhost:3001)
npm run dev:server

# Terminal 2: Vite frontend (http://localhost:5173, proxies /api -> 3001)
npm run dev
```

## Production Build & Server
```bash
npm run build
npm run start:server
```

## Verification
```bash
npm run typecheck
npm run test:e2e
```
