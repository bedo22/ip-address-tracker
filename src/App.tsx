import { useEffect, useRef, useState } from "react"

import { InfoCard } from "@/components/info-card"
import { IpMap } from "@/components/ip-map"
import { SearchForm } from "@/components/search-form"
import { useIpLookup } from "@/hooks/use-ip-lookup"
import { toInfoFields } from "@/lib/format-info"

export default function App() {
  const { result, isLoading, lookupError, search, clearLookupError } = useIpLookup()
  const fields = toInfoFields(result)
  const target =
    result?.location?.lat !== undefined && result?.location?.lng !== undefined
      ? { lat: result.location.lat, lng: result.location.lng }
      : null

  // The card normally floats over the map (the design's overlap). The pin
  // rests at the map's vertical centre, so the card must drop into normal
  // flow as its own section once its content alone would cover the pin —
  // i.e. when the card's own height passes mapHeight/2 − pinHeight. Card
  // height is placement-invariant, so measuring it (not the positional
  // inset, which collapses to ~0 once in flow) avoids the flip-flop a
  // position-based switch falls into. Hysteresis guards the boundary: enter
  // flow past the limit, leave it only 24px below, so values hovering at
  // the edge do not oscillate. Measured live with ResizeObserver.
  const PIN_HEIGHT = 56
  const HYSTERESIS = 24
  const cardRef = useRef<HTMLDivElement>(null)
  const mapWrapRef = useRef<HTMLDivElement>(null)
  const [cardInFlow, setCardInFlow] = useState(false)
  useEffect(() => {
    const card = cardRef.current
    const mapWrap = mapWrapRef.current
    if (!card || !mapWrap) return
    const update = () => {
      const limit = mapWrap.getBoundingClientRect().height / 2 - PIN_HEIGHT
      const height = card.getBoundingClientRect().height
      setCardInFlow((current) => (current ? height > limit - HYSTERESIS : height > limit))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(card)
    observer.observe(mapWrap)
    return () => observer.disconnect()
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

        <div ref={mapWrapRef} className="flex min-h-0 flex-1 flex-col">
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
