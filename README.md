# Vibe Check for Places

A Next.js MVP for dropping a pin or searching an address, then generating a one-sentence neighborhood vibe judgment.

## Run

```bash
npm install
npm run dev
```

Open the local URL printed by Next.js. In this workspace the running dev server is on `http://localhost:3002` because ports `3000` and `3001` were already in use.

## Current Data Path

- Map tiles: OpenStreetMap through Leaflet.
- Address search and pin reverse lookup: Nominatim via `/api/geocode`.
- Vibe generation: deterministic local analysis in `src/lib/vibe.ts`, served through `/api/vibe`.

The app is structured so Google Maps, Places/review providers, and an AI summarizer can replace the local signal generator without changing the main UI.
