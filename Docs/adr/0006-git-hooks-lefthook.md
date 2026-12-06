# Git hooks: lefthook

**Status:** accepted · 2026-12-06

Hooks are managed by [lefthook](https://github.com/evilmartians/lefthook), a
single Go binary distributed as an npm devDependency. `pnpm install` runs the
`prepare` script, which registers the hooks, so a fresh clone needs no manual
setup step.

Chosen over a hand-written `core.hooksPath` shell script and over
husky + lint-staged:

- **vs a plain shell script:** lefthook knows which files are staged, runs jobs
  against exactly those, and re-stages what a formatter rewrites. The shell
  version had to format every tracked file on every commit and hand-roll
  `git add -u`.
- **vs husky + lint-staged:** two dependencies and a Node runner instead of one
  binary, with no capability lefthook lacks at this size.

## Configuration

`pre-commit` runs two serial jobs:

| Job      | Command                                                                     | Why                                                                 |
| -------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `format` | `prettier --write --ignore-unknown {staged_files}` with `stage_fixed: true` | The commit must contain the formatted text, not the pre-format text |
| `lint`   | `oxlint {staged_files}`                                                     | Fails the commit on a design-system violation                       |

Serial, not parallel: the linter must see the formatted output rather than race
the formatter over the same index.

Commands call `node_modules/.bin/*` directly. Hooks run under `sh` on Windows,
where `pnpm` is not on PATH — `pnpm exec` exits 127.

## Deliberately absent

**`pre-push`.** It is added once the project has tests worth running. Prettier
and Oxlint already gate the deploy in CI, so a pre-push hook would duplicate CI
with no new signal. Note that lefthook also writes a `prepare-commit-msg` hook
for commit templates; it is inert without a configured template.

## Consequences

- `pnpm-workspace.yaml` sets `allowBuilds: lefthook: true`. Without it pnpm
  refuses the postinstall that fetches the binary and prints
  `ERR_PNPM_IGNORED_BUILDS`. This is the one package in the project permitted a
  build script.
- Hooks can be skipped with `LEFTHOOK=0 git commit ...`. That is a deliberate
  escape hatch for emergencies, not a workflow.
- CI does not run hooks; it runs `format:check`, `lint`, and `build` directly.
