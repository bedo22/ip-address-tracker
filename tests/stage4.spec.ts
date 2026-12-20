import { expect, test, type Page, type Route } from "@playwright/test"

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

const searchFixture = {
  ip: "8.8.8.8",
  location: {
    city: "Mountain View",
    region: "California",
    postalCode: "94043",
    timezone: "-07:00",
    lat: 37.386,
    lng: -122.0838,
  },
  isp: "Search ISP",
}

const longFixture = {
  ip: "1111:2222:3333:4444:5555:6666:7777:8888",
  location: {
    city: "Wilkes-Barre",
    region: "Pennsylvania",
    postalCode: "18702",
    timezone: "-04:00",
    lat: 41.2459,
    lng: -75.8827,
  },
  isp: "A very long internet service provider name that keeps going",
}

type Scenario = "success" | "network" | "rate" | "slow"

const ONE_BY_ONE_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=",
  "base64",
)

/**
 * Installs the local API + tile mocks. Requests without `ipAddress`/`domain`
 * are the automatic initial load; requests with one of them are searches.
 * `slow` delays the response so tests can observe the loading lock.
 */
async function mockStage4(
  page: Page,
  scenarioByKind: Record<"initial" | "search", Scenario>,
  captured: { searchUrls: string[] },
) {
  await page.route("**tile.openstreetmap.org**", (route: Route) =>
    route.fulfill({ status: 200, contentType: "image/png", body: ONE_BY_ONE_PNG }),
  )
  await page.route("**geo.ipify.org**", async (route: Route) => {
    const url = new URL(route.request().url())
    const isSearch = url.searchParams.has("ipAddress") || url.searchParams.has("domain")
    if (isSearch) captured.searchUrls.push(route.request().url())
    const scenario = isSearch ? scenarioByKind.search : scenarioByKind.initial
    if (scenario === "slow") await new Promise((resolve) => setTimeout(resolve, 1000))
    if (scenario === "network") return route.abort()
    if (scenario === "rate") {
      return route.fulfill({
        status: 429,
        contentType: "application/json",
        body: JSON.stringify({ code: 429, messages: "Too many requests" }),
      })
    }
    const fixture = isSearch ? searchFixture : visitorFixture
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(fixture),
    })
  })
}

test.describe("stage 4 dynamic integration", () => {
  test("initial load fills the card and enables the form", async ({ page }) => {
    const captured = { searchUrls: [] as string[] }
    await mockStage4(page, { initial: "success", search: "success" }, captured)
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    await expect(page.getByText("192.0.2.15")).toBeVisible()
    await expect(page.getByText("Brooklyn, New York 10001")).toBeVisible()
    await expect(page.getByText("UTC -04:00")).toBeVisible()
    await expect(page.getByText("Example ISP")).toBeVisible()
    await expect(page.locator(".leaflet-marker-icon img")).toBeVisible()
  })

  test("initial network failure shows the contextual message and retry is possible", async ({
    page,
  }) => {
    const captured = { searchUrls: [] as string[] }
    await mockStage4(page, { initial: "network", search: "success" }, captured)
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    await expect(page.getByRole("alert")).toContainText("No internet connection")
    await expect(page.getByRole("alert")).toContainText("Couldn't load your location.")
    await expect(page.locator("dd").first()).toContainText("—")
    // Recovery: a valid search now succeeds and clears the failure message.
    await page.locator("#search").fill("8.8.8.8")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByText("8.8.8.8")).toBeVisible()
    await expect(page.getByRole("alert")).toBeHidden()
  })

  test("form locks during a slow search and keeps the last result", async ({ page }) => {
    const captured = { searchUrls: [] as string[] }
    await mockStage4(page, { initial: "success", search: "slow" }, captured)
    await page.goto("/")
    await expect(page.getByText("192.0.2.15")).toBeVisible()
    await page.locator("#search").fill("8.8.8.8")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.locator("#search")).toBeDisabled()
    await expect(page.getByRole("button", { name: "Search" })).toBeDisabled()
    await expect(page.getByText("192.0.2.15")).toBeVisible()
    await expect(page.getByText("8.8.8.8")).toBeVisible({ timeout: 5000 })
    await expect(page.locator("#search")).toBeEnabled()
  })

  test("search sends the canonical target and updates the card", async ({ page }) => {
    const captured = { searchUrls: [] as string[] }
    await mockStage4(page, { initial: "success", search: "success" }, captured)
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    await page.locator("#search").fill("1.2.3")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByText("8.8.8.8")).toBeVisible()
    expect(captured.searchUrls).toHaveLength(1)
    expect(new URL(captured.searchUrls[0]).searchParams.get("ipAddress")).toBe("1.2.0.3")
    await expect(page.locator("#search")).toHaveValue("1.2.3")
  })

  test("search accepts a bracketed IPv6 literal and sends it without brackets", async ({
    page,
  }) => {
    const captured = { searchUrls: [] as string[] }
    await mockStage4(page, { initial: "success", search: "success" }, captured)
    await page.goto("/")
    await expect(page.getByText("192.0.2.15")).toBeVisible()
    await page.locator("#search").fill("[::1]")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByText("8.8.8.8")).toBeVisible()
    expect(captured.searchUrls).toHaveLength(1)
    expect(new URL(captured.searchUrls[0]).searchParams.get("ipAddress")).toBe("::1")
    await expect(page.getByRole("alert")).toBeHidden()
  })

  test("non-numeric coordinates from the API do not break the map", async ({ page }) => {
    const captured = { searchUrls: [] as string[] }
    await mockStage4(page, { initial: "success", search: "success" }, captured)
    await page.unroute("**geo.ipify.org**")
    await page.route("**geo.ipify.org**", (route: Route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ...visitorFixture,
          location: { ...visitorFixture.location, lat: null, lng: "east" },
        }),
      }),
    )
    await page.goto("/")
    await expect(page.getByText("192.0.2.15")).toBeVisible()
    await expect(page.locator(".leaflet-marker-icon")).toHaveCount(0)
    await expect(page.getByRole("alert")).toBeHidden()
  })

  test("network and 429 failures keep the last result with contextual messages", async ({
    page,
  }) => {
    let searchCalls = 0
    await page.route("**tile.openstreetmap.org**", (route: Route) =>
      route.fulfill({ status: 200, contentType: "image/png", body: ONE_BY_ONE_PNG }),
    )
    await page.route("**geo.ipify.org**", async (route: Route) => {
      const url = new URL(route.request().url())
      const isSearch = url.searchParams.has("ipAddress") || url.searchParams.has("domain")
      if (!isSearch) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(visitorFixture),
        })
      }
      searchCalls++
      if (searchCalls === 1) return route.abort()
      return route.fulfill({
        status: 429,
        contentType: "application/json",
        body: JSON.stringify({ code: 429, messages: "Too many requests" }),
      })
    })
    await page.goto("/")
    await expect(page.getByText("192.0.2.15")).toBeVisible()

    await page.locator("#search").fill("8.8.8.8")
    await page.getByRole("button", { name: "Search" }).click()
    const alert = page.getByRole("alert")
    await expect(alert).toContainText("No internet connection")
    await expect(alert).toContainText('results for "8.8.8.8"')
    await expect(alert).toContainText("Still showing the last successful result.")
    await expect(page.getByText("192.0.2.15")).toBeVisible()

    await page.getByRole("button", { name: "Search" }).click()
    await expect(alert).toContainText("Too many requests")
    await expect(alert).toContainText('results for "8.8.8.8"')
    await expect(page.getByText("192.0.2.15")).toBeVisible()
  })

  test("single error slot: validation replaces lookup and never resurrects it", async ({
    page,
  }) => {
    let searchCalls = 0
    await page.route("**tile.openstreetmap.org**", (route: Route) =>
      route.fulfill({ status: 200, contentType: "image/png", body: ONE_BY_ONE_PNG }),
    )
    await page.route("**geo.ipify.org**", async (route: Route) => {
      const url = new URL(route.request().url())
      const isSearch = url.searchParams.has("ipAddress") || url.searchParams.has("domain")
      if (!isSearch) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(visitorFixture),
        })
      }
      searchCalls++
      if (searchCalls === 1) return route.abort()
      await new Promise((resolve) => setTimeout(resolve, 1000))
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(searchFixture),
      })
    })
    await page.goto("/")
    await expect(page.getByText("192.0.2.15")).toBeVisible()

    const input = page.locator("#search")
    const alert = page.getByRole("alert")

    await input.fill("8.8.8.8")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(alert).toContainText("No internet connection")

    await input.fill("999.1.1.1")
    await input.blur()
    await expect(alert).toContainText("valid IPv4")

    await input.fill("8.8.8.8")
    await expect(alert).toBeHidden()

    await page.getByRole("button", { name: "Search" }).click()
    await expect(input).toBeDisabled()
    await expect(alert).toBeHidden()
    await expect(page.getByText("8.8.8.8")).toBeVisible({ timeout: 5000 })
    await expect(alert).toBeHidden()
  })

  test("long values wrap inside the card without horizontal overflow", async ({ page }) => {
    const captured = { searchUrls: [] as string[] }
    await mockStage4(page, { initial: "success", search: "success" }, captured)
    // Override the search fixture with the long-values one.
    await page.unroute("**geo.ipify.org**")
    await page.route("**geo.ipify.org**", async (route: Route) => {
      const url = new URL(route.request().url())
      const isSearch = url.searchParams.has("ipAddress") || url.searchParams.has("domain")
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(isSearch ? longFixture : visitorFixture),
      })
    })
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    await page.locator("#search").fill("8.8.8.8")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByText(longFixture.ip)).toBeVisible()

    const overflow = await page.evaluate(() => {
      const dds = Array.from(document.querySelectorAll("dd"))
      const card = document.querySelector("main")
      if (!card) return -1
      const cardRect = card.getBoundingClientRect()
      let maxRight = 0
      for (const dd of dds) {
        const rect = dd.getBoundingClientRect()
        maxRight = Math.max(maxRight, rect.right)
        if (dd.scrollWidth > dd.clientWidth + 1) return 9999
      }
      return maxRight - cardRect.right
    })
    expect(overflow).toBeLessThanOrEqual(1)
  })
})

/**
 * Geometry check (fake API only, zero credits): with the longest realistic
 * values, does the card end up in normal flow above the map — so the pin at
 * the map centre can never be covered — at every supported mobile size?
 * The card normally floats over the map; it drops into flow as its own
 * section only when its measured height would cover the pin (see App.tsx).
 */
test.describe("pin not covered by the card (fake API)", () => {
  const viewports = [
    { width: 320, height: 568 },
    { width: 360, height: 640 },
    { width: 375, height: 667 },
    { width: 375, height: 828 },
    { width: 414, height: 932 },
  ]

  for (const viewport of viewports) {
    test(`pin visible at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      const captured = { searchUrls: [] as string[] }
      await mockStage4(page, { initial: "success", search: "success" }, captured)
      await page.unroute("**geo.ipify.org**")
      await page.route("**geo.ipify.org**", async (route: Route) => {
        const url = new URL(route.request().url())
        const isSearch = url.searchParams.has("ipAddress") || url.searchParams.has("domain")
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(isSearch ? longFixture : visitorFixture),
        })
      })
      await page.goto("/")
      await expect(page.locator("#search")).toBeEnabled()
      await page.locator("#search").fill("8.8.8.8")
      await page.getByRole("button", { name: "Search" }).click()
      await expect(page.getByText(longFixture.ip)).toBeVisible()
      await expect
        .poll(
          async () =>
            page.evaluate(() => {
              const pin = document.querySelector(".leaflet-marker-icon")
              if (!pin) return ""
              return pin.getAttribute("style") ?? ""
            }),
          { timeout: 5000 },
        )
        .not.toBe("")

      const inFlow = await page.evaluate(() => {
        const card = document.querySelector("main > div:first-of-type")
        return card ? getComputedStyle(card).position === "relative" : false
      })
      expect(inFlow).toBe(true)

      const covered = await page.evaluate(() => {
        const pin = document.querySelector(".leaflet-marker-icon")
        const card = document.querySelector("main > div:first-of-type")
        if (!pin || !card) return true
        const pinRect = pin.getBoundingClientRect()
        const cardRect = card.getBoundingClientRect()
        return pinRect.bottom < cardRect.bottom
      })
      expect(covered).toBe(false)
    })
  }

  // Regression: on desktop (lg and up) the card is one short row and must
  // always keep the floating overlap, however long the values are — the
  // in-flow section switch must never fire there. Desktop project only:
  // the mobile project viewport (375px) legitimately switches to flow.
  test("desktop keeps the floating card with long values", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "desktop viewport only")
    await page.setViewportSize({ width: 1440, height: 800 })
    const captured = { searchUrls: [] as string[] }
    await mockStage4(page, { initial: "success", search: "success" }, captured)
    await page.unroute("**geo.ipify.org**")
    await page.route("**geo.ipify.org**", async (route: Route) => {
      const url = new URL(route.request().url())
      const isSearch = url.searchParams.has("ipAddress") || url.searchParams.has("domain")
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(isSearch ? longFixture : visitorFixture),
      })
    })
    await page.goto("/")
    await expect(page.locator("#search")).toBeEnabled()
    await page.locator("#search").fill("8.8.8.8")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByText(longFixture.ip)).toBeVisible()
    await page.waitForTimeout(1500)

    const position = await page.evaluate(() => {
      const card = document.querySelector("main > div:first-of-type")
      return card ? getComputedStyle(card).position : "missing"
    })
    expect(position).toBe("absolute")

    const covered = await page.evaluate(() => {
      const pin = document.querySelector(".leaflet-marker-icon")
      const card = document.querySelector("main > div:first-of-type")
      if (!pin || !card) return true
      const pinRect = pin.getBoundingClientRect()
      const cardRect = card.getBoundingClientRect()
      return pinRect.bottom < cardRect.bottom
    })
    expect(covered).toBe(false)
  })
})
