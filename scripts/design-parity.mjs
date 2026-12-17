// One-command Figma-vs-source design certification (see Docs/design-parity.md).
// Pixel-diff budgets are set from the measured certified export (desktop
// header 2.1% / card 4.7% / button 3.0%; mobile header 7.6% / card 7.0% /
// button 6.5% at threshold 30 — mobile is higher from JPEG source noise).
import { createRequire } from "node:module"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const PIXEL_DIFF_BUDGETS_PCT = {
  desktop: { header: 5, card: 6, button: 6 },
  mobile: { header: 9, card: 8, button: 9 },
}
const BUTTON_TOL_PX = 2
const ARROW_BBOX_TOL_PX = 2
const ARROW_CENTROID_TOL_PX = 1.5
const PIXEL_DIFF_THRESHOLD = 30

const REGIONS = {
  desktop: {
    header: { x: 0, y: 0, w: 1440, h: 280 },
    card: { x: 165, y: 200, w: 1110, h: 160 },
    button: { x: 940, y: 94, w: 58, h: 58 },
  },
  mobile: {
    header: { x: 0, y: 0, w: 375, h: 300 },
    card: { x: 24, y: 172, w: 327, h: 284 },
    button: { x: 293, y: 85, w: 58, h: 58 },
  },
}

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

function parseArgs(argv) {
  const opts = {
    selfTest: false,
    jsonOut: null,
    figmaDesktop: null,
    figmaMobile: null,
    sourceDesktop: null,
    sourceMobile: null,
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    const nextValue = () => {
      if (i + 1 >= argv.length || argv[i + 1].startsWith("--")) {
        throw new Error(`Missing value for ${arg}`)
      }
      return argv[++i]
    }
    switch (arg) {
      case "--self-test":
        opts.selfTest = true
        break
      case "--figma-desktop":
        opts.figmaDesktop = nextValue()
        break
      case "--figma-mobile":
        opts.figmaMobile = nextValue()
        break
      case "--source-desktop":
        opts.sourceDesktop = nextValue()
        break
      case "--source-mobile":
        opts.sourceMobile = nextValue()
        break
      case "--json-out":
        opts.jsonOut = nextValue()
        break
      default:
        throw new Error(`Unknown argument: ${arg}`)
    }
  }
  return opts
}

function resolveInput(flagValue, defaultRel) {
  return flagValue ? path.resolve(flagValue) : path.join(REPO_ROOT, defaultRel)
}

async function loadChromium() {
  try {
    const mod = await import("@playwright/test")
    const chromium = mod.chromium ?? mod.default?.chromium
    if (chromium) return chromium
  } catch {
    // Fall through to playwright-core resolution below.
  }
  const require = createRequire(import.meta.url)
  let testPath
  try {
    testPath = require.resolve("@playwright/test")
  } catch {
    throw new Error("Cannot resolve @playwright/test. Run pnpm install first (Node >= 22).")
  }
  // playwright-core sits beside @playwright/test in the pnpm store, not at the repo root.
  const corePath = require.resolve("playwright-core", {
    paths: [path.dirname(testPath), path.join(REPO_ROOT, "node_modules")],
  })
  const core = require(corePath)
  if (!core.chromium) throw new Error("playwright-core has no chromium export")
  return core.chromium
}

async function decodeImage(page, filePath) {
  const buf = fs.readFileSync(filePath)
  const mime = buf[0] === 0x89 && buf[1] === 0x50 ? "image/png" : "image/jpeg"
  const dataUrl = `data:${mime};base64,${buf.toString("base64")}`
  const decoded = await page.evaluate(async (url) => {
    const img = new Image()
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = () => reject(new Error("Image failed to load in browser"))
      img.src = url
    })
    const canvas = document.createElement("canvas")
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    ctx.drawImage(img, 0, 0)
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    const bytes = new Uint8Array(pixels.buffer, pixels.byteOffset, pixels.byteLength)
    let binary = ""
    const chunk = 0x8000
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk))
    }
    return { width: canvas.width, height: canvas.height, b64: btoa(binary) }
  }, dataUrl)
  return {
    width: decoded.width,
    height: decoded.height,
    data: new Uint8ClampedArray(Buffer.from(decoded.b64, "base64")),
  }
}

function isDark(data, off) {
  return data[off] < 90 && data[off + 1] < 90 && data[off + 2] < 90
}

function isBright(data, off) {
  return data[off] > 180 && data[off + 1] > 180 && data[off + 2] > 180
}

// The white arrow splits the black button into two runs; gaps <= 8px are bridged so it reads as one run.
function longestMergedRun(img, y) {
  const raw = []
  let start = -1
  for (let x = 0; x < img.width; x++) {
    if (isDark(img.data, (y * img.width + x) * 4)) {
      if (start < 0) start = x
    } else if (start >= 0) {
      raw.push([start, x - 1])
      start = -1
    }
  }
  if (start >= 0) raw.push([start, img.width - 1])
  if (raw.length === 0) return null

  let best = null
  let groupStart = raw[0][0]
  let groupEnd = raw[0][1]
  const consider = () => {
    const w = groupEnd - groupStart + 1
    if (!best || w > best.w) best = { x: groupStart, w }
  }
  for (let i = 1; i < raw.length; i++) {
    const [runStart, runEnd] = raw[i]
    if (runStart - groupEnd - 1 <= 8) {
      groupEnd = runEnd
    } else {
      consider()
      groupStart = runStart
      groupEnd = runEnd
    }
  }
  consider()
  return best
}

function detectButton(img) {
  const yMin = Math.max(0, 60)
  const yMax = Math.min(img.height - 1, 180)
  const perRow = new Map()
  const bandRows = []
  for (let y = yMin; y <= yMax; y++) {
    const run = longestMergedRun(img, y)
    if (!run) continue
    perRow.set(y, run)
    if (run.w >= 50) bandRows.push(y)
  }
  if (bandRows.length === 0) {
    throw new Error("search button not found: no row in y 60..180 has a merged dark run >= 50px")
  }
  // Median band row, not the geometric centre: shaft rows through the arrow fall below 50px and are excluded.
  const centerRun = perRow.get(bandRows[Math.floor(bandRows.length / 2)])
  const bx = centerRun.x
  const bw = centerRun.w
  const rows = new Set(bandRows)
  // Recover rounded top/bottom rows whose span is < 50px but still mostly dark inside the button x-range.
  for (let y = yMin; y <= yMax; y++) {
    let dark = 0
    for (let x = bx; x < bx + bw && x < img.width; x++) {
      if (isDark(img.data, (y * img.width + x) * 4)) dark++
    }
    if (dark >= 20) rows.add(y)
  }
  const top = Math.min(...rows)
  const bottom = Math.max(...rows)
  return { x: bx, y: top, w: bw, h: bottom - top + 1 }
}

function detectArrow(img, button) {
  const x0 = Math.max(0, button.x + 1)
  const x1 = Math.min(img.width - 1, button.x + button.w - 2)
  const y0 = Math.max(0, button.y + 1)
  const y1 = Math.min(img.height - 1, button.y + button.h - 2)
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  let sumX = 0
  let sumY = 0
  let count = 0
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (!isBright(img.data, (y * img.width + x) * 4)) continue
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
      sumX += x
      sumY += y
      count++
    }
  }
  if (count === 0) {
    return {
      minX: null,
      maxX: null,
      minY: null,
      maxY: null,
      w: 0,
      h: 0,
      cx: null,
      cy: null,
      count: 0,
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    w: maxX - minX + 1,
    h: maxY - minY + 1,
    cx: sumX / count,
    cy: sumY / count,
    count,
  }
}

function buttonCenter(button) {
  return { x: button.x + button.w / 2, y: button.y + button.h / 2 }
}

function makeCheck(name, source, figma, tolerance) {
  const delta = source == null || figma == null ? null : Math.abs(source - figma)
  return {
    name,
    source,
    figma,
    delta,
    tolerance,
    pass: delta !== null && delta <= tolerance + 1e-9,
  }
}

function compareLandmarks(srcButton, figButton, srcArrow, figArrow) {
  const srcCenter = buttonCenter(srcButton)
  const figCenter = buttonCenter(figButton)
  const rel = (arrow, center) =>
    arrow.cx == null ? { x: null, y: null } : { x: arrow.cx - center.x, y: arrow.cy - center.y }
  const srcRel = rel(srcArrow, srcCenter)
  const figRel = rel(figArrow, figCenter)
  return [
    makeCheck("button.x", srcButton.x, figButton.x, BUTTON_TOL_PX),
    makeCheck("button.y", srcButton.y, figButton.y, BUTTON_TOL_PX),
    makeCheck("button.w", srcButton.w, figButton.w, BUTTON_TOL_PX),
    makeCheck("button.h", srcButton.h, figButton.h, BUTTON_TOL_PX),
    makeCheck("arrow.bboxLeft", srcArrow.minX, figArrow.minX, ARROW_BBOX_TOL_PX),
    makeCheck("arrow.bboxTop", srcArrow.minY, figArrow.minY, ARROW_BBOX_TOL_PX),
    makeCheck("arrow.bboxW", srcArrow.w, figArrow.w, ARROW_BBOX_TOL_PX),
    makeCheck("arrow.bboxH", srcArrow.h, figArrow.h, ARROW_BBOX_TOL_PX),
    makeCheck("arrow.centroidAbsDx", srcArrow.cx, figArrow.cx, ARROW_CENTROID_TOL_PX),
    makeCheck("arrow.centroidAbsDy", srcArrow.cy, figArrow.cy, ARROW_CENTROID_TOL_PX),
    makeCheck("arrow.centroidRelDx", srcRel.x, figRel.x, ARROW_CENTROID_TOL_PX),
    makeCheck("arrow.centroidRelDy", srcRel.y, figRel.y, ARROW_CENTROID_TOL_PX),
  ]
}

function pixelDiff(src, fig, region, budget) {
  const x0 = Math.max(0, region.x)
  const y0 = Math.max(0, region.y)
  const x1 = Math.min(region.x + region.w, src.width, fig.width)
  const y1 = Math.min(region.y + region.h, src.height, fig.height)
  const total = Math.max(0, (x1 - x0) * (y1 - y0))
  let diff = 0
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const sOff = (y * src.width + x) * 4
      const fOff = (y * fig.width + x) * 4
      const maxDelta = Math.max(
        Math.abs(src.data[sOff] - fig.data[fOff]),
        Math.abs(src.data[sOff + 1] - fig.data[fOff + 1]),
        Math.abs(src.data[sOff + 2] - fig.data[fOff + 2]),
      )
      if (maxDelta > PIXEL_DIFF_THRESHOLD) diff++
    }
  }
  const pct = total === 0 ? 100 : (diff / total) * 100
  return {
    x: region.x,
    y: region.y,
    w: region.w,
    h: region.h,
    diffPixels: diff,
    totalPixels: total,
    pct,
    budget,
    pass: pct <= budget,
  }
}

function summarize(img, button, arrow) {
  return {
    image: { width: img.width, height: img.height },
    button,
    arrow: {
      bbox: { x: arrow.minX, y: arrow.minY, w: arrow.w, h: arrow.h },
      xRange: [arrow.minX, arrow.maxX],
      yRange: [arrow.minY, arrow.maxY],
      centroid: { x: arrow.cx, y: arrow.cy },
      count: arrow.count,
    },
  }
}

function analyzeViewport(name, srcImg, figImg) {
  const srcButton = detectButton(srcImg)
  const srcArrow = detectArrow(srcImg, srcButton)
  const figButton = detectButton(figImg)
  const figArrow = detectArrow(figImg, figButton)
  const checks = [
    makeCheck("image.width", srcImg.width, figImg.width, 0),
    makeCheck("image.height", srcImg.height, figImg.height, 0),
    ...compareLandmarks(srcButton, figButton, srcArrow, figArrow),
  ]
  const pixelDiffs = {}
  for (const regionName of ["header", "card", "button"]) {
    pixelDiffs[regionName] = pixelDiff(
      srcImg,
      figImg,
      REGIONS[name][regionName],
      PIXEL_DIFF_BUDGETS_PCT[name][regionName],
    )
  }
  const pass = checks.every((c) => c.pass) && Object.values(pixelDiffs).every((p) => p.pass)
  return {
    source: summarize(srcImg, srcButton, srcArrow),
    figma: summarize(figImg, figButton, figArrow),
    checks,
    pixelDiff: pixelDiffs,
    pass,
  }
}

function shiftArrowUp(img, button, dy = 3) {
  const data = new Uint8ClampedArray(img.data)
  const x0 = button.x + 1
  const x1 = button.x + button.w - 2
  const y0 = button.y + 1
  const y1 = button.y + button.h - 2
  const bright = []
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const off = (y * img.width + x) * 4
      if (isBright(img.data, off)) {
        bright.push({ x, y, r: img.data[off], g: img.data[off + 1], b: img.data[off + 2] })
      }
    }
  }
  // Inset corner pixel: just inside the rounded corner, so it is solid button fill.
  const bgOff = ((button.y + 1) * img.width + (button.x + 1)) * 4
  const bg = [img.data[bgOff], img.data[bgOff + 1], img.data[bgOff + 2]]
  for (const p of bright) {
    const off = (p.y * img.width + p.x) * 4
    data[off] = bg[0]
    data[off + 1] = bg[1]
    data[off + 2] = bg[2]
    data[off + 3] = 255
  }
  for (const p of bright) {
    const ny = p.y - dy
    if (ny < y0 || ny > y1 || p.x < x0 || p.x > x1) continue
    const off = (ny * img.width + p.x) * 4
    data[off] = p.r
    data[off + 1] = p.g
    data[off + 2] = p.b
    data[off + 3] = 255
  }
  return { width: img.width, height: img.height, data }
}

function runSelfTest(figmaByViewport) {
  let allCaught = true
  for (const name of ["desktop", "mobile"]) {
    const figImg = figmaByViewport[name]
    const button = detectButton(figImg)
    const arrow = detectArrow(figImg, button)
    const mutated = shiftArrowUp(figImg, button, 3)
    const mutatedArrow = detectArrow(mutated, button)
    const checks = compareLandmarks(button, button, arrow, mutatedArrow).filter((c) =>
      c.name.startsWith("arrow."),
    )
    const failed = checks.filter((c) => !c.pass)
    const caught = failed.length > 0
    allCaught = allCaught && caught
    console.log(`--- self-test: ${name} ---`)
    console.log(
      `Figma arrow centroid=(${fmt(arrow.cx)}, ${fmt(arrow.cy)}) count=${arrow.count} -> ` +
        `mutated centroid=(${fmt(mutatedArrow.cx)}, ${fmt(mutatedArrow.cy)}) count=${mutatedArrow.count}`,
    )
    console.log(
      `Mutated by +3px up; landmark comparison vs unmodified Figma: ${caught ? "FAILS as required (caught)" : "PASSES (NOT caught)"}`,
    )
    for (const c of failed) {
      console.log(
        `  FAIL ${c.name}: original=${fmt(c.source)} mutated=${fmt(c.figma)} delta=${fmt(c.delta)} tol=${c.tolerance}`,
      )
    }
  }
  console.log(
    allCaught
      ? "SELF-TEST PASS: detector catches the injected 3px arrow shift in both viewports."
      : "SELF-TEST FAIL: detector did not catch the injected arrow shift.",
  )
  return allCaught
}

function fmt(value) {
  if (value == null) return "n/a"
  return `${Math.round(value * 100) / 100}`
}

function printViewportReport(name, analysis) {
  const s = analysis.source
  const f = analysis.figma
  console.log(`\n=== ${name} (${s.image.width}x${s.image.height}) ===`)
  console.log(
    `Source button: x=${s.button.x} y=${s.button.y} w=${s.button.w} h=${s.button.h} | ` +
      `Figma button: x=${f.button.x} y=${f.button.y} w=${f.button.w} h=${f.button.h}`,
  )
  console.log(
    `Source arrow: bbox x=${s.arrow.bbox.x} y=${s.arrow.bbox.y} w=${s.arrow.bbox.w} h=${s.arrow.bbox.h} ` +
      `centroid=(${fmt(s.arrow.centroid.x)}, ${fmt(s.arrow.centroid.y)}) bright=${s.arrow.count}`,
  )
  console.log(
    `Figma  arrow: bbox x=${f.arrow.bbox.x} y=${f.arrow.bbox.y} w=${f.arrow.bbox.w} h=${f.arrow.bbox.h} ` +
      `centroid=(${fmt(f.arrow.centroid.x)}, ${fmt(f.arrow.centroid.y)}) bright=${f.arrow.count}`,
  )
  console.log("Landmark checks (Source vs Figma):")
  console.log(
    `  ${"check".padEnd(24)} ${"source".padStart(10)} ${"figma".padStart(10)} ${"delta".padStart(10)} ${"tol".padStart(8)}  result`,
  )
  for (const c of analysis.checks) {
    console.log(
      `  ${c.name.padEnd(24)} ${fmt(c.source).padStart(10)} ${fmt(c.figma).padStart(10)} ${fmt(c.delta).padStart(10)} ${fmt(c.tolerance).padStart(8)}  ${c.pass ? "PASS" : "FAIL"}`,
    )
  }
  console.log(`Pixel diff (% pixels with max channel abs diff > ${PIXEL_DIFF_THRESHOLD}):`)
  for (const [regionName, diff] of Object.entries(analysis.pixelDiff)) {
    console.log(
      `  ${regionName.padEnd(8)} ${fmt(diff.pct)}% (budget ${diff.budget}%) ${diff.pass ? "PASS" : "FAIL"}`,
    )
  }
  console.log("Map region: excluded by design (below header, outside card) — not scored.")
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  const inputs = {
    sourceDesktop: resolveInput(opts.sourceDesktop, "design/desktop-design.jpg"),
    sourceMobile: resolveInput(opts.sourceMobile, "design/mobile-design.jpg"),
    figmaDesktop: resolveInput(opts.figmaDesktop, "design/Figma/IP Address Tracker - Desktop.png"),
    figmaMobile: resolveInput(opts.figmaMobile, "design/Figma/IP Address Tracker - Mobile.png"),
  }
  const needed = opts.selfTest
    ? [inputs.figmaDesktop, inputs.figmaMobile]
    : [inputs.sourceDesktop, inputs.sourceMobile, inputs.figmaDesktop, inputs.figmaMobile]
  for (const file of needed) {
    if (!fs.existsSync(file)) throw new Error(`Input not found: ${file}`)
  }

  const chromium = await loadChromium()
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    const figmaDesktop = await decodeImage(page, inputs.figmaDesktop)
    const figmaMobile = await decodeImage(page, inputs.figmaMobile)

    if (opts.selfTest) {
      if (opts.jsonOut)
        console.log("Note: --json-out is ignored in --self-test mode (self-test writes no files).")
      const ok = runSelfTest({ desktop: figmaDesktop, mobile: figmaMobile })
      process.exitCode = ok ? 0 : 1
      return
    }

    const sourceDesktop = await decodeImage(page, inputs.sourceDesktop)
    const sourceMobile = await decodeImage(page, inputs.sourceMobile)
    const viewports = {
      desktop: analyzeViewport("desktop", sourceDesktop, figmaDesktop),
      mobile: analyzeViewport("mobile", sourceMobile, figmaMobile),
    }
    for (const [name, analysis] of Object.entries(viewports)) printViewportReport(name, analysis)
    const pass = Object.values(viewports).every((v) => v.pass)
    console.log(`\nRESULT: ${pass ? "PASS" : "FAIL"}`)

    if (opts.jsonOut) {
      const report = {
        pass,
        budgets: { pixelDiffPct: PIXEL_DIFF_BUDGETS_PCT, pixelDiffThreshold: PIXEL_DIFF_THRESHOLD },
        tolerances: {
          buttonPx: BUTTON_TOL_PX,
          arrowBboxPx: ARROW_BBOX_TOL_PX,
          arrowCentroidPx: ARROW_CENTROID_TOL_PX,
        },
        inputs,
        excludedRegions: ["map"],
        viewports,
      }
      const outPath = path.resolve(opts.jsonOut)
      fs.mkdirSync(path.dirname(outPath), { recursive: true })
      fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, "utf8")
      console.log(`JSON report written to ${outPath}`)
    }
    process.exitCode = pass ? 0 : 1
  } finally {
    await browser.close().catch(() => {})
  }
}

try {
  await main()
} catch (error) {
  console.error(`design-parity: ${error.message}`)
  process.exitCode = 2
}
