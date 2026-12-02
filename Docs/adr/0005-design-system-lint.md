# Design-system lint: `@shadcn/lint`

**Status:** accepted · 2026-12-02

`@shadcn/lint` is registered as an **ESLint plugin**; the Vite template's
ESLint configuration stays and is extended, not replaced. The plugin checks
Tailwind class usage against the project's design system rather than leaving
class correctness to review.

It was chosen because the stated reason for Tailwind + shadcn was design
consistency (ADR-0004), and this linter enforces exactly that: it rejects
arbitrary values, raw palette colours, and inline styles. Its second audience
is the agent writing the UI — every error names the theme token to use instead,
so drift is corrected where it is generated rather than at review time.

## Rules enabled

| Rule                         | What it stops                                                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `shadcn/no-arbitrary-values` | `p-[13px]`, `w-[347px]` — keeps spacing and sizing on the theme scale                                             |
| `shadcn/no-raw-colors`       | palette colours and undeclared tokens, so Gray 950, Gray 400, and the header gradient exist only as theme entries |
| `shadcn/no-inline-styles`    | inline styles — the Leaflet container gets a class instead                                                        |

## Rule deliberately not enabled

**`shadcn/no-restyle`.** This rule constrains the classes passed _to_
design-system components. This project must restyle shadcn's Button and Input
substantially to match the Frontend Mentor design: a pill-shaped white search
field, a square black submit button, a floating white card. Enabling the rule
means writing per-component contracts that whitelist precisely those overrides
— ceremony larger than the component surface it protects.

Revisit when the component count grows, or when a second app shares these
primitives. That is the point where a contract earns its keep.

## Consequences

- Requires Node 20.19+ (project runs 22), ESLint 9.30+ (bump if the template
  ships lower), and Tailwind v4 (ADR-0004). shadcn/ui is not required by the
  linter, but is used here.
- Lint runs in CI before the build, so a class violation fails the deploy.
- Prettier with `prettier-plugin-tailwindcss` handles formatting and class
  ordering; the two tools do not overlap.
- The vendor's agent-benchmark table in the README is marketing. The reason to
  adopt this is the mechanism — errors that name the allowed token — not the
  quoted figures.
