import { useEffect, useRef, useState } from "react"

import arrowIcon from "@/assets/icon-arrow.svg"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { DescriptionItem } from "@/components/ui/description-item"
import { Input } from "@/components/ui/input"

const FIELDS = [
  { term: "IP Address", value: "—" },
  { term: "Location", value: "—" },
  { term: "Timezone", value: "—" },
  { term: "ISP", value: "—" },
] as const

function validateSearchInput(value: string): string | null {
  const v = value.trim()
  if (!v) return "Please enter an IP address or domain."
  if (/\s/.test(v)) return "Spaces aren't allowed — enter one IP address or domain."

  const failure = v.includes(":")
    ? "That doesn't look like a valid IPv6 address."
    : /^[0-9.]+$/.test(v)
      ? "That doesn't look like a valid IPv4 address. Example: 192.168.0.1."
      : "That doesn't look like a valid domain. Example: example.com."

  try {
    // The WHATWG URL parser is the validator: it rejects malformed IPv4/IPv6
    // hosts and canonicalizes shorthand/octal IPv4 forms to dotted quad.
    const url = v.includes(":") ? new URL(`http://[${v}]`) : new URL(`https://${v}`)
    if (v.includes(":")) return null
    const host = url.hostname.endsWith(".") ? url.hostname.slice(0, -1) : url.hostname
    const labels = host.split(".")
    const labelsValid =
      host.length <= 253 &&
      labels.every(
        (l) =>
          l !== "" && l.length <= 63 && !l.startsWith("-") && !l.endsWith("-") && !l.includes("_"),
      )
    return labelsValid ? null : failure
  } catch {
    return failure
  }
}

export default function App() {
  // Shorter placeholder on very small screens so it is not clipped by the button.
  const [shortPlaceholder, setShortPlaceholder] = useState(false)
  useEffect(() => {
    const query = window.matchMedia("(max-width: 399px)")
    const update = () => setShortPlaceholder(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  const [query, setQuery] = useState("")
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex min-h-svh flex-col">
      <header className="header-pattern relative px-6 pt-6.5 pb-39.25 md:pt-8 md:pb-32">
        <h1 className="mb-7.25 text-center text-2xl leading-7.5 font-medium text-white md:mb-6.5 md:text-3xl md:leading-9">
          IP Address Tracker
        </h1>

        <form
          role="search"
          className="mx-auto flex w-full max-w-138.75"
          onSubmit={(e) => {
            e.preventDefault()
            const message = validateSearchInput(query)
            setError(message)
            if (message) inputRef.current?.focus()
          }}
        >
          <label htmlFor="search" className="sr-only">
            Search for any IP address or domain
          </label>
          <Input
            ref={inputRef}
            id="search"
            name="q"
            type="text"
            inputMode="url"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              if (error) setError(validateSearchInput(e.target.value))
            }}
            onBlur={(e) => {
              if (e.target.value.trim() !== "") setError(validateSearchInput(e.target.value))
            }}
            onKeyDown={(e) => {
              // Do not submit while an IME composition is being confirmed with Enter.
              if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) {
                e.preventDefault()
              }
            }}
            aria-invalid={error ? true : false}
            aria-describedby={error ? "search-error" : undefined}
            placeholder={
              shortPlaceholder ? "Search IP or domain" : "Search for any IP address or domain"
            }
            variant="search"
          />
          <Button type="submit" variant="search" size="search" aria-label="Search">
            <img src={arrowIcon} alt="" width={11} height={14} />
          </Button>
        </form>
        {error && (
          <p
            id="search-error"
            role="alert"
            className="mx-auto mt-2 w-full max-w-138.75 text-sm text-white"
          >
            {error}
          </p>
        )}
      </header>

      <main className="relative flex flex-1 flex-col">
        <div className="absolute inset-x-6 top-0 z-10 mx-auto -mt-32 max-w-277.5 md:-mt-20 lg:mt-0 lg:-translate-y-1/2">
          <Card variant="floating">
            <dl className="flex flex-col gap-4.5 text-center lg:flex-row lg:gap-0 lg:text-left">
              {FIELDS.map((field, index) => (
                <div
                  key={field.term}
                  className={`flex flex-1 flex-col gap-0.75 lg:gap-3 ${
                    index === 1
                      ? "info-separator info-separator--left lg:pl-4.25"
                      : index === 2
                        ? "info-separator info-separator--center lg:pl-8.25"
                        : index === 3
                          ? "info-separator info-separator--right lg:pl-12.25"
                          : ""
                  }`}
                >
                  <DescriptionItem term={field.term}>{field.value}</DescriptionItem>
                </div>
              ))}
            </dl>
          </Card>
        </div>

        <div id="map" aria-hidden="true" className="bg-muted w-full flex-1" />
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
