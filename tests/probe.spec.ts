import { expect, test } from "@playwright/test"

/**
 * Probes the rendered page and reports measured values.
 * Run with: pnpm exec playwright test tests/probe.spec.ts --project=desktop
 */
test("probe rendered geometry", async ({ page }) => {
  await page.goto("/")
  await page.waitForLoadState("networkidle")

  const probe = await page.evaluate(() => {
    const rect = (el: Element | null) => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return {
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.width),
        h: Math.round(r.height),
      }
    }
    const style = (el: Element | null) => {
      if (!el) return null
      const cs = getComputedStyle(el)
      return {
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
        letterSpacing: cs.letterSpacing,
        lineHeight: cs.lineHeight,
        fontFamily: cs.fontFamily,
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        borderRadius: cs.borderRadius,
        padding: cs.padding,
        boxShadow: cs.boxShadow,
      }
    }

    const header = document.querySelector("header")
    const h1 = document.querySelector("h1")
    const form = document.querySelector("form")
    const input = document.querySelector("input")
    const button = document.querySelector("button")
    const card = document.querySelector('[data-slot="card"]')
    const dl = document.querySelector("dl")
    const dt = document.querySelector("dt")
    const dd = document.querySelector("dd")
    const sep = document.querySelector('[data-slot="separator"]')

    return {
      header: rect(header),
      h1: { ...rect(h1), ...style(h1) },
      form: rect(form),
      input: { ...rect(input), ...style(input) },
      button: { ...rect(button), ...style(button) },
      card: { ...rect(card), ...style(card) },
      dl: rect(dl),
      dt: { ...rect(dt), ...style(dt) },
      dd: { ...rect(dd), ...style(dd) },
      separator: rect(sep),
      dpr: window.devicePixelRatio,
    }
  })

  test.info().annotations.push({ type: "probe", description: JSON.stringify(probe, null, 2) })
  console.log(JSON.stringify(probe, null, 2))

  expect(probe.header).not.toBeNull()
})
