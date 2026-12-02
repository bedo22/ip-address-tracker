# Styling: Tailwind CSS + shadcn/ui

**Status:** accepted · 2026-12-01

Styling uses Tailwind CSS (v4, through the `@tailwindcss/vite` plugin), with
shadcn/ui supplying component primitives and design tokens.

Tailwind was chosen over hand-written CSS because the design is one responsive
page built from a small, repeated set of spacing, typography, and colour
decisions; utilities keep those decisions in a single vocabulary instead of
spreading them across selectors. shadcn/ui was chosen over a component library
such as MUI or Chakra because it is **copied-in source, not a runtime
dependency**: components land in `src/components/ui`, are edited like project
code, and impose no upgrade treadmill and no opinions about page layout.

## Consequences

- shadcn contributes a small surface here — Button, Input, Card, Separator.
  The gradient header, patterned background, floating card, map overlay, and
  the mobile stacking are bespoke Tailwind. Expect to override most visual
  styling; shadcn's value is accessible primitives and consistent tokens, not
  the look.
- The challenge's tokens must be mapped into the theme rather than left at
  shadcn defaults: Gray 950 `hsl(0 0% 17%)`, Gray 400 `hsl(0 0% 58%)`, and the
  Rubik family at weights 400/500/700, per `style-guide.md`.
- shadcn requires a `@/*` path alias in **both** `tsconfig.json` and
  `vite.config.ts`. That alias then becomes the project's import convention.
- Tailwind v4 is CSS-first: configuration lives in `@theme` inside the
  stylesheet, not in a `tailwind.config.js`.
- Adds Radix UI primitives and `class-variance-authority` for whichever
  components are actually installed.
- The design's search button carries only an arrow icon and no visible label.
  It needs an accessible name via `aria-label` regardless of what the Button
  primitive supplies.

_Decided after the stack (ADR-0002) and hosting (ADR-0003) decisions._
