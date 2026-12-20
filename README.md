# IP Address Tracker

A Frontend Mentor challenge built with React, TypeScript, Tailwind CSS, and Leaflet.

**Live demo:** https://bedo22.github.io/ip-address-tracker/

## Overview

The app resolves any IP address (IPv4/IPv6) or domain to its location via the IPify
Geolocation API (Country + City) and shows the result on an interactive Leaflet/OpenStreetMap
map with a custom pin. On load it automatically shows your own public IP location.

Built to the Frontend Mentor designs at 375px (mobile) and 1440px (desktop), with a bound
Figma design system, accessible form validation, and committed Playwright verification.

## Features

- Automatic Visitor IP lookup on page load
- Search by IPv4, IPv6, or domain (shorthand forms like `1.2.3` are canonicalized by the
  WHATWG `URL` parser and sent as `1.2.0.3`)
- Leaflet map: world view initially, smooth `flyTo` (zoom 13) to each successful result,
  custom location pin, no popup; scroll-wheel, touch, double-click, and keyboard zoom work
- Accessible validation: specific message per failure kind (empty, spaces, malformed
  IPv4/IPv6/domain), live clearing, `aria-invalid`/`aria-describedby` synced with a single
  `role="alert"` slot, IME-safe Enter, `enterKeyHint="search"`
- Contextual error handling: rate-limit (`429`) and network failures get a specific clause,
  everything else falls back to a generic message naming the submitted target; the last
  successful result always stays on the card and map
- Loading state: the whole form locks while a lookup is in flight (no skeleton/spinner)
- Long values wrap inside the card (`overflow-wrap: anywhere`); below `lg` a card taller than
  360px drops into normal flow as a section above the map so it never covers the pin;
  normal results and desktop always keep the floating overlap design
- Responsive from 320px to large screens

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 with design tokens in `src/index.css` (`--color-gray-950`,
  `--color-gray-400`, `--color-separator`, `--color-button-hover`, brand gradient)
- Leaflet + OpenStreetMap tiles (`src/components/ip-map.tsx`)
- IPify Geolocation API v2 (`country,city`), credits-based; the public-by-design client key
  is in `src/config.ts` / `.env.local` (see `Docs/adr/0001-api-key-public-in-client.md`)
- Playwright (Chromium) for behavior + visual tests; Lighthouse for accessibility;
  lefthook (consistency + basic checks) on commit

## Project structure

```text
src/
  App.tsx                  composition only
  components/
    search-form.tsx        draft text + validation + single alert slot
    info-card.tsx          the four lookup values (presentational)
    ip-map.tsx             Leaflet lifecycle + custom pin
    ui/                    button, card, description-item, input
  hooks/
    use-ip-lookup.ts       lookup state machine (last result, loading, error)
  lib/
    ipify.ts               the single network boundary (lookup + IpifyRequestError)
    search-input.ts        WHATWG URL parsing -> canonical target | message
    format-info.ts         response -> four card values
    user-error.ts          failure classification -> contextual message
  index.css                design tokens + info-separator pseudo-elements
tests/
  stage4.spec.ts           lookup / map / geometry behavior (all API-mocked)
  search-form.spec.ts      validation behavior
  visual/homepage.spec.ts  header/card/button baselines vs Figma exports
Docs/
  style-guide.md           tokens, divergences, behavior states, tooling
  image-to-ui-workflow.md  design-to-code workflow (the process record)
  adr/                     decision records (stack, hosting, hooks, Leaflet…)
```

## Running locally

Prerequisites: Node 22 and `pnpm` (global install works; `corepack pnpm` also works).

```bash
pnpm install
cp .env.example .env.local   # set VITE_IPIFY_API_KEY (IPify free key, no card)
pnpm dev                     # http://localhost:5173/ip-address-tracker/
```

Production build and preview:

```bash
pnpm build
pnpm preview                 # http://127.0.0.1:4173/ip-address-tracker/
```

## Verification

All committed tests mock the IPify API and map tiles locally — they spend zero API credits.

```bash
pnpm test:e2e                              # behavior + visual (39 passed, 3 skipped)
RUN_LIVE_TILES=1 pnpm exec playwright test tests/map-tiles-live.spec.ts
```

- `tests/stage4.spec.ts` — initial load success/failure and recovery, slow-search lock,
  canonical target (`1.2.3` → `1.2.0.3`), 429/network retention, single-slot transitions,
  long-value overflow, pin geometry at five mobile sizes, desktop floating-card regression.
- `tests/visual/homepage.spec.ts` — header (desktop 0.0125 / mobile 0.05), card, and
  search-button interior baselines cropped from the certified Figma exports, plus an
  icon-centering geometry assertion.
- Lighthouse accessibility: **100** (rerun Dec 2026 after the map change, no failing audits).
- CI (`.github/workflows/ci.yml`) runs format, lint, build, and the full Playwright suite
  with a dummy API key; deploy (`.github/workflows/deploy.yml`) publishes to GitHub Pages
  on merge to `main`.

## Docs

- `Docs/style-guide.md` — tokens, typography, frames, known divergences, Stage 4 behavior
  states, tooling notes.
- `Docs/image-to-ui-workflow.md` — the design-to-code process, pixel scans, verification
  method, artifact retention, and current state.
- `Docs/project-stages-field-guide.md` — this project's stage plan (hybrid Model A/B).
- `Docs/adr/` — architecture decision records.

## Acknowledgments

- Frontend Mentor challenge: IP Address Tracker
- IPify Geolocation API and OpenStreetMap contributors
- Leaflet.js
