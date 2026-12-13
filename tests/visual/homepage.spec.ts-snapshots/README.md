# Visual baselines — provenance

These PNGs are the **Figma exports**, not screenshots taken from the app.
They are the expected images for `tests/visual/homepage.spec.ts` (header locator).

| File                                               | Source frame                              | Crop             |
| -------------------------------------------------- | ----------------------------------------- | ---------------- |
| `homepage-header-desktop-win32.png` / `-linux.png` | `IP Address Tracker - Desktop` (1440x800) | x0 y0 w1440 h280 |
| `homepage-header-mobile-win32.png` / `-linux.png`  | `IP Address Tracker - Mobile` (375x828)   | x0 y0 w375 h300  |

Figma file: `Ip address opencode version`. Platform pairs are byte-identical;
Playwright appends `-<project>-<platform>` to snapshot names, so both are required.

## Regenerate (only after an intentional design change)

1. Export both frames via MCP `figma_export_assets` (PNG, scale 1) to `.tmp\figma-export\`.
2. Crop the header rectangles above (PowerShell `System.Drawing`, as in the workflow doc).
3. Copy each crop to both platform filenames in this folder.
4. Run `playwright test tests/visual/homepage.spec.ts`; inspect any diff image **before**
   accepting the new baseline — never overwrite blindly (see workflow doc §5.5).

Desktop baseline: regenerated in commit `9c83370` (search geometry fix).
Mobile baseline: regenerated in commit `5bae090` (mobile type scale + card offset fixes).
