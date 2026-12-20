# Front-end Style Guide

## Layout

The designs were created to the following widths:

- Mobile: 375px
- Desktop: 1440px

> 💡 These are just the design sizes. Ensure content is responsive and meets WCAG requirements by testing the full range of screen sizes from 320px to large screens.

## Colors

- Gray 950: hsl(0, 0%, 17%)
- Gray 400: hsl(0, 0%, 58%)

## Typography

### Body Copy

- Font size (text input): 18px

### Font

- Family: [Rubik](https://fonts.google.com/specimen/Rubik)
- Weights: 400, 500, 700

> 💎 [Upgrade to Pro](https://www.frontendmentor.io/pro?ref=style-guide) for design file access to see all design details and get hands-on experience using a professional workflow with tools like Figma.

## Design System (Figma <-> Code)

Source of truth is the code tokens in `src/index.css`. The Figma file `Ip address opencode version`
mirrors them in the variable collection `IP Tracker` (single mode `Light`) plus local styles.
Figma is the visual spec; the codebase is the deliverable.

### Tokens

| Figma variable       | Value                                           | CSS token              | Usage                                              |
| -------------------- | ----------------------------------------------- | ---------------------- | -------------------------------------------------- |
| `color/brand-start`  | `#453E99`                                       | `--color-brand-start`  | Header gradient start                              |
| `color/brand-end`    | `#5F87F2`                                       | `--color-brand-end`    | Header gradient end                                |
| `color/gray-950`     | `#2B2B2B` (hsl(0, 0%, 17%))                     | `--color-gray-950`     | Info values                                        |
| `color/gray-400`     | `#767676` (darkened from `#949494` for WCAG AA) | `--color-gray-400`     | Labels, placeholder                                |
| `color/separator`    | `#D8D8D8`                                       | `--color-separator`    | Info card separators                               |
| `color/surface`      | `#FFFFFF`                                       | `--color-card`         | Card, search input, title text                     |
| `color/map-muted`    | `#F3F1F2`                                       | `--color-muted` (near) | Map background before tiles load                   |
| `color/button-hover` | `#3F3F3F`                                       | `--color-button-hover` | Search button hover (active state)                 |
| (direct fill)        | `#000000`                                       | `bg-black`             | Search button (source is pure black, not gray-950) |
| `radius/search`      | `14`                                            | `--radius-xl`          | Search input/button outer corners                  |
| `radius/card`        | `16`                                            | `rounded-[16px]`       | Info card corners                                  |

Card shadow: Figma effect style `IP Tracker/Card Shadow` (0, 10, blur 22, 14% black);
code uses Tailwind `shadow-lg` (visually equivalent, not tokenised).

### Typography (Figma text styles)

| Figma style              | Spec                     | Code                                     |
| ------------------------ | ------------------------ | ---------------------------------------- |
| `IP Tracker/Title`       | Rubik Regular 30/36      | `text-3xl font-medium` (Rubik 500)       |
| `IP Tracker/Label`       | Rubik Bold 12/16, +1.2px | `text-xs font-bold tracking-[0.1em]`     |
| `IP Tracker/Value`       | Rubik Regular 26/30      | `text-[26px] leading-[30px] font-medium` |
| `IP Tracker/Placeholder` | Rubik Regular 18/24      | search Input `text-lg leading-6`         |

Mobile uses a smaller type scale measured from the mobile mockup (cap heights and glyph
widths, not the desktop scale): title 25px, values 20px, labels 11px without extra tracking.
In code these are the base (below `md`) sizes: `text-2xl`, `text-[20px]`, `text-[11px]`.

Notes: Rubik Medium (500) is not available in the installed Figma fonts (Regular/Bold only),
so Figma styles use Regular while the code uses 500 for title/values. Text style fills cannot be
set through the Figma Plugin API in dynamic-page mode, so colours are bound as variables on the
text nodes themselves instead of inside the styles.

### Frames

- `IP Address Tracker - Desktop` — 1440x800. Header 280 tall, info card 1110x160 centred on the
  header edge, separators at x=442/720/997.
- `IP Address Tracker - Mobile` — 375x828. Header 300 tall, centred stacked info card.

Both frames are static layers (no Figma components yet). The pattern layers are the project
assets (`src/assets/pattern-bg-*.png`); the map layers are crops of the design JPGs, including
the baked-in location pin.

### Known divergences (design vs code)

- The code map is live (Leaflet + OpenStreetMap, `src/components/ip-map.tsx`), so it no longer
  pixel-matches the design's cropped map photo. Parity assertions cover the header + card
  region only; the map is checked by behavior tests (`tests/stage4.spec.ts`).
- Label contrast: `gray-400` darkened from `#949494` (3.03:1, fails WCAG AA) to `#767676`
  (4.54:1) in code; the Figma variable and visual baselines are synced. Small, deliberate
  deviation from the mockup token for accessibility.
- `<dl>` semantics: flattened to one wrapper div per field with `dt`/`dd` directly inside
  (separator is a CSS pseudo-element), passing axe `definition-list`/`dlitem`. Lighthouse
  accessibility score is 100 with no failing audits (Dec 2026, code side).
- The mobile design screenshot shows a filled IP in the search input; the app correctly shows
  the empty placeholder state.
- Desktop text columns use per-field padding offsets so text starts match the mockup at
  1440px (197/475/753/1030) and separators land at 442/720/997; at other widths the columns
  flex and drift from the static mockup.
- Location display uses the region's full name (`Brooklyn, New York 10001`) because the API
  returns no abbreviation; the mockup's `NY` cannot be derived.
- `SpaceX Starlink` stays on one line on desktop in code (it fits the 210px value box);
  the mockup wraps it to two lines.
- The map crops contain the bottom fragment of the original design card hidden under our card;
  visible as a ghost if the card is moved in Figma.

### Behavior states (Stage 4 — implemented)

Code layout: `App` composes only; `useIpLookup` owns lookup state; `SearchForm` owns the
draft and validation; `parseSearchInput` returns `{ ok, target | message }`; `toInfoFields`
projects card values; `IpMap` owns Leaflet; `IpifyRequestError` + `toUserErrorMessage`
classify failures by status/native type, never by parsing text.

- **Initial load**: `lookup()` with no target (Visitor IP) on mount, abortable so
  StrictMode's mount→unmount→remount cancels the duplicate.
- **Loading**: input + submit locked while in flight; last result unchanged; no skeleton/spinner.
- **Error**: one contextual `role="alert"` message under the form, naming the submitted
  target and whether the last result is still shown. Specific clause only for `429`
  ("Too many requests…") and network `TypeError` ("No internet connection…"); all else uses
  the generic contextual sentence. A new search clears it on start; a validation error
  replaces it.
- **Initial-load failure**: same contextual error without a target ("Couldn't load your
  location."); card stays on `—` until the first successful Lookup; a later valid search recovers.
- **One error slot**: validation error wins over lookup error; failing validation clears
  the lookup error at the source (`onValidationError`) so it never resurrects after the
  draft is fixed.
- **Map**: world view first (`minZoom: 2`, `maxZoom: 19`); `flyTo` zoom 13 only when
  coordinates change (failure or same place does not move it); custom pin
  `icon-location.svg` 46×56 anchor `[23, 56]`, moved with `setLatLng`; no popup; zoom
  controls hidden (wheel/touch/dblclick/keyboard remain); OSM attribution only, no prefix;
  `role="application"` + `aria-label="Map"`; `map.remove()` on unmount.
- **Long values**: `overflow-wrap: anywhere` on values. Below `lg` (1024px) a card taller
  than 360px (measured: normal ~314px, long ~404px; hysteresis 24px) drops into flow as a
  section above the map with compact header padding, so the pin is never buried. Normal
  results keep the floating overlay; desktop (≥1024px) always floats.
- **Validation**: on submit and blur-after-typing; specific message per failure kind,
  live-clears once fixed; `aria-invalid`/`aria-describedby` synced; no request on invalid
  input. Syntax delegates to WHATWG `URL` parser (no custom regex/library): IPv4/IPv6/domain
  and IDNA by the platform; after parsing only hostname-label structure is checked (empty
  labels, edge hyphens, lengths, underscores). The parser's canonical hostname is sent to
  `lookup()` (`1.2.3` → `1.2.0.3`, IPv6 unbracketed, no trailing dot) — verified live against
  IPify (Dec 2026), which rejects the same malformed inputs (`422`/`400`) but also rejects
  raw shorthand IPv4. IME-safe Enter, `enterKeyHint="search"`, short placeholder below 400px
  ("Search IP or domain").
- **Location formatting**: `city, region postalCode` (region full name); empty parts dropped
  with their separator; missing → `—`; timezone `UTC -08:00`; ISP from `isp` only (not `as.name`).

### Stage 4 verification

- Committed Playwright specs (all API-mocked, zero credits): `tests/stage4.spec.ts`
  (initial success/failure/recovery, lock, canonical target, 429/network retention,
  single-slot transitions, long-value overflow, pin geometry at five mobile sizes, desktop
  floating-card regression), `tests/search-form.spec.ts`, `tests/visual/homepage.spec.ts`.
- `tests/map-tiles-live.spec.ts`: opt-in (`RUN_LIVE_TILES=1`), real OSM tiles, API still
  mocked; passed once on both projects.
- Manual live API smoke test before PR #2: visitor IP, `8.8.8.8`, `example.com` (3 real
  requests, no personal values recorded).
- CI: `format:check`, `lint`, `build` (real secret), then `test:e2e` with a **dummy**
  `VITE_IPIFY_API_KEY` (all committed tests mock locally).
- Map wrapper is `relative z-0` so Leaflet panes (up to z-1000) stay in its stacking
  context and the card (`z-10`, or `z-50` in flow) always paints above.
- Decisions: ADR-0007 (Leaflet + OSM), `project-stages-field-guide.md` §6, `GLOSSARY.md`
  terms (`Location`, `Visitor IP`, `Lookup`, `Last result`).

### Sync workflow

1. Compare tokens: Figma variables (`figma_get_variables` / `figma_export_tokens`) vs `@theme`
   in `src/index.css`. Change the CSS first, then mirror into Figma.
2. Export both Figma frames as PNG (`figma_export_assets`).
3. Screenshot the running app at 1440x800 and 375x828 (Playwright, sample values injected),
   then pixel-diff the header + card + search-button regions against the certified Figma
   exports. The committed version of this check is `tests/visual/homepage.spec.ts` (desktop +
   mobile header, card, and button-interior locators vs the Figma exports, plus an icon-
   centering geometry assertion; thresholds and provenance in
   `tests/visual/homepage.spec.ts-snapshots/README.md`). The Figma exports themselves are
   certified against the original design JPGs by `node scripts/design-parity.mjs` before
   they may become baselines — see `Docs/design-parity.md`.
4. Fix code classes/tokens only — never copy generated absolute-position CSS from design tools.

### Tooling notes

- **pnpm**: global (`npm i -g pnpm`, `%APPDATA%\npm` on User PATH) — works in new terminals;
  agent shells may need that dir prepended or `corepack pnpm`; `node_modules\.bin` remains a fallback.
- **Accessibility**: Lighthouse episodic (`npx lighthouse`, scratch report in `.tmp\`); Chrome
  DevTools MCP on-demand only (`--slim --no-usage-statistics`), never registered; committed
  verification stays in Playwright.
- **Modern Web Guidance**: skills at `~/.agents/skills/modern-web-guidance` and
  `~/.claude/skills/modern-web-guidance`; consult before HTML/CSS/client-side JS; applied to
  form validation, error announcement, IME-safe Enter, and theme metas.
