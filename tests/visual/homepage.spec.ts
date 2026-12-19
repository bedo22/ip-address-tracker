import { test, expect } from "@playwright/test"

// Visual baselines are the Figma exports cropped to the header and the info
// card, committed at homepage.spec.ts-snapshots/
// homepage-{header,card}-<project>-<platform>.png (see the provenance README
// in that folder). The map area is deliberately excluded: it is a photo
// region in the design and an empty placeholder in the app, so including it
// would only add noise to the diff.
test("homepage matches Figma", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "mobile"
  // The initial load is mocked locally so the visual test never spends API
  // credits and the screenshot doesn't depend on network timing.
  await page.route("**geo.ipify.org**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ip: "192.212.174.101",
        location: {
          city: "Brooklyn",
          region: "NY",
          postalCode: "10001",
          timezone: "-05:00",
          lat: 40.6782,
          lng: -73.9442,
        },
        isp: "SpaceX Starlink",
      }),
    }),
  )
  await page.route("**tile.openstreetmap.org**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "image/png",
      body: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=",
        "base64",
      ),
    }),
  )
  await page.goto("/")
  await expect(page.locator("#search")).toBeEnabled()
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
  // mobile header (112,500px).
  await expect(page.locator("header")).toHaveScreenshot("homepage-header.png", {
    maxDiffPixelRatio: isMobile ? 0.05 : 0.0125,
    threshold: 0.2,
  })
  // The arrow is a tiny glyph: a 2–3px shift is only a few dozen pixels and
  // disappears inside the whole-header budget above. Guard it directly with
  // a geometry assertion (icon box centered in the button, button is 58x58)
  // and an inset button-interior screenshot (rounded edges excluded — their
  // subpixel rendering alone measured ~220 differing pixels). Interior diff
  // vs the Figma baseline measured 32px (1.5% of 46x46); budget 2.5%.
  const buttonBox = await page.locator("form button").boundingBox()
  const iconBox = await page.locator("form button img").boundingBox()
  expect(buttonBox).not.toBeNull()
  expect(iconBox).not.toBeNull()
  if (buttonBox && iconBox) {
    expect(buttonBox.width).toBe(58)
    expect(buttonBox.height).toBe(58)
    expect(
      Math.abs(iconBox.x + iconBox.width / 2 - (buttonBox.x + buttonBox.width / 2)),
    ).toBeLessThanOrEqual(1)
    expect(
      Math.abs(iconBox.y + iconBox.height / 2 - (buttonBox.y + buttonBox.height / 2)),
    ).toBeLessThanOrEqual(1)
    await expect(page).toHaveScreenshot("homepage-search-button.png", {
      clip: { x: buttonBox.x + 6, y: buttonBox.y + 6, width: 46, height: 46 },
      maxDiffPixelRatio: 0.025,
      threshold: 0.2,
    })
  }
  // The card carries the most text, so its glyph diff is denser than the
  // header's: desktop measured 4,995px (2.8% of 177,600px) on win32 Chromium,
  // hence a 3.5% budget there; mobile keeps the header's 5% budget.
  await expect(page.locator('[data-slot="card"]')).toHaveScreenshot("homepage-card.png", {
    maxDiffPixelRatio: isMobile ? 0.05 : 0.035,
    threshold: 0.2,
  })
})
