# Design parity (Figma vs source)

## Purpose

`scripts/design-parity.mjs` is a one-command certification gate that compares the Figma export against the Frontend Mentor source design, viewport by viewport. It FAILED (exit 1) on the original Figma arrow defect and PASSes on the certified exports committed in `design/Figma/` (certified 2026-12-17; hashes below). Re-run it whenever the Figma frames change, before regenerating any visual-test baseline from a new export.

## How to run

Requires Node >= 22 and the already-installed dependencies (`@playwright/test` supplies Chromium for image decoding; no new dependencies). On this Windows machine `pnpm` is not on PATH — run `node` directly from the repo root:

```powershell
node scripts/design-parity.mjs
```

Optional flags (paths are resolved relative to the current working directory; defaults are repo-relative):

| Flag                | Default                                         |
| ------------------- | ----------------------------------------------- |
| `--source-desktop`  | `design/desktop-design.jpg`                     |
| `--source-mobile`   | `design/mobile-design.jpg`                      |
| `--figma-desktop`   | `design/Figma/IP Address Tracker - Desktop.png` |
| `--figma-mobile`    | `design/Figma/IP Address Tracker - Mobile.png`  |
| `--json-out <path>` | — (no file written)                             |
| `--self-test`       | off                                             |

Exit codes: `0` = PASS, `1` = FAIL (a gate exceeded its tolerance/budget), `2` = usage or I/O error (e.g. a missing input image).

## What gates exist

For each viewport (desktop 1440×800, mobile 375×828) the script detects the search button and arrow independently in each image (dark runs merged across the arrow split; bright arrow pixels inside the inset button rect), then checks:

- **Image size** — source and Figma widths/heights must match exactly.
- **Button rect** — x, y, w, h each within tolerance.
- **Arrow bbox** — left, top, width, height each within tolerance.
- **Arrow centroid** — absolute dx/dy and dx/dy relative to each image's own button centre, within tolerance.
- **Pixel diff per region** — % of pixels whose max per-channel absolute difference exceeds 30, against the budgets below. Regions: desktop header `(0,0,1440,280)`, card `(165,200,1110,160)`, button `(940,94,58,58)`; mobile header `(0,0,375,300)`, card `(24,172,327,284)`, button `(293,85,58,58)`.

The **map region** (below the header, outside the card) is explicitly excluded — the map tiles are not part of the design certification.

## Tolerances and budgets

| Gate                             | Tolerance / budget     |
| -------------------------------- | ---------------------- |
| Button x, y, w, h                | 2px each               |
| Arrow bbox left/top/w/h          | 2px each               |
| Arrow centroid dx/dy (abs + rel) | 1.5px each             |
| Pixel-diff header region         | desktop 5% · mobile 9% |
| Pixel-diff card region           | desktop 6% · mobile 8% |
| Pixel-diff button region         | desktop 6% · mobile 9% |

The pixel-diff budgets and diff threshold are constants at the top of `scripts/design-parity.mjs` (`PIXEL_DIFF_BUDGETS_PCT`, `PIXEL_DIFF_THRESHOLD`). Budgets are set from the measured certified values (desktop header 2.1% / card 4.7% / button 3.0%; mobile header 7.6% / card 7.0% / button 6.5% — mobile runs higher from JPEG source noise). The script prints the measured percentage for every region on every run.

## How to read the output

Per viewport the script prints the detected button rect and arrow bbox/centroid/bright-pixel count for Source and Figma, then one row per landmark check (`check | source | figma | delta | tol | PASS/FAIL`) and one row per pixel-diff region (`region measured% (budget N%) PASS/FAIL`). Any `FAIL` row makes the overall `RESULT:` line `FAIL` and the exit code 1. `--json-out <path>` writes the same data as structured JSON for tooling.

## Self-test mode

```powershell
node scripts/design-parity.mjs --self-test
```

This is the permanent fault-injection check of the verifier itself: it loads the Figma images, shifts the arrow glyph pixels inside the button rect up by 3px **in memory only** (vacated pixels filled with the button background sampled from the inset corner pixel), recomputes the arrow landmark, and verifies the comparison against the unmodified Figma now FAILs. It exits 0 only if the detector catches the mutation in both viewports. Self-test writes no files and never modifies its inputs (`--json-out` is ignored in this mode).

## Known divergences

- Arrow glyph: corrected in the certified exports (`design/Figma/`, Chevron fontSize 34→24; mobile search bar moved up 3px to y85). The pre-fix exports still demonstrate the RED gate via flags: `node scripts/design-parity.mjs --figma-desktop .tmp/figma-export/IP-Address-Tracker-Desktop.png --figma-mobile .tmp/figma-export/IP-Address-Tracker-Mobile.png` exits 1 on the arrow landmark checks.
- Button fill: corrected in the certified exports and the app — the Figma rectangles were bound to the `gray-950` text token (`#2B2B2B`), but the source button fill is pure black (`0,0,0`, sampled). Figma rectangles now use a direct `#000000` fill and the app uses `bg-black`; `gray-950` remains the token for info text. Before the correction the button pixel-diff region measured ~96% from the uniform 43-level offset alone.
- Mobile search input state: the Figma mobile frame (and the app visual test) shows the filled sample IP, while the source mobile design shows the placeholder. Accepted divergence, measured at 2.79% of pixels inside the input rect (435px) — inside the mobile header budget, so no mask is applied.

## Certification record (2026-12-17)

| File                                                        | SHA-256 (first 12) |
| ----------------------------------------------------------- | ------------------ |
| `design/desktop-design.jpg` (source)                        | `05fbc303147b`     |
| `design/mobile-design.jpg` (source)                         | `3b1b80c63728`     |
| `design/Figma/IP Address Tracker - Desktop.png` (certified) | `b79248bd7049`     |
| `design/Figma/IP Address Tracker - Mobile.png` (certified)  | `036ece1e619b`     |

Result on the certified exports: `RESULT: PASS` (exit 0), all landmark checks within tolerance, pixel diffs within the budgets above. The `--self-test` fault-injection check exits 0 (detector catches the injected 3px arrow shift in both viewports).
