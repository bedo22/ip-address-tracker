# Image → UI Workflow (Draft)

> Status: draft, distilled from the IP Address Tracker rebuild (Dec 2026).
> Companion doc: [`style-guide.md`](./style-guide.md) holds the actual tokens, text styles,
> frame inventory, and known divergences for this project. This doc is the repeatable process.

## Purpose

Turn a static design image (mockup screenshot) into:

1. a measurable spec,
2. an editable Figma frame bound to a small design system,
3. production code in this repo that matches the spec,
4. numeric verification that the code matches — not just "looks close".

Use this workflow when the deliverable is judged against a design image. Do not use it for
greenfield UI with no reference image (design in code/Figma directly instead).

## Principles

- **Measure, don't eyeball.** Every coordinate comes from a pixel scan of the source image
  or from the running app, never from guessing at a scaled screenshot.
- **Code tokens are the source of truth.** `src/index.css` `@theme` wins; Figma variables
  mirror the code. Figma is the visual spec, the repo is the deliverable.
- **Static frames first, components later.** A pixel-accurate static frame verifies geometry;
  component sets are a separate, later investment.
- **Verify in regions.** Photo/map areas are image fills; geometry and typography are verified
  in the UI region (header, controls, cards) with band/landmark scans, not only global percentages.
- **Smallest change that fixes the measured gap.** One hypothesis, one fix, re-measure.

## Roles and why

| Phase            | Agent                                                               | You (human)                                                        | Why this split                                                                     |
| ---------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| 1. Measure       | Pixel-scans the image; writes the measurement table                 | Provide/approve the source image                                   | Mockups are hand-placed; eyeballing caused the first 30px error (search bar width) |
| 2. Figma frame   | Builds the static spec frame via MCP                                | Open Figma Desktop + run the Desktop Bridge plugin                 | The plugin only runs inside your desktop session; the agent cannot start it        |
| 3. Design system | Creates/binds tokens and styles from code values                    | Approve token scope; keep the plugin connected                     | Code tokens are the source of truth — Figma mirrors, never invents                 |
| 4. Code          | Converts spec into the existing components, smallest diffs          | Decide intentional divergences (e.g. placeholder vs filled states) | Production code must stay idiomatic; generated absolute CSS is not merged          |
| 5. Verify        | Runs screenshots, pixel diffs, and band scans; shows you the images | Review diff images; approve any baseline regeneration              | Numbers prove geometry; your eyes catch plausibility errors numbers miss           |
| 6. Ship          | Cleans temp artifacts, commits, pushes, opens/updates the PR        | Review and merge                                                   | Commits are the durable record; generated images are not                           |

## Prerequisites (this machine)

- Node 22 (`node --version`). `pnpm` is installed globally (`npm i -g pnpm`, into
  `%APPDATA%\npm`, which is on the User PATH) — plain `pnpm` works in new terminals; agent
  tool shells may still need that directory prepended to PATH or the `corepack pnpm` fallback
  (`corepack enable` needs admin for `C:\Program Files\nodejs`). The `opencode` CLI is absent;
  edit its config files directly. Local `node_modules\.bin\` binaries remain a fallback.
- Figma Desktop running with the "Figma Desktop Bridge" plugin open on the target file
  (green READY). Plugin manifest lives at `~/.figma-console-mcp/plugin/manifest.json`
  (auto-created by the MCP server); the repo also has a copy in `.figma-bridge/`.
- MCP server `figma-console` configured globally at
  `C:\Users\bedok\.config\opencode\opencode.json` under `mcp.servers` (not `mcp` directly):

  ```jsonc
  "figma-console": {
    "type": "local",
    "protocol": "legacy", // REQUIRED here: OpenCode's 2026-07-28 probe fails against this server
    "command": ["npx", "-y", "figma-console-mcp@latest"],
    "environment": {
      "FIGMA_ACCESS_TOKEN": "{env:FIGMA_ACCESS_TOKEN}", // user env var; never hardcode the secret
      "ENABLE_MCP_APPS": "true",
      "FIGMA_TOOLSETS": "variables,assets,inspect" // 68 tools: core(30) + variables + assets + inspect
    },
    "timeout": { "startup": 60000, "catalog": 60000 }
  }
  ```

  Why `legacy`: the server supports both protocol eras by design (`serveStdio` for 2025-era
  `initialize` and 2026-07-28 `server/discover`), and it answers `server/discover` correctly.
  OpenCode's auto-probe still failed (`Received a response for an unknown message ID:
server-discover-probe-1`, then `Method not found`). `protocol: "legacy"` is the documented
  OpenCode escape hatch that skips the probe. Trade-off: no 2026-07-28 sessionless/tasks
  features; everything used so far works on legacy.

- Before any Figma work, verify `figma_get_status({probe:true})` succeeds and note:
  file name/key, plugin version, server pid/port. Multiple stale server instances can squat
  ports 9223-9232 (the plugin connects to all of them); the `N server(s)` badge in the plugin
  is the health check. Node IDs from `figma_execute` are session-specific — never reuse them
  across sessions without re-checking.
- Keep toolsets lean. Default here is `variables,assets,inspect` (68 tools). Enable `parity`
  only during a parity pass, `components` only when authoring component sets. Enabling all
  toolsets once showed 155 tools — most of the context budget for no benefit.

## Phase 1 — Inventory and measure the image

Inputs to collect first:

- Design images and their pixel dimensions (this project: `design/desktop-design.jpg`
  1440x800, `design/mobile-design.jpg` 375x828).
- Existing code tokens (`src/index.css` `@theme`), existing components, existing image assets
  (`src/assets/pattern-bg-*.png` was already 1440x280 / 375x300 — exactly header-sized).
- Whether the app already implements parts of the UI (here it did). The job may be
  "adjust code to spec", not "generate code from zero".

### Pixel scan (PowerShell + System.Drawing on Windows)

Load the image once: `[System.Drawing.Bitmap]::FromFile((Resolve-Path $path))`, sample with
`GetPixel($x,$y)`. Scans that proved useful:

| Goal          | Scan                                                                                                | What it gave us                                                               |
| ------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Image size    | `$img.Width/Height`                                                                                 | Canvas sizes for both frames                                                  |
| Header bottom | Column scan at left edge; first row that stops being blue-dominant, contiguous from top             | Desktop header ends y=280; mobile y=300 (matches pattern assets)              |
| Card bounds   | Row scan for near-white runs (R,G,B > 245) at a mid-card row; pure-white contiguous run in a column | Card x=165..1275 (w=1110), top y=200, bottom y=360                            |
| Search bar    | White run on a search-bar row; black segment after it                                               | x=443, white input to 970, 58px black button                                  |
| Title box     | White-pixel bounding box in top rows                                                                | Title glyphs y=37..58, centred x                                              |
| Text bands    | Rows containing >8 dark pixels (<110) = value caps; neutral-gray pixels (90..205) = label caps      | Value caps and label caps per field → derive text-box tops, line-height, gaps |
| Separators    | Neutral-gray (185..240) runs on a row _between_ label and value glyphs (e.g. y=258), width ≤ 4      | Separator x=442/720/997; column scan at x=442 gave y=243..317 × 75px tall     |

Rules learned:

- Scan in a **clean column/row** (away from text glyphs) or text antialiasing pollutes results.
- A pixel value like `rgb(216,216,216)` sampled at a landmark can reveal a 1px separator's
  exact x. Sample points are cheap evidence — use them.
- Text-box top ≈ cap top − offset. For Rubik: 12px label in 16px line-height ≈ cap−4;
  26px value in 30px line-height ≈ cap−7. Derive line-height from cap-to-cap distance
  between wrapped lines (desktop values: caps at 270 and 300 → line-height 30).

Record measurements in a table before touching Figma. Every later number traces back to it.

## Phase 2 — Rebuild the design in Figma (static spec frame)

1. `figma_list_open_files` + `figma_search_components` first. A blank file has no components,
   styles, or variables — check, don't assume. If empty, hand-build with `figma_execute`.
2. Create the frame at the design's pixel size. Build inside the frame, never loose on the page.
   Use absolute positioning for the spec frame (predictable geometry beats auto-layout here).
3. Layer order: background rects (header gradient fallback, map placeholder) → image layers →
   title/search/card/texts/separators on top.
4. Image areas: use project assets where they exist (pattern PNGs). For the map, crop the
   needed region out of the design JPG (PowerShell `Clone(Rectangle)`) and import it as a
   layer with `figma_import_image` (`fit:"exact"`, parent = frame, then reorder with
   `insertChild` right after its placeholder rect). Known wart: the crop contains the bottom
   fragment of the design's own card hidden under our card — see Known divergences.
   The location pin is baked into the crop; there is no separate pin layer.
5. Fonts: check `figma.listAvailableFontsAsync()` first. Here Rubik exists only as
   Regular/Bold (no Medium 500), so Figma text uses Regular where the code uses 500.
6. Screenshot every frame with `figma_capture_screenshot` and eyeball it against the source
   image before moving on. Iterate at most 3 rounds; then rely on numeric scans.

## Phase 3 — Design system in Figma

Create tokens in **one** batch call (`figma_setup_design_tokens`: collection + one mode +
all variables). Keep it minimal: only tokens that will actually be bound.

Then bind, in this order of reliability:

- **Fills → variables**: node `fills` assignments with `boundVariables` work on shapes and
  text nodes (`{type:'SOLID', color, boundVariables:{color:{type:'VARIABLE_ALIAS', id}}}`),
  or use `figma_set_fills` with `variableId`.
- **Corner radius → variables**: `node.setBoundVariable('cornerRadius', var)` for uniform,
  or per-corner fields named `topLeftRadius` / `topRightRadius` / `bottomLeftRadius` /
  `bottomRightRadius` (the `cornerRadiusTopLeft` spelling is rejected — the error lists the
  valid fields).
- **Gradient stops → variables**: works, but each stop color needs an alpha channel
  (`{r,g,b,a:1}`) or validation fails with `Required value missing at gradientStops[0].color.a`.
- **Text styles**: create with `figma.createTextStyle()` (font/size/line-height/letter-spacing/
  textCase all settable). **Fills on text styles throw `object is not extensible`** in this
  file's dynamic-page mode — even plain solid fills, and `setFillsAsync` is unavailable.
  Workaround used here: styles carry typography only; colours are bound on the nodes.
- **Applying styles**: `textStyleId` setter throws under dynamic-page; use
  `await node.setTextStyleIdAsync(id)` (same pattern for `setEffectStyleIdAsync`).
  Re-set `textAlignHorizontal` after applying a style (style application can reset it).
- **Effect style**: `figma.createEffectStyle()` + `effects` assignment works fine.
- **Text creation order matters**: set `fontName` (and load the font) _before_
  `textAutoResize`, or new nodes default to unloaded Inter and throw.

Verify the DS exists: `figma_get_variables` (expect the collection + count),
`figma_get_text_styles` (count), and spot-check one node of each kind for
`fills[0].boundVariables` / `textStyleId` / `effectStyleId` via `figma_execute`.

End state of this project: collection `IP Tracker` (Light) with 7 COLOR + 2 FLOAT (radius)
variables; 4 text styles; 1 effect style; both frames fully bound except image layers.
Details live in `style-guide.md` — don't duplicate the tables there.

## Phase 4 — Convert spec to code

- Prefer adjusting existing components/classes over generating new structure. Map spec values
  onto the existing token system (`src/index.css` `@theme`) and Tailwind classes; add a CSS
  token instead of one-off arbitrary values when the value repeats (e.g. `--color-separator`).
- Translate the measured geometry into responsive classes, per breakpoint. Examples from
  this run: desktop card `max-w-[1110px]`, `md:px-9 md:py-9`, radius 16px; mobile centred
  stacked fields (`text-center md:text-left`), tighter field pitch.
- Deliberate divergences are allowed but must be recorded in `style-guide.md` (e.g. the app
  shows the empty placeholder state while the mobile design screenshot shows a filled IP;
  `SpaceX Starlink` stays one line in code at 26px because it fits its column, while the
  mockup wraps it).
- Format edited files with the local Prettier bin, then build:
  `.\node_modules\.bin\prettier.cmd --write <files>` and
  `.\node_modules\.bin\tsc.cmd -b` + `.\node_modules\.bin\vite.cmd build`.

## Phase 5 — Verification mechanism (the important part)

Verification has three layers. All three were needed; any one alone would have lied.

### 5.1 Visual

`figma_capture_screenshot` per frame, compared side-by-side with the source image by eye.
Catches gross layout errors fast. Never the final word.

### 5.2 App screenshots (Playwright)

1. Build, then serve the production build:
   `.\node_modules\.bin\vite.cmd preview --port 4173 --host 127.0.0.1` (background).
   The repo's `playwright.config.ts` already expects this (`reuseExistingServer: true`,
   baseURL `http://localhost:4173/ip-address-tracker/`, projects at 1440x800 and 375x812 —
   override the mobile viewport to 375x828 for parity, matching the design image).
2. Temporary spec (delete after use — do not commit it): goto `/`, `networkidle`, then inject
   the design's sample values into the DOM (`dd` textContents, search input value) so the
   app renders in the same state as the mockup, wait ~300ms, screenshot per project to
   `.tmp\parity\app-<project>.png` (use `testInfo.project.name` in the path; the config runs
   projects in parallel).
3. Run: `.\node_modules\.bin\playwright.cmd test tests/parity.spec.ts`.

The committed version of this test lives at `tests/visual/homepage.spec.ts` and compares
only the `header` locator against a cropped Figma header baseline (1440x280), because the
full-frame comparison always fails on the live-map-vs-photo map area (known divergence).
Snapshot filenames carry Playwright's `-<project>-<platform>` suffix (win32 locally, linux
in CI); identical Figma baselines are committed for both. Form behavior has its own spec
(`tests/search-form.spec.ts`), and Stage 4 behavior/map geometry has `tests/stage4.spec.ts`
(all API + tile requests mocked locally). Accessibility is checked episodically with
Lighthouse (§5.6), not inside the Playwright suite.

### 5.3 Pixel diff + landmark scans

PowerShell diff (name the function something else — `Diff` collides with the `Compare-Object`
alias):

```powershell
function RegionStats($p1, $p2, $step, $yMax, $label) {
  $a = [System.Drawing.Bitmap]::FromFile($p1); $b = [System.Drawing.Bitmap]::FromFile($p2)
  $W = $a.Width; $n = 0; $sum = 0; $exact = 0; $close = 0
  for ($y = 0; $y -lt $yMax; $y += $step) { for ($x = 0; $x -lt $W; $x += $step) {
    $pa = $a.GetPixel($x, $y); $pb = $b.GetPixel($x, $y)
    $dd = [Math]::Abs($pa.R-$pb.R) + [Math]::Abs($pa.G-$pb.G) + [Math]::Abs($pa.B-$pb.B)
    $sum += $dd; $n++; if ($dd -eq 0) { $exact++ }; if ($dd -le 12) { $close++ }
  }}
  Write-Host "$label sampled=$n meanDiff=$([Math]::Round($sum/$n,2))/765 exact%=$([Math]::Round(100*$exact/$n,2)) within12%=$([Math]::Round(100*$close/$n,2))"
  $a.Dispose(); $b.Dispose()
}
```

Metrics: `exact%` = sampled pixels with zero RGB difference; `within12%` = total RGB
difference ≤ 12 (≈4 per channel); `meanDiff/765` = average total difference.

Run three comparisons:

1. **Figma export vs design JPG** (whole frame) — validates the Figma rebuild itself.
2. **App screenshot vs design JPG** and **app screenshot vs Figma export**, restricted to the
   **UI region** (desktop y<380, mobile y<480): header + card only. The map area is excluded
   because in code it is a live map that will never pixel-match a mockup.

Interpretation rules (learned the hard way):

- Identical source assets (same pattern PNG, map cropped from the same JPG) inflate `exact%`
  in those areas. Fine — they prove placement, not typography.
- Text-heavy regions never reach high `exact%` against a JPEG mockup: JPEG noise around
  glyphs plus font-weight/rendering differences dominate. Desktop app vs design landed at
  exact 34% / within12 84% even with geometry correct to 1-2px. **Do not chase exact% in text.**
- The trustworthy geometry signals are the **band scans on the app screenshot**, mirroring
  Phase 1: value/label cap bands (target: within ~2px of design caps), card white-segment
  bounds in a clean column, separator runs on the between-glyphs row, and 1px landmark samples.
- Compare meanDiff deltas after a fix, same pair, same region/step (e.g. desktop app vs Figma
  header+card improved 24.57 → 22.19 after the separator overlay fix).

Benchmarks achieved on this project (sanity reference, not universal thresholds):

| Comparison                                 | exact% | within12% | meanDiff/765 |
| ------------------------------------------ | ------ | --------- | ------------ |
| Figma desktop export vs design JPG (whole) | 70.33  | 93.78     | 10.28        |
| Figma mobile export vs design JPG (whole)  | 71.43  | 88.12     | 23.59        |
| App desktop vs Figma export (header+card)  | 82.85  | 87.35     | 22.19        |
| App desktop vs design JPG (header+card)    | 34.16  | 84.19     | 25.00        |
| App mobile vs design JPG (header+card)     | 48.53  | 76.16     | 54.38        |

Plus band-level accuracy: desktop value caps 269/299 vs design 270/300; mobile value caps
uniformly 2px above design; mobile card top 170 vs 171, bottom 453 vs ~458.

### 5.4 Iteration loop

For each measured gap: state one hypothesis → smallest fix → rebuild → re-screenshot →
re-scan the same landmark/band → record the delta. Worked examples from this run:

- **Separators invisible in app**: row scan found zero runs. Cause: separator inside a
  `block` wrapper has height 0 (`self-stretch` needs a flex parent). Fix: flex parent, then
  final form = absolute overlay (75px tall) so it stops consuming layout width.
- **Columns phase-shifted +49px**: in-flow separator wrappers (49px each) pushed every column
  after the first. Fix: overlay separators (width 0 wrapper) — text pitch/starts returned to
  design positions. A uniform -18px overlay still placed separators at 443/702/962 vs design
  442/720/997, and glyph scans showed the mockup's text columns themselves are hand-placed
  (starts 197/475/753/1030, not evenly spaced). Per-column offsets for both texts and separators
  then matched the mockup within ~1px, verified by rescanning the same rows.
- **Mobile card offset**: a fixed `-mt-32` (-128px) from the 300px header bottom places the
  card top at 172 vs design 171. Note Tailwind v4's bare `translate-y-46` means 46×0.25rem
  (184px), **not** 46% — that bug slid the mobile card up over the search bar; it was caught
  by the mobile header visual test (14% of pixels differed) and fixed with the margin above.

Stop when band/landmark errors are ≤ ~2px and remaining diffs are explained by rendering
(JPEG, font weight, placeholder-vs-filled state). Record what's left in `style-guide.md`.

### 5.5 Committed visual test, thresholds, and their limits

What is committed (`tests/visual/homepage.spec.ts`, both projects): set the project viewport
(desktop 1440x800, mobile 375x828), `goto("/")` via the config baseURL, inject the design
sample values (mobile search field filled, matching the Figma state), then
`expect(page.locator("header")).toHaveScreenshot("homepage-header.png", ...)` with
`threshold: 0.2` and `maxDiffPixelRatio: 0.0125` (desktop) / `0.05` (mobile); the same spec
also asserts `[data-slot="card"]` (desktop 0.035 / mobile 0.05) and the search-button
interior (0.025) plus an icon-centering geometry check. Baselines are crops of the Figma
frame exports (header 1440x280 / 375x300, card, button interior) committed per
project+platform with Playwright's `-<project>-<platform>` suffix.

Run it (start the preview server yourself first and let `reuseExistingServer` pick it up —
the config's webServer spawns `pnpm preview`, which needs `pnpm` on PATH):

```powershell
.\node_modules\.bin\vite.cmd preview --port 4173 --host 127.0.0.1   # background
.\node_modules\.bin\playwright.cmd test tests/visual/homepage.spec.ts
```

To regenerate baselines after an intentional design change: re-export the Figma frames,
re-crop the headers, copy to both platform filenames, run, and **inspect the diff image
before accepting** — a regenerated baseline that silently absorbs a regression is worse
than no test.

Why scope to the header: a full-frame comparison always fails on the live-map-vs-photo map
area (measured full-page diff: 42,823px even with geometry correct). The full-page diff
remains the one-off diagnostic (5.2/5.3); the committed test guards the region that is
actually deterministic. Why `threshold: 0.2`: pixels whose color differs by ≤20% are ignored,
which absorbs antialiasing/JPEG/subpixel-text noise while still counting structural changes
(moved bars/cards, wrong colors). Why the budgets: they are **measured**, not aspirational.
The desktop header diff measures 4,744px (1.18% of 403,200px) since the label token darkened
to `#767676` — darker glyph edges cross the 0.2 threshold more often — hence 0.0125 there.
The mobile header (112,500px) shows the same absolute glyph-rendering diff (~4,100px, Rubik
500 in code vs Regular in Figma) = 3.7%, hence 0.05 there. A ratio budget otherwise punishes
small canvases for identical rendering noise.

The strongest argument against these thresholds — read before trusting or loosening them:

- **They were fitted to pass.** The budgets were chosen after observing the current
  rendering diff, not derived from a user-visible tolerance. A budget picked because the
  test passes can creep upward with every rendering change until it guards nothing.
- **Pixel ratio is area-blind.** Small but highly visible changes hide inside the allowance
  (on mobile a 10px search-bar shift is ~1% — under the 5% budget if other noise is low),
  while large but unimportant noise (font weight) consumes it. The test can pass a real
  regression and fail a non-change.
- **Baselines enshrine the Figma frame, right or wrong.** When the Figma text columns were
  misplaced, a Figma-backed test alone would have locked the wrong positions in. Pixel
  tests measure consistency between two artifacts, not correctness against the design image;
  the band/landmark scans in 5.3 remain the primary geometry evidence.
- **Rendering drift across machines.** Font hinting and color handling differ by OS/browser,
  so baselines are platform-specific and brittle — the usual failure mode is blindly
  regenerating baselines (absorbing regressions) or loosening thresholds until the test is
  decoration.

Mitigations adopted here: budgets are documented with their measured values (this section);
geometry claims are always backed by band scans against the design JPG; and if Figma gains
Rubik Medium (removing the largest noise source), the budgets should be tightened, not kept.

### 5.6 Tool policy: Lighthouse and Chrome DevTools MCP

- **Lighthouse (accessibility) — episodic, not a dependency.** Run after any change that
  touches text, colors, or structure. It is not installed in this repo; run it once via `npx`
  against the preview server and treat the JSON report as scratch (`.tmp/lighthouse-a11y.json`):

  ```powershell
  npx lighthouse http://127.0.0.1:4173/ip-address-tracker/ --only-categories=accessibility `
    --output=json --output-path=.tmp\lighthouse-a11y.json `
    --chrome-path="C:\Program Files\Google\Chrome\Application\chrome.exe" `
    --chrome-flags="--headless=new --no-sandbox" --quiet
  ```

  Record findings as divergences in `style-guide.md` until fixed or explicitly accepted.
  First run (Dec 2026): score 89 — label contrast (`gray-400` ≈ 3.03:1, needs 4.5:1) and
  `<dl>` nesting (see pitfalls table).

- **Chrome DevTools MCP — on demand only, never registered by default.** Its unique value
  over Playwright is interactive debugging: console/network inspection, performance traces,
  computed-cascade provenance (`get_css_styles`), and exploratory breakpoint checks.
  Screenshot/resize/evaluate duplicate Playwright, so a permanent registration would tax
  every session's context for occasional use (the 155-tool lesson, §Prerequisites).
  If a task needs it (e.g. API integration debugging), enable it project-scoped for that
  session only, with `--slim --no-usage-statistics` (the server collects usage statistics by
  default and performance tools can send trace URLs to the CrUX API), then disable it again.
  Committed verification always stays in Playwright — interactive findings are not evidence
  until reproduced as a test or a scan.
- **Modern Web Guidance skills — installed locally, consulted per task.** Copied from
  `github.com/GoogleChrome/modern-web-guidance` to `~/.agents/skills/modern-web-guidance` and
  `~/.claude/skills/modern-web-guidance` (source clone is regenerable scratch in `.tmp/`).
  Invoke the `modern-web-guidance` skill — or its CLI (`search`/`retrieve`/`legacy-scan` via
  `npx modern-web-guidance@latest`) — before writing HTML/CSS/client-side JS, especially for
  forms, accessibility, and responsive layout. Applied so far: validate-after-interaction and
  accessible-error-announcement patterns in the search form, IME-safe Enter, `enterKeyHint`,
  and `theme-color`/`color-scheme` metas. The full feature catalog was not audited; pull only
  the guide relevant to the task at hand.

## Phase 6 — Cleanup and report

### Artifact retention (generated images)

Three tiers, so the repo keeps only what tests actually assert:

| Tier                     | Lives in                                                       | Committed?                   | Lifetime                                                   |
| ------------------------ | -------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------- |
| Asserted baselines       | `tests/visual/homepage.spec.ts-snapshots/` (header crops only) | Yes — the only images in git | Until the design changes; regenerate per §5.5              |
| Failure evidence         | `test-results/` (Playwright)                                   | No                           | One run — Playwright wipes it next run, which is a feature |
| Scratch captures/exports | `.tmp/` (gitignored)                                           | No                           | Regenerable from the commands in §5.2/5.5; delete freely   |

Rules:

- One baseline per (project, platform) actually run. The win32/linux copies are identical
  bytes — that duplication is Playwright's naming tax, not content duplication to "clean up".
- Never commit full-frame exports; crops only. Current total: 4 files, ~0.5MB. If snapshots
  grow past ~1MB, revisit the scope of the test, not the storage.
- Keep at most one before/after pair in `.tmp\parity\before\` when a doc or PR discussion
  references it; everything else in `.tmp\` is regenerable scratch.
- Provenance for baselines is text, not images: see
  `tests/visual/homepage.spec.ts-snapshots/README.md` (source frame, crop, regeneration steps).
  Never cite a `.tmp\` or `test-results\` path as a durable record — cite the numbers.

- Delete the temporary parity spec; stop the preview server (kill the process listening on
  4173).
- `git status --short`: list only intended files. (`.gitignore` was already modified before
  this work began — untouched.)
- Final report must include: what was built, the verification numbers (above), files changed,
  and the remaining divergences. End with what was skipped and the known risk — see the
  reporting habit in `style-guide.md`'s divergence list.

## Pitfalls cheatsheet

| Symptom                                              | Cause                                                                                                                                    | Fix                                                                                                     |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| MCP `Method not found` on connect                    | OpenCode 2026-07-28 probe vs this server                                                                                                 | `"protocol": "legacy"` in server config                                                                 |
| Tools list suddenly empty                            | Server reconnecting after a config edit                                                                                                  | Wait for catalog refresh; check log `mcp connected ... tools=N`                                         |
| `object is not extensible` setting style fills       | Dynamic-page: text-style `fills` setter rejected                                                                                         | Styles = typography only; bind colours on nodes                                                         |
| `Cannot call with documentAccess: dynamic-page`      | Sync `textStyleId` setter                                                                                                                | `setTextStyleIdAsync` / `setEffectStyleIdAsync`                                                         |
| `Required value missing at gradientStops[0].color.a` | Gradient stop colour without alpha                                                                                                       | Always include `a: 1` in gradient stop colours                                                          |
| `Invalid option` for corner field                    | Wrong field name                                                                                                                         | Use `topLeftRadius` etc.; error message lists valid fields                                              |
| `Cannot write to node with unloaded font "Inter..."` | `textAutoResize` before font set/load                                                                                                    | `loadFontAsync` first; set `fontName` before `textAutoResize`                                           |
| `pnpm`/`opencode` not found                          | Not on PATH on this machine                                                                                                              | Use `.\node_modules\.bin\<tool>.cmd`; edit config files directly (preserve unrelated settings)          |
| PowerShell `Diff` function conflicts                 | `diff` is an alias for `Compare-Object`                                                                                                  | Name helpers e.g. `PixelStats`/`RegionStats`; use `Write-Host` for stats, return only the bitmap        |
| Ghost card fragment in map area                      | Map crop taken from design JPG includes the design's card bottom                                                                         | Keep card covering it; document it; re-crop from a map-only source if the card ever moves               |
| Mobile fonts look "too big" vs mockup                | Mobile mockup uses a smaller type scale than desktop (title ~25px, values ~20px measured from cap heights/glyph widths)                  | Measure caps per breakpoint; do not copy the desktop scale down                                         |
| Mobile values not centered                           | Flex-item wrapper shrink-to-fit: the text container is only as wide as its widest line                                                   | Give the wrapper `w-full` below `lg` so inherited `text-center` actually centers                        |
| Desktop row layout overflows at tablet widths        | `md` (768px) is too narrow for four 26px text columns — the IP value spills over its separator (invisible to page-level overflow checks) | Switch the card direction at `lg` (1024px); audit with screenshots + band scans, not only `scrollWidth` |

## Current state (Dec 2026)

- Stages A1–A5 / B1–B4 done: setup, semantic structure, static responsive styling matched to
  the design at 375/1440 (320–1440 audit), Figma design system bound to code tokens, and
  Stage 4 — live IPify lookup + Leaflet/OpenStreetMap map (`tests/stage4.spec.ts`).
- Committed verification: header/card/button visual baselines, search-form validation
  tests, Stage 4 behavior + map geometry tests, and episodic Lighthouse accessibility (100
  after the contrast and `<dl>` fixes; rerun needed after the map change).
- Next (Stage 6 → 7): Hardening close-out (Lighthouse rerun, map a11y review) and Ship
  (custom README, submit). PR #2 (`feat/stage-4-dynamic-integration`) is open; deploying to
  Pages happens on merge to `main`.

## Open items / next steps (not done yet)

- Update to Stage 6/7: rerun Lighthouse after the map change; write the project README.
- Figma component sets for SearchBar/InfoCard (frames are static layers today).
- CI now runs `test:e2e` (see `ci.yml`); visual baselines remain platform-specific (win32/
  linux copies committed) and are local regression checks.
- Optional: Lunacy as a viewer only (open a locally saved `.fig`). Not part of this workflow:
  its generated code is absolute CSS without our tokens, and it would fork the source of truth.

## Start-here checklist for the next agent

1. Read `Docs/style-guide.md` (tokens diverge-from list) — this doc is the process, that one is the state.
2. `figma_get_status({probe:true})` → confirm file, plugin, port. `figma_get_variables` +
   `figma_get_text_styles` → confirm the DS is still there.
3. Pixel-scan any new reference image (Phase 1 table) before designing anything.
4. Build/adjust the Figma frame (Phase 2), bind the DS (Phase 3), screenshot-check.
5. Adjust code (Phase 4), format + build.
6. Parity: app screenshots with injected sample values → region pixel diff + band scans (Phase 5).
7. Iterate on measured gaps only; update divergences in `style-guide.md`; clean up temp files.
