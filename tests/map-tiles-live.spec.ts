import { expect, test, type Route } from "@playwright/test"

// Live-tile smoke check: the API stays mocked (zero credits) but tiles come
// from the real OpenStreetMap servers, to catch integration problems the
// local blank tiles cannot (bad URL scheme, 404s, images not loading).
// Skipped unless explicitly enabled: RUN_LIVE_TILES=1 pnpm exec playwright test tests/map-tiles-live.spec.ts
test.skip(!process.env.RUN_LIVE_TILES, "set RUN_LIVE_TILES=1 to run the live tile check")

const visitorFixture = {
  ip: "192.0.2.15",
  location: {
    city: "Brooklyn",
    region: "New York",
    postalCode: "10001",
    timezone: "-04:00",
    lat: 40.6782,
    lng: -73.9442,
  },
  isp: "Example ISP",
}

test("real OpenStreetMap tiles load and the pin is visible", async ({ page }) => {
  await page.route("**geo.ipify.org**", (route: Route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(visitorFixture),
    }),
  )
  await page.goto("/")
  await expect(page.getByText("192.0.2.15")).toBeVisible()
  await page.waitForTimeout(1500)

  const tileLoaded = await page.evaluate(() => {
    const img = document.querySelector<HTMLImageElement>(".leaflet-tile")
    return !!img && img.complete && img.naturalWidth > 0
  })
  expect(tileLoaded).toBe(true)
  await expect(page.locator(".leaflet-marker-icon img")).toBeVisible()
})
