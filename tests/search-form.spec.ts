import { expect, test, type Page } from "@playwright/test"

/**
 * Answer the automatic initial load locally so the form unlocks immediately;
 * validation tests never submit a valid search, so no search is ever sent.
 */
async function mockInitialLoad(page: Page) {
  await page.route("**geo.ipify.org**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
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
}

test.describe("search form validation", () => {
  test("empty submit shows an error and sends no request", async ({ page }) => {
    let apiRequests = 0
    await page.route("**geo.ipify.org**", (route) => {
      const url = new URL(route.request().url())
      // The automatic initial load is not a search submission.
      if (url.searchParams.has("ipAddress") || url.searchParams.has("domain")) apiRequests++
      return route.abort()
    })
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toContainText("Please enter an IP address or domain.")
    await expect(page.locator("#search")).toHaveAttribute("aria-invalid", "true")
    await expect(page.locator("#search")).toHaveAttribute("aria-describedby", "search-error")
    expect(apiRequests).toBe(0)
  })

  test("invalid IPv4 shows a specific message", async ({ page }) => {
    await mockInitialLoad(page)
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    await page.locator("#search").fill("999.1.1.1")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toContainText("valid IPv4")
  })

  test("spaces and single-colon input are rejected with accurate messages", async ({ page }) => {
    await mockInitialLoad(page)
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    const input = page.locator("#search")
    await input.fill("not a domain")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toContainText("Spaces aren't allowed")
    await input.fill("abc:xyz")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toContainText("valid IP address or domain")
    await input.fill("example.com:8080")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toContainText("valid IP address or domain")
  })

  test("fixing the input clears the error live", async ({ page }) => {
    await mockInitialLoad(page)
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    const input = page.locator("#search")
    await input.fill("999.1.1.1")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toBeVisible()
    await input.fill("192.212.174.101")
    await expect(page.getByRole("alert")).toBeHidden()
    await expect(input).toHaveAttribute("aria-invalid", "false")
  })

  test("blur after typing shows the error without submitting", async ({ page }) => {
    await mockInitialLoad(page)
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    await page.locator("#search").fill("999.1.1.1")
    await page.keyboard.press("Tab")
    await expect(page.getByRole("alert")).toContainText("valid IPv4")
  })

  test("malformed domains are rejected before any request", async ({ page }) => {
    let apiRequests = 0
    await page.route("**geo.ipify.org**", (route) => {
      const url = new URL(route.request().url())
      if (url.searchParams.has("ipAddress") || url.searchParams.has("domain")) apiRequests++
      return route.abort()
    })
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    const input = page.locator("#search")
    for (const value of ["a..b", "-bad.com", "ex_ample.com"]) {
      await input.fill(value)
      await page.getByRole("button", { name: "Search" }).click()
      await expect(page.getByRole("alert")).toContainText("valid domain")
    }
    expect(apiRequests).toBe(0)
  })
})
