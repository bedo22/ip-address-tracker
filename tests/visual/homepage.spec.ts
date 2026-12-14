import { test, expect } from "@playwright/test"

// Visual baselines are the Figma exports cropped to the header, committed at
// homepage.spec.ts-snapshots/homepage-header-<project>-<platform>.png
// (see Docs/image-to-ui-workflow.md, Phase 5, for why the comparison is
// scoped to the header and how the thresholds were chosen).
test("homepage matches Figma", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "mobile"
  await page.setViewportSize(isMobile ? { width: 375, height: 828 } : { width: 1440, height: 800 })
  await page.goto("/")
  await page.waitForLoadState("networkidle")
  // Render the same content state as the Figma frames (design sample values).
  // On mobile the Figma search field shows the filled IP, not the placeholder.
  await page.evaluate((mobile) => {
    const values = ["192.212.174.101", "Brooklyn, NY 10001", "UTC -05:00", "SpaceX Starlink"]
    document.querySelectorAll("dd").forEach((el, i) => {
      if (values[i]) el.textContent = values[i]
    })
    if (mobile) {
      const input = document.querySelector<HTMLInputElement>("#search")
      if (input) input.value = "192.212.174.101"
    }
  }, isMobile)
  await page.waitForTimeout(300)
  // Budgets are measured, not aspirational: the same glyph-rendering diff
  // (Rubik 500 in code vs Regular in Figma) measures 4,744px (1.18%) of the
  // desktop header (403,200px) since the label token darkened to #767676 —
  // darker glyph edges cross the threshold more often — and 3.7% of the
  // mobile header (112,500px). See Docs/image-to-ui-workflow.md, section 5.5.
  await expect(page.locator("header")).toHaveScreenshot("homepage-header.png", {
    maxDiffPixelRatio: isMobile ? 0.05 : 0.0125,
    threshold: 0.2,
  })
})
