import { test, expect } from "@playwright/test"

// Visual baseline is the Figma export cropped to the header (1440x280),
// committed at homepage.spec.ts-snapshots/homepage-header-desktop-<platform>.png.
// The full frame is not compared: the code map is still a placeholder while
// the Figma frame embeds the design map photo (known divergence, see
// Docs/style-guide.md). The header region covers the search bar under test.
test("homepage matches Figma", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 })
  await page.goto("/")
  await page.waitForLoadState("networkidle")
  // Render the same content state as the Figma frame (design sample values).
  await page.evaluate(() => {
    const values = ["192.212.174.101", "Brooklyn, NY 10001", "UTC -05:00", "SpaceX Starlink"]
    document.querySelectorAll("dd").forEach((el, i) => {
      if (values[i]) el.textContent = values[i]
    })
  })
  await page.waitForTimeout(300)
  await expect(page.locator("header")).toHaveScreenshot("homepage-header.png", {
    maxDiffPixelRatio: 0.01,
    threshold: 0.2,
  })
})
