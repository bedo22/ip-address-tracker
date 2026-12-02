# Hosting: GitHub Pages only

**Status:** accepted · 2026-12-01

The site is deployed to GitHub Pages, and no second platform is introduced at
this stage.

The deciding requirement was durability for a portfolio of small projects:
every deployed project must still work a year later, with no per-account cap on
how many projects exist and no shutdown after inactivity. GitHub Pages has no
project cap (one site per repository), keeps a site for as long as its
repository exists, and never deletes a site for inactivity.

Cloudflare Pages was the main alternative and was measured rather than assumed.
Its free tier caps an account at **100 projects** — a limit the documentation
states is "not routinely increased" — and it throttles project creation during
the first 48 hours. It does not delete sites for inactivity either: the
much-feared "three months idle" shutdown belongs to Render, Railway, Fly.io,
and the retired Heroku free tier, not to either of these platforms.
Cloudflare's real advantages are unmetered bandwidth and cheap server-side
functions; neither is needed yet.

## Consequences

- **100 GB/month soft bandwidth** and **1 GB site size** are the real ceilings
  here, and they are soft — GitHub may throttle rather than delete.
- GitHub's terms forbid using Pages for commercial sites or SaaS. Fine for
  challenge work; it means this host is the wrong choice the moment the
  project has paying customers.
- No server-side code is possible on the host. That is precisely what makes
  ADR-0001 necessary, and what forces any future key proxy onto another
  platform.

## Revisit if

- Bandwidth becomes a constraint.
- The key proxy described in ADR-0001 is built — it needs a host that runs
  code.
