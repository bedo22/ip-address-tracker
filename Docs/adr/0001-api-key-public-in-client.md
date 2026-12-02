# IPify key is public in the deployed bundle, but stored outside git

**Status:** accepted · 2026-12-01 · revised (supersedes the first draft's
`src/config.ts` approach)

## Context

The app is a static site — Vite + React + TypeScript, deployed to GitHub Pages
(ADR-0002, ADR-0003). It calls the IPify IP Geolocation API (Type 2: Country +
City) to render the visitor's own IP on load, and to look up any IP or domain
the user searches.

IPify authenticates with a single query parameter — `?apiKey=...` — on every
request. There is no header auth, no signed request, no OAuth exchange. The key
_is_ the credential, and every request that uses it carries it in a URL.

Vite builds static files that execute on the client. Any variable prefixed
`VITE_` is **inlined into the bundle at build time**. There is no runtime
secret lookup on a static host, and GitHub Pages runs no server-side code.

## Decision

Two separate decisions, deliberately kept apart:

1. **The key will be readable in the deployed bundle.** We accept this. It is
   unavoidable without a server.
2. **The key is stored outside git** — in `.env.local` (already gitignored),
   injected at build time by the GitHub Actions workflow from the repository
   secret `IPIFY_API_KEY`. It is never committed.

A `.env.example` with a placeholder is committed so contributors know which
variable to set.

## Why

**Why the key is public regardless.** Anything the browser can `fetch` with,
the visitor can `fetch` with. `import.meta.env.VITE_IPIFY_API_KEY` is replaced
by its literal value in `dist/assets/*.js`. Opening DevTools → Network shows
the `apiKey=` query string on the first request. Obfuscation, base64, or
fetching a config JSON at runtime all move the string, not the boundary.

**Why still keep it out of git.** This is the part that is worth the effort,
and it is _not_ about hiding it from visitors:

- **Git history is permanent.** A committed key stays in history after
  deletion, unless history is rewritten. Keeping it out from the start avoids
  a permanent leak artifact.
- **Repos are scanned, sites are not.** Bots crawl public repositories for
  `apiKey=` and similar patterns. The deployed bundle is public too, but it is
  a different and much less-scraped surface.
- **Rotation does not require a commit.** Changing the key means updating one
  repository secret and re-running the workflow. Nothing in the code changes.
- **The CI bill is already paid.** A Vite build cannot be served from a branch
  without committing `dist/`, so a GitHub Actions build was required anyway.
  Once the workflow exists, injecting a secret costs nothing extra.
- **It matches the future migration.** When the proxy arrives, the key is
  already in a secret store; the move is to the server side of the same idea.

**What this explicitly does not do.** It does not protect the key from a
visitor. It is a hygiene and rotation decision, not a security boundary. Any
comment in the code claiming otherwise is wrong.

**Alternatives considered.**

- _Commit the key to `src/config.ts`._ Rejected. It is equally public to
  visitors, but puts the key permanently in history, exposes it to repository
  scanners, and makes rotation a code change. Simplicity was the only gain.
- _A public CORS proxy_ (`allorigins`, `cors-anywhere`, and similar). Rejected.
  The key still travels through a third party's logs, and you inherit their
  rate limits, uptime, and ability to read it. Strictly worse than exposing it
  yourself.
- _Obfuscating the key in the bundle._ Rejected. It is theater; the string is
  still recoverable.

**The cost of being wrong is bounded.** The free tier is 1,000 credits at 2
credits per lookup, so 500 lookups. No payment method is attached, so a drained
key costs no money. Rotation is a one-minute dashboard action plus a secret
update. The realistic downside is a broken demo for a while.

**A dedicated key, not a shared one.** This project gets its own free-tier key,
used nowhere else. That makes revocation safe and keeps one abuse event from
taking down other work.

## Consequences

- The deployed bundle exposes the key. Assume it is public.
- Anyone who finds it can spend the 500-lookup budget. That is a demo outage,
  not a financial loss.
- IPify throttles at **100 requests/second per key, globally**. Abuse can
  therefore reach legitimate visitors as `429 Too Many Requests`, which looks
  to the user like our bug.
- Running the project locally requires a `.env.local` with a real key.
  Contributors without one get a clear startup error rather than silent
  failures — the app should fail loudly when the variable is missing.
- The key must never be reused: not on another project, not on a paid plan,
  never with a card attached.

Operational guardrails:

- Keep the account on the free tier with **no payment method**.
- If the demo starts returning `403`, check the credit balance before
  debugging code — that is the drained-key signature — then rotate.
- Document the rotation steps in the README.

## Required code shape (adopted now, not later)

Two structural rules make both the current design and the future migration
cheap:

1. **One service module owns the network.** Every IPify call goes through
   `lookup(target)` in `src/lib/ipify.ts`. Nothing else in the app knows the
   base URL or reads the key. Components consume a typed result, never a raw
   response.
2. **The base URL is a constant.** Migrating is then a one-line change from
   `https://geo.ipify.org/api/v2/country,city` to `/api/lookup`.

## What to do in the future, to actually secure it

The fix is one moving part: **stop calling IPify from the browser.**

```
today:    browser ──apiKey in URL──▶ geo.ipify.org
future:   browser ──▶ /api/lookup ──(secret)──▶ geo.ipify.org
```

Steps, in order:

1. **Add a server-side function.** The natural host for this project's free
   tier is a Cloudflare Worker (100,000 requests/day), leaving the site itself
   on GitHub Pages. A Netlify or Vercel function also works, but then the
   hosting decision in ADR-0003 changes too. It needs no database and no
   complex backend — one function with an environment variable.
2. **Move the key into that platform's secret store** (for a Worker:
   `wrangler secret put IPIFY_KEY`). It must appear nowhere in the repo and
   nowhere in the build output.
3. **Validate and forward.** Accept only an IP or a domain, reject everything
   else _before_ spending a credit, forward to IPify, and return only the
   fields the card needs.
4. **Forward the visitor's IP explicitly.** IPify resolves _the calling
   client's_ public IP when `ipAddress` is omitted. Behind a proxy that is the
   Worker's egress IP, not your visitor's — so "show my own IP" breaks silently
   unless the function passes the real client IP itself.
5. **Add a ceiling.** Per-IP rate limiting in the function, so one visitor
   cannot drain the account.
6. **Rotate and delete the old key**, so the exposed bundle's copy stops
   working.

## Revisit if

- The project stops being a demo, or acquires a paid IPify plan.
- Traffic grows enough that 500 lookups is a real constraint.
- A second integration appears that also needs a secret — that is the signal to
  introduce the proxy layer once, generally, rather than per-API.
