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
  return (
    <div className="flex min-h-svh flex-col">
      <header className="header-pattern relative px-6 pt-8 pb-32">
        <h1 className="mb-6 text-center text-3xl font-medium text-white">IP Address Tracker</h1>

        <form
          role="search"
          className="mx-auto flex w-full max-w-xl"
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
            placeholder="Search for any IP address or domain"
            variant="search"
          />
          <Button type="submit" variant="search" size="search" aria-label="Search">
            <img src={arrowIcon} alt="" width={11} height={14} />
          </Button>
        </form>
      </header>

      <main className="relative flex flex-1 flex-col">
        <div className="absolute inset-x-6 top-0 z-10 mx-auto max-w-3xl -translate-y-1/2">
          <Card variant="floating">
            <dl className="flex flex-col gap-6 md:flex-row md:gap-0">
              {FIELDS.map((field, index) => (
                <div key={field.term} className="flex flex-1 md:items-stretch">
                  {index > 0 && (
                    <div className="mx-6 hidden md:block">
                      <Separator orientation="vertical" />
                    </div>
                  )}
                  <div className="md:flex md:flex-1 md:justify-center">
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
        <a href="#" className="underline">
          Your Name Here
        </a>
        .
      </footer>
    </div>
  )
}
