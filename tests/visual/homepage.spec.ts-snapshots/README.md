# Visual baselines — provenance

These PNGs are the **certified Figma exports**, not screenshots taken from the app.
They are the expected images for `tests/visual/homepage.spec.ts` (header, info-card,
and search-button-interior assertions). The map area is deliberately excluded: it is a
photo region in the design and an empty placeholder in the app.

Certification (Figma vs the original design JPGs) is a separate, rare gate:
`node scripts/design-parity.mjs` — see `Docs/design-parity.md`. Baselines must only
ever be cropped from a Figma export that passes certification.

| File                                                  | Source frame                              | Crop                             |
| ----------------------------------------------------- | ----------------------------------------- | -------------------------------- |
| `homepage-header-desktop-win32.png` / `-linux.png`    | `IP Address Tracker - Desktop` (1440x800) | x0 y0 w1440 h280                 |
| `homepage-header-mobile-win32.png` / `-linux.png`     | `IP Address Tracker - Mobile` (375x828)   | x0 y0 w375 h300                  |
| `homepage-card-desktop-win32.png` / `-linux.png`      | `IP Address Tracker - Desktop` (1440x800) | x165 y200 w1110 h160             |
| `homepage-card-mobile-win32.png` / `-linux.png`       | `IP Address Tracker - Mobile` (375x828)   | x24 y172 w327 h284 (app box*)    |
| `homepage-search-button-desktop-win32.png` / `-linux` | `IP Address Tracker - Desktop` (1440x800) | x946 y100 w46 h46 (button inset) |
| `homepage-search-button-mobile-win32.png` / `-linux`  | `IP Address Tracker - Mobile` (375x828)   | x299 y91 w46 h46 (button inset)  |

\* The Figma mobile card frame is 327x287 at y171; the crop uses the app's
measured box (327x284 at y172) so the locator screenshot sizes match 1:1.

The search-button crops are the button interior inset by 6px on every side:
the rounded edges alone measured ~220 differing pixels from subpixel rendering,
which would swamp the arrow glyph (~34px) the assertion exists to guard. The test
also asserts the icon box is centered in the 58x58 button (≤1px) — a pure
screenshot budget over the whole header cannot see a 2–3px arrow shift.

Figma file: `Ip address opencode version`; certified full-frame exports live in
`design/Figma/`. Platform pairs are byte-identical;
Playwright appends `-<project>-<platform>` to snapshot names, so both are required.

Diff budgets (`maxDiffPixelRatio`, threshold 0.2) are measured glyph-rendering
diffs (Rubik 500 in code vs Regular in Figma): desktop header 1.18% (budget
1.25%), mobile header 3.7% (budget 5%), desktop card 2.8% (budget 3.5%),
mobile card budget 5%, search-button interior 1.5% (budget 2.5%).

## Regenerate (only after an intentional, certified design change)

1. Export both frames via MCP `figma_export_assets` (PNG, scale 1); save them to
   `design/Figma/` as the new certified exports.
2. Run `node scripts/design-parity.mjs` — certification against `design/*.jpg`
   must pass before any baseline is regenerated from the export. Inspect the
   printed landmark deltas and any `--json-out` report.
3. Crop the header, card, and button-interior rectangles above
   (PowerShell `System.Drawing`).
4. Copy each crop to both platform filenames in this folder.
5. Run `playwright test tests/visual/homepage.spec.ts`; inspect any diff image **before**
   accepting the new baseline — never overwrite blindly.

Desktop header baseline: regenerated in commit `9c83370` (search geometry fix).
Mobile header baseline: regenerated in commit `5bae090` (mobile type scale + card offset fixes).
Card baselines: added with the CI Playwright gate (crops of the same Figma exports).
Search-button baselines + geometry assertion: added when the design-parity
certification gate was introduced (Figma chevron corrected to the source glyph:
24px font, mobile search bar up 3px to y85).
