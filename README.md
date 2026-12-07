# DeadZone — Crowdsourced Connectivity Heatmap PWA

> **"High Tech, Low Life."** A Cyberpunk-styled Progressive Web App (PWA) for mapping cellular dead spots, unstable WiFi, and high-speed zones in real time.

![React](https://img.shields.io/badge/React-19-00F0FF?style=flat-square&logo=react&logoColor=050A0E)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-00F0FF?style=flat-square&logo=typescript&logoColor=050A0E)
![Vite](https://img.shields.io/badge/Vite-7-FCEE0A?style=flat-square&logo=vite&logoColor=050A0E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-00F0FF?style=flat-square&logo=tailwindcss&logoColor=050A0E)
![Mapbox GL](https://img.shields.io/badge/Mapbox_GL-WebGL-00FF9F?style=flat-square)
![Supabase](https://img.shields.io/badge/Supabase-PostGIS-00FF9F?style=flat-square&logo=supabase&logoColor=050A0E)
![License: MIT](https://img.shields.io/badge/License-MIT-FCEE0A?style=flat-square)

---

## Overview

Carrier coverage maps are theoretical. **DeadZone** turns crowdsourced field telemetry into a live **Heatmap of Frustration**—helping remote workers, students, and mobile gamers spot dead zones before arriving.

### Key Features

- **WebGL Heatmap + Zoomed Signal Nodes**: Smooth density heatmap at city scale (`zoom < 14`) transitioning into color-coded individual nodes (`DEAD_ZONE` red, `SPOTTY` yellow, `FAST` green) with interactive click-to-inspect popups.
- **Offline-First Reporting Queue**: When you lose signal in a dead zone, reports are cached in `localStorage` with base32 geohashes and automatically synced to Supabase once connectivity returns.
- **Demo Mode Out of the Box**: Works without a Supabase project using local `localStorage` persistence and seeded sample hotspots.
- **Live Telemetry HUD**: Real-time GPS lock indicator, online/offline detection, pending sync queue counter, quality/link-type filters (`ALL` / `DEAD` / `SPOTTY` / `FAST` and `CELL` / `WIFI`), and a one-click **Center on Me** action.
- **Installable PWA**: Configured with `vite-plugin-pwa`, Workbox service worker precaching, web app manifest, and custom `beforeinstallprompt` install trigger.
- **Night City HUD Aesthetic**: Chamfered `clip-path` buttons, frosted glass HUD cards, CRT scanlines, and chromatic-aberration glitch typography.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript 5.9, Vite 7 |
| Styling & Motion | Tailwind CSS v4, Framer Motion, Lucide React |
| Mapping | Mapbox GL JS (`react-map-gl`) |
| Backend & Spatial DB | Supabase (PostgreSQL + PostGIS + Row Level Security) |
| PWA | `vite-plugin-pwa` (Workbox) |
| Testing & Quality | Vitest, React Testing Library, ESLint 9 |

---

## Quick Start

### 1. Install Dependencies

```bash
cd deadzone
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `deadzone/.env`:

```env
VITE_MAPBOX_TOKEN=your_mapbox_public_token
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> **Note:** You can leave the Supabase variables as placeholders to run in **Local Demo Mode**. A free [Mapbox public token](https://account.mapbox.com/access-tokens/) is required to render the interactive vector map.

### 3. Run Development Server

```bash
npm run dev
```

---

## Supabase Database Setup (Optional Cloud Backend)

1. Create a free project at [supabase.com](https://app.supabase.com/).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Run the schema script in [`deadzone/SUPABASE_SCHEMA.sql`](deadzone/SUPABASE_SCHEMA.sql).
   - Enables the `postgis` extension.
   - Creates `public.signal_reports` with coordinate bounds and text length constraints.
   - Adds GIST spatial, `(lat, lng)`, and `timestamp` indexes.
   - Enables Row Level Security (RLS) with validated public read/insert policies.

---

## Available Scripts

Run inside `deadzone/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with HMR |
| `npm run lint` | Run ESLint across TypeScript/TSX sources |
| `npm test` | Run Vitest unit & component test suite |
| `npm run build` | Type-check (`tsc -b`) and build production PWA bundle |
| `npm run preview` | Preview the production build locally |

---

## Project Structure

```text
.
├── .github/workflows/ci.yml   # GitHub Actions CI (lint, test, build)
├── docs/                      # Product requirements, design system, tech stack, TODO
├── deadzone/                  # Vite + React + TypeScript PWA application
│   ├── public/                # PWA icons and favicons
│   ├── src/
│   │   ├── components/
│   │   │   ├── effects/       # Scanline overlay
│   │   │   ├── map/           # MapComponent, HeatmapLayer, ReportModal, ReportButton
│   │   │   └── ui/            # ChippedButton, GlassCard, GlitchText, CyberIcon, Layout
│   │   ├── hooks/             # useGeolocation
│   │   ├── services/          # supabase client & signalService (offline queue, sync, filters)
│   │   ├── test/              # Vitest + Testing Library specs
│   │   ├── types/             # Shared TypeScript interfaces
│   │   └── utils/             # cn & geohash utilities
│   ├── .env.example           # Environment template
│   ├── SUPABASE_SCHEMA.sql    # PostGIS table, indexes, and RLS policies
│   └── vite.config.ts         # Vite + PWA + manual chunking config
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Documentation

- [Product Requirements (PRD)](docs/PRD.md)
- [Cyberpunk Design System](docs/DESIGN_SYSTEM.md)
- [Tech Stack Rationale](docs/TECH_STACK.md)
- [Project Roadmap & TODO](docs/TODO.md)
- [Running Without API Tokens](deadzone/RUNNING.md)

---

## License

Licensed under the [MIT License](LICENSE).
