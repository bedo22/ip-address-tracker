# Design-system lint: `@shadcn/lint`

**Status:** accepted · 2026-12-02 · revised 2026-12-05

`@shadcn/lint` is registered as an **Oxlint JS plugin** through `jsPlugins` in
`.oxlintrc.json` — the linter the Vite template ships. The plugin checks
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
| `shadcn/no-restyle`          | `className` passed to design-system components at the call site                                                   |

## `no-restyle` and adapted components

_Revised 2026-12-05. The first version of this ADR left `no-restyle` off,
reasoning that the project must restyle Button and Input to match the design,
and that per-component contracts would be ceremony._

That reasoning was wrong about **where** a component gets restyled. shadcn
components are copied-in source, not a read-only package (ADR-0004). The design
is therefore expressed by editing `src/components/ui/*` itself — the pill search
field, the square black submit button, the floating card — and the call site
then uses the component with no `className` at all.

`no-restyle` stops exactly that drift: a call site that reaches past the
component's own API to patch its appearance. It does not constrain the
component's source, so no contracts are needed. This is the cheaper and more
honest arrangement: the design lives in one place per component.

Consequence: **`src/components/ui/*` is project-owned code.** Adapt it freely;
leave call sites clean.

## The `src/components/ui/**` override

`shadcn/no-arbitrary-values` and `react/only-export-components` are disabled for
`src/components/ui/**` only, because the generated source ships arbitrary values
(`rounded-[min(var(--radius-md),10px)]`, `text-[0.8rem]`) and variant exports.
Removing that override would produce permanent errors in code we did not write.

The trade-off: an arbitrary value typed into a component file later is not
caught. Accepted — `no-restyle` at call sites is where that drift actually
happens, and it stays on.

## Consequences

- Requires Node 20.19+ (project runs 22) and Oxlint 1.80+ (template ships 1.9x).
  ESLint is not installed; `@shadcn/lint` also supports it if the linter changes.
- Lint runs in CI before the build, so a class violation fails the deploy.
- Prettier with `prettier-plugin-tailwindcss` handles formatting and class
  ordering; the two tools do not overlap.
- The vendor's agent-benchmark table in the README is marketing. The reason to
  adopt this is the mechanism — errors that name the allowed token — not the
  quoted figures.
