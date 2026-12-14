import { useEffect, useState } from "react"

import arrowIcon from "@/assets/icon-arrow.svg"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { DescriptionItem } from "@/components/ui/description-item"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

const FIELDS = [
  { term: "IP Address", value: "—" },
  { term: "Location", value: "—" },
  { term: "Timezone", value: "—" },
  { term: "ISP", value: "—" },
] as const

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

  return (
    <div className="flex min-h-svh flex-col">
      <header className="header-pattern relative px-6 pt-6.5 pb-38.5 md:pt-8 md:pb-32">
        <h1 className="mb-8 text-center text-2xl leading-7.5 font-medium text-white md:mb-6.5 md:text-3xl md:leading-9">
          IP Address Tracker
        </h1>

        <form
          role="search"
          className="mx-auto flex w-full max-w-138.75"
          onSubmit={(e) => e.preventDefault()}
        >
          <label htmlFor="search" className="sr-only">
            Search for any IP address or domain
          </label>
          <Input
            id="search"
            name="q"
            type="text"
            inputMode="url"
            autoComplete="off"
            placeholder={
              shortPlaceholder ? "Search IP or domain" : "Search for any IP address or domain"
            }
            variant="search"
          />
          <Button type="submit" variant="search" size="search" aria-label="Search">
            <img src={arrowIcon} alt="" width={11} height={14} />
          </Button>
        </form>
      </header>

      <main className="relative flex flex-1 flex-col">
        <div className="absolute inset-x-6 top-0 z-10 mx-auto -mt-32 max-w-277.5 md:-mt-20 lg:mt-0 lg:-translate-y-1/2">
          <Card variant="floating">
            <dl className="flex flex-col gap-4.5 text-center lg:flex-row lg:gap-0 lg:text-left">
              {FIELDS.map((field, index) => (
                <div key={field.term} className="flex flex-1 md:items-stretch">
                  {index > 0 && (
                    <div className="relative hidden lg:block lg:w-0">
                      <div
                        className={`absolute top-1.75 flex h-18.75 ${
                          index === 1 ? "-left-4" : index === 2 ? "left-0" : "left-4"
                        }`}
                      >
                        <Separator orientation="vertical" tone="separator" />
                      </div>
                    </div>
                  )}
                  <div
                    className={`w-full lg:flex lg:flex-1 ${
                      index === 1
                        ? "lg:pl-4.25"
                        : index === 2
                          ? "lg:pl-8.25"
                          : index === 3
                            ? "lg:pl-12.25"
                            : ""
                    }`}
                  >
                    <DescriptionItem term={field.term}>{field.value}</DescriptionItem>
                  </div>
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
