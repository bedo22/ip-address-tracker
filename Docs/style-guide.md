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

| Figma variable       | Value                       | CSS token              | Usage                                              |
| -------------------- | --------------------------- | ---------------------- | -------------------------------------------------- |
| `color/brand-start`  | `#453E99`                   | `--color-brand-start`  | Header gradient start                              |
| `color/brand-end`    | `#5F87F2`                   | `--color-brand-end`    | Header gradient end                                |
| `color/gray-950`     | `#2B2B2B` (hsl(0, 0%, 17%)) | `--color-gray-950`     | Info values                                        |
| `color/gray-400`     | `#949494` (hsl(0, 0%, 58%)) | `--color-gray-400`     | Labels, placeholder                                |
| `color/separator`    | `#D8D8D8`                   | `--color-separator`    | Info card separators                               |
| `color/surface`      | `#FFFFFF`                   | `--color-card`         | Card, search input, title text                     |
| `color/map-muted`    | `#F3F1F2`                   | `--color-muted` (near) | Map placeholder background                         |
| `color/button-hover` | `#3F3F3F`                   | `--color-button-hover` | Search button hover (active state)                 |
| (direct fill)        | `#000000`                   | `bg-black`             | Search button (source is pure black, not gray-950) |
| `radius/search`      | `14`                        | `--radius-xl`          | Search input/button outer corners                  |
| `radius/card`        | `16`                        | `rounded-[16px]`       | Info card corners                                  |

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

- The code map is still a placeholder (`#map` with `bg-muted`); there is no live map yet.
  Parity numbers therefore cover the header + card region only.
- Label contrast: `gray-400` darkened from `#949494` (3.03:1, fails WCAG AA) to `#767676`
  (4.54:1) in code; the Figma variable and visual baselines are synced in the follow-up
  commit. Small, deliberate deviation from the mockup token for accessibility.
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

### Behavior states (Stage 4 decisions, not yet implemented)

- **Error**: one generic inline message under the search form (`role="alert"`):
  "Couldn't load location details. Check the address and try again." — the same copy for
  every failure; the Last result stays visible on the card and map.
- **Loading**: submit disabled only (last result stays as-is). No skeleton, no spinner.
- **Map**: world view on first load, then zoom to the result (flyTo, zoom 13) with the
  custom SVG pin (`src/assets/icon-location.svg`); no popup on the marker.
- **Long values**: `overflow-wrap: anywhere` on info values — unbreakable strings (IPv6,
  long single-word ISPs) wrap mid-token inside their column instead of overflowing or
  truncating; the card simply grows taller.
- **Validation**: client-side on submit (and on blur after typing), with a specific message
  per failure kind, live clearing once fixed, and `aria-invalid`/`aria-describedby` kept in
  sync with the visible error. No request is sent for empty/invalid input; API failures keep
  the generic message above. Syntax checks delegate to the WHATWG `URL` parser (no custom
  regex, no validation library): IPv4/IPv6/domain syntax and IDNA are handled by the platform,
  and only hostname label structure (empty labels, leading/trailing hyphens, lengths) is
  checked after parsing (including rejecting underscores, which the API also rejects).
  Checked live against IPify (Dec 2026): the API rejects the same malformed inputs
  (`422` "Input correct IPv4 or IPv6 address." / "Input correct domain.", `400` for
  hyphen/underscore domains), but it also rejects shorthand IPv4 (`1.2.3`) that the URL
  parser canonicalizes — so Stage 4 must send the parsed hostname, not raw input.
  `lookup()` still routes valid input to `ipAddress` or `domain`.
- **Initial-load failure**: the same generic inline error as search failures; the card
  stays on the `—` placeholders until the first successful Lookup.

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

- **pnpm**: installed globally (`npm i -g pnpm`, into `%APPDATA%\npm`, which is on the User
  PATH) — plain `pnpm` works in new terminals; agent tool shells may still need that directory
  prepended to PATH or the `corepack pnpm` fallback (`corepack enable` needs admin rights for
  `C:\Program Files\nodejs`). Local `node_modules\.bin` binaries remain a fallback.
- **Accessibility audits**: Lighthouse episodically via `npx lighthouse` against the preview
  server (report is scratch in `.tmp\`). Chrome DevTools MCP is on-demand only (project-scoped,
  `--slim`, `--no-usage-statistics`) for console/network/performance debugging — not registered
  by default; committed verification stays in Playwright.
- **Modern Web Guidance**: skills installed at `~/.agents/skills/modern-web-guidance` and
  `~/.claude/skills/modern-web-guidance` (source clone in `.tmp\modern-web-guidance`). Consult
  before HTML/CSS/client-side JS work; applied here for form validation, accessible error
  announcement, IME-safe Enter, and `theme-color`/`color-scheme` metas.
