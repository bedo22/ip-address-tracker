# Stack: Vite + React + TypeScript

**Status:** accepted · 2026-12-01

The app is built with Vite, React, and TypeScript, producing a static `dist/`
that any file host can serve.

React and TypeScript were chosen over vanilla HTML/CSS/JS so the project
carries production habits — typed API responses, component boundaries, a real
build step — without needing a backend. Vite was chosen over Next.js because
the app is a single client-rendered page with no server rendering, routing, or
data-fetching requirements: Next's server features would be unused weight, and
its deployment model assumes a Node host rather than plain static files.

Vanilla was the strongest alternative and is genuinely sufficient for a
one-page tracker. It was rejected because the learning goal is a
production-shaped front end, not the fastest possible demo.

## Consequences

- Node and a package manager become prerequisites to run the project.
- Leaflet arrives through npm rather than a CDN `<script>`, so its version is
  pinned in the lockfile and can be audited.
- `dist/` is a build artifact and is never committed.
