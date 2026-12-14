# Visual baselines — provenance

These PNGs are the **Figma exports**, not screenshots taken from the app.
They are the expected images for `tests/visual/homepage.spec.ts` (header and
info-card locators). The map area is deliberately excluded: it is a photo
region in the design and an empty placeholder in the app.

| File                                               | Source frame                              | Crop                          |
| -------------------------------------------------- | ----------------------------------------- | ----------------------------- |
| `homepage-header-desktop-win32.png` / `-linux.png` | `IP Address Tracker - Desktop` (1440x800) | x0 y0 w1440 h280              |
| `homepage-header-mobile-win32.png` / `-linux.png`  | `IP Address Tracker - Mobile` (375x828)   | x0 y0 w375 h300               |
| `homepage-card-desktop-win32.png` / `-linux.png`   | `IP Address Tracker - Desktop` (1440x800) | x165 y200 w1110 h160          |
| `homepage-card-mobile-win32.png` / `-linux.png`    | `IP Address Tracker - Mobile` (375x828)   | x24 y172 w327 h284 (app box*) |

\* The Figma mobile card frame is 327x287 at y171; the crop uses the app's
measured box (327x284 at y172) so the locator screenshot sizes match 1:1.

Figma file: `Ip address opencode version`. Platform pairs are byte-identical;
Playwright appends `-<project>-<platform>` to snapshot names, so both are required.

Diff budgets (`maxDiffPixelRatio`, threshold 0.2) are measured glyph-rendering
diffs (Rubik 500 in code vs Regular in Figma): desktop header 1.18% (budget
1.25%), mobile header 3.7% (budget 5%), desktop card 2.8% (budget 3.5%),
mobile card budget 5%.

## Regenerate (only after an intentional design change)

1. Export both frames via MCP `figma_export_assets` (PNG, scale 1) to `.tmp\figma-export\`.
2. Crop the header and card rectangles above (PowerShell `System.Drawing`).
3. Copy each crop to both platform filenames in this folder.
4. Run `playwright test tests/visual/homepage.spec.ts`; inspect any diff image **before**
   accepting the new baseline — never overwrite blindly.

Desktop header baseline: regenerated in commit `9c83370` (search geometry fix).
Mobile header baseline: regenerated in commit `5bae090` (mobile type scale + card offset fixes).
Card baselines: added with the CI Playwright gate (crops of the same Figma exports).
