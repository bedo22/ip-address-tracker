import { expect, test } from "@playwright/test"

test.describe("search form validation", () => {
  test("empty submit shows an error and sends no request", async ({ page }) => {
    let apiRequests = 0
    await page.route("**geo.ipify.org**", (route) => {
      apiRequests++
      return route.abort()
    })
    await page.goto("/")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toContainText("Please enter an IP address or domain.")
    await expect(page.locator("#search")).toHaveAttribute("aria-invalid", "true")
    await expect(page.locator("#search")).toHaveAttribute("aria-describedby", "search-error")
    expect(apiRequests).toBe(0)
  })

  test("invalid IPv4 shows a specific message", async ({ page }) => {
    await page.goto("/")
    await page.locator("#search").fill("999.1.1.1")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toContainText("valid IPv4")
  })

  test("spaces and non-hex IPv6 characters are rejected", async ({ page }) => {
    await page.goto("/")
    const input = page.locator("#search")
    await input.fill("not a domain")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toContainText("Spaces aren't allowed")
    await input.fill("abc:xyz")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toContainText("valid IPv6")
  })

  test("fixing the input clears the error live", async ({ page }) => {
    await page.goto("/")
    const input = page.locator("#search")
    await input.fill("999.1.1.1")
    await page.getByRole("button", { name: "Search" }).click()
    await expect(page.getByRole("alert")).toBeVisible()
    await input.fill("192.212.174.101")
    await expect(page.getByRole("alert")).toBeHidden()
    await expect(input).toHaveAttribute("aria-invalid", "false")
  })

  test("blur after typing shows the error without submitting", async ({ page }) => {
    await page.goto("/")
    await page.locator("#search").fill("999.1.1.1")
    await page.keyboard.press("Tab")
    await expect(page.getByRole("alert")).toContainText("valid IPv4")
  })

  test("malformed domains are rejected before any request", async ({ page }) => {
    let apiRequests = 0
    await page.route("**geo.ipify.org**", (route) => {
      apiRequests++
      return route.abort()
    })
    await page.goto("/")
    const input = page.locator("#search")
    for (const value of ["a..b", "-bad.com", "ex_ample.com"]) {
      await input.fill(value)
      await page.getByRole("button", { name: "Search" }).click()
      await expect(page.getByRole("alert")).toContainText("valid domain")
    }
    expect(apiRequests).toBe(0)
  })
})
