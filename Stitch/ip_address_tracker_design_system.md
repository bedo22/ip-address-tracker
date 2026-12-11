---
name: "IP Address Tracker"
description: "Crisp, high-clarity light-mode utility design system pairing a vibrant indigo-blue header banner with an elevated white telemetry card over a full-bleed street map."
---

## Overview

IP Address Tracker is a focused network-lookup utility designed for immediate legibility and effortless scanning. The interface pairs a bold indigo-to-royal-blue geometric header banner with a floating, pure-white telemetry card that bridges the header and a full-bleed light street map. Every visual decision prioritizes instant hierarchy: users enter an IP address or domain once and read the four core network attributes—IP address, location, timezone, and ISP—at a single glance.

## Colors

The palette is anchored in a deep indigo primary (`#2D2886`) and vibrant header gradient (`#45419E` to `#5E83F3`), balanced by crisp white card surfaces (`#FFFFFF`), neutral slate labels (`#474552`), and a high-contrast near-black submit action (`#1B1B21`). Light mode is the primary experience.

```yaml
colors:
  banner-start: "#45419E"
  banner-end: "#5E83F3"
  action-dark: "#1B1B21"
  on-action-dark: "#FFFFFF"
  light:
    primary: "#2D2886"
    on-primary: "#FFFFFF"
    primary-container: "#45419E"
    on-primary-container: "#BBB8FF"
    secondary: "#5C5B80"
    on-secondary: "#FFFFFF"
    secondary-container: "#D6D3FF"
    on-secondary-container: "#5B597F"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    background: "#FCF8FF"
    on-background: "#1B1B21"
    surface: "#FCF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F6F2FB"
    surface-container: "#F0ECF5"
    surface-container-high: "#EAE7EF"
    on-surface: "#1B1B21"
    on-surface-variant: "#474552"
    outline: "#777583"
    outline-variant: "#C8C5D4"
  dark:
    primary: "#C3C0FF"
    on-primary: "#27207F"
    primary-container: "#45419E"
    on-primary-container: "#BBB8FF"
    secondary: "#C5C2EE"
    on-secondary: "#2E2D50"
    secondary-container: "#47456A"
    on-secondary-container: "#B7B4DF"
    error: "#FFB4AB"
    on-error: "#690005"
    background: "#131319"
    on-background: "#E5E1EA"
    surface: "#131319"
    surface-container-lowest: "#0E0E13"
    surface-container-low: "#1B1B21"
    surface-container: "#201F25"
    surface-container-high: "#2A2930"
    on-surface: "#E5E1EA"
    on-surface-variant: "#C8C5D4"
    outline: "#918F9D"
    outline-variant: "#474552"
```

## Typography

**Space Grotesk** gives the page title and primary telemetry values geometric precision, while **Rubik** handles input text, labels, and supporting UI copy with open, legible proportions. **Space Mono** is reserved for optional technical IP/network identifiers.

```yaml
typography:
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Rubik"
    fontSize: 22px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Rubik"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Rubik"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Rubik"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Rubik"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 1.4px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a full-bleed vertical split: a fixed-height indigo header band at the top (`~280px` on desktop) and a flexible full-bleed map canvas below. A centered container (`max-w-5xl`, `1110px`) holds the search bar (`max-w-xl`) and the 4-column telemetry card, which overlaps the header-to-map boundary by half its height. Spacing follows an 8px base grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Depth is conveyed through a single elevated surface tier: the floating telemetry card and search bar sit above the map and header banner using a soft, diffused ambient shadow (`0 20px 35px -10px rgba(0, 0, 0, 0.14)`). Internal columns within the telemetry card are separated by subtle `1px` vertical hairlines (`outline-variant`) rather than nested borders or cards.

## Shapes

Containers use generous, friendly rounding (`16px` on the floating telemetry card and `14px`–`16px` on the search bar) to soften the technical domain, while the attached submit button mirrors the outer pill/rounded-rectangle corner on its right edge only.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and functional. Interactive controls respond immediately on hover and press, and updated telemetry values settle cleanly without distracting bounces.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is concise, neutral, and technical. Labels use uppercase tracking (`IP ADDRESS`, `LOCATION`, `TIMEZONE`, `ISP`), while inputs use clear, plain-spoken prompts (`Search for any IP address or domain`). Values use standard geographic and UTC formatting (`Brooklyn, NY 10001`, `UTC -05:00`) with tabular numerals.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
