import { useEffect, useRef, useState } from "react"

import { InfoCard } from "@/components/info-card"
import { IpMap } from "@/components/ip-map"
import { SearchForm } from "@/components/search-form"
import { useIpLookup } from "@/hooks/use-ip-lookup"
import { toInfoFields } from "@/lib/format-info"

export default function App() {
  const { result, isLoading, lookupError, search, clearLookupError } = useIpLookup()
  const fields = toInfoFields(result)
  // The API response is cast without runtime validation (ipify.ts), so only
  // finite numbers may reach Leaflet — a null/string coordinate from a
  // changed proxy contract must not throw inside the map effect.
  const lat = result?.location?.lat
  const lng = result?.location?.lng
  const target =
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng)
      ? { lat, lng }
      : null

  // The card normally floats over the map (the design's overlap). Below lg
  // (the stacked layout) it grows downward when values wrap, and a tall
  // card would bury the map pin — only then does it drop into normal flow
  // as its own section above the map. "Too long" is calibrated against the
  // stacked card's measured heights: the normal four-field card (single-
  // line values, e.g. 8.8.8.8) is ~314px; a card with long wrapping values
  // is ~404px. The threshold sits between them so normal results always
  // keep the floating overlay and only genuinely long content becomes a
  // section. Hysteresis guards the boundary from oscillating. Desktop
  // (lg+) always floats: the card is a short single row there. Card height
  // is measured on the card itself (not the wrapper's padding) and is
  // placement-invariant.
  const FLOW_THRESHOLD = 360
  const HYSTERESIS = 24
  const cardRef = useRef<HTMLDivElement>(null)
  const [cardInFlow, setCardInFlow] = useState(false)
  useEffect(() => {
    const wrapper = cardRef.current
    if (!wrapper) return
    const update = () => {
      if (window.innerWidth >= 1024) {
        setCardInFlow(false)
        return
      }
      const card = wrapper.querySelector("[data-slot=card]") ?? wrapper
      const height = card.getBoundingClientRect().height
      setCardInFlow((current) =>
        current ? height > FLOW_THRESHOLD - HYSTERESIS : height > FLOW_THRESHOLD,
      )
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(wrapper)
    window.addEventListener("resize", update)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", update)
    }
  }, [])

  // In-flow mode needs z-50 (not the floating z-10): Leaflet paints its
  // marker pane above the card otherwise, and the pin would draw over it.
  return (
    <div className="flex min-h-svh flex-col">
      <header
        className={`header-pattern relative px-6 pt-6.5 md:pt-8 ${
          cardInFlow ? "pb-6 md:pb-8" : "pb-39.25 md:pb-32"
        }`}
      >
        <h1 className="mb-7.25 text-center text-2xl leading-7.5 font-medium text-white md:mb-6.5 md:text-3xl md:leading-9">
          IP Address Tracker
        </h1>

        <SearchForm
          disabled={isLoading}
          lookupError={lookupError}
          onSearch={search}
          onValidationError={clearLookupError}
        />
      </header>

      <main className="relative flex flex-1 flex-col">
        <div
          ref={cardRef}
          className={
            cardInFlow
              ? "relative z-50 mx-auto w-full max-w-277.5 px-6 py-6"
              : "absolute inset-x-6 top-0 z-10 mx-auto -mt-32 max-w-277.5 md:-mt-20 lg:mt-0 lg:-translate-y-1/2"
          }
        >
          <InfoCard fields={fields} />
        </div>

        {/* z-0 makes this wrapper a stacking context so Leaflet's internal
            panes (z-index up to 1000) stay inside it and the card's z-10
            (or z-50 in flow) always paints above the map. */}
        <div className="relative z-0 flex min-h-0 flex-1 flex-col">
          <IpMap target={target} />
        </div>
      </main>

      <footer className="attribution text-muted-foreground px-4 py-2 text-center text-xs">
        Challenge by{" "}
        <a href="https://www.frontendmentor.io?ref=challenge" className="underline">
          Frontend Mentor
        </a>
        . Coded by{" "}
        <a href="https://github.com/bedo22" className="underline">
          Abdelrahman khaled
        </a>
        .
      </footer>
    </div>
  )
}
