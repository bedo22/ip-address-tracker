import { useEffect, useRef, useState } from "react"

import arrowIcon from "@/assets/icon-arrow.svg"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { parseSearchInput } from "@/lib/search-input"

interface SearchFormProps {
  /** Disables the whole form while a lookup is in flight. */
  disabled: boolean
  /** Contextual lookup failure from the parent; shown when validation is clear. */
  lookupError: string | null
  /** Called with the canonical target when a valid search is submitted. */
  onSearch: (target: string) => void
  /** Called when a validation error becomes visible so the parent can drop its lookup error. */
  onValidationError: () => void
}

/**
 * The search box: owns the draft text and its validation error. A validation
 * message takes precedence over the lookup message in the single alert slot;
 * the lookup message is cleared by the parent as soon as validation fails,
 * so it never reappears after the draft is fixed.
 */
export function SearchForm({
  disabled,
  lookupError,
  onSearch,
  onValidationError,
}: SearchFormProps) {
  const [query, setQuery] = useState("")
  const [validationError, setValidationError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Shorter placeholder on very small screens so it is not clipped by the button.
  const [shortPlaceholder, setShortPlaceholder] = useState(false)
  useEffect(() => {
    const query = window.matchMedia("(max-width: 399px)")
    const update = () => setShortPlaceholder(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  const visibleError = validationError ?? lookupError

  function showValidation(message: string | null) {
    setValidationError(message)
    if (message) onValidationError()
  }

  return (
    <>
      <form
        role="search"
        className="mx-auto flex w-full max-w-138.75"
        onSubmit={(e) => {
          e.preventDefault()
          const parsed = parseSearchInput(query)
          if (!parsed.ok) {
            showValidation(parsed.message)
            inputRef.current?.focus()
            return
          }
          setValidationError(null)
          onSearch(parsed.target)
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
          disabled={disabled}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (validationError) {
              const parsed = parseSearchInput(e.target.value)
              setValidationError(parsed.ok ? null : parsed.message)
            }
          }}
          onBlur={(e) => {
            if (e.target.value.trim() === "") return
            const parsed = parseSearchInput(e.target.value)
            showValidation(parsed.ok ? null : parsed.message)
          }}
          onKeyDown={(e) => {
            // Do not submit while an IME composition is being confirmed with Enter.
            if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) {
              e.preventDefault()
            }
          }}
          aria-invalid={validationError ? true : false}
          aria-describedby={visibleError ? "search-error" : undefined}
          placeholder={
            shortPlaceholder ? "Search IP or domain" : "Search for any IP address or domain"
          }
          variant="search"
        />
        <Button
          type="submit"
          variant="search"
          size="search"
          aria-label="Search"
          disabled={disabled}
        >
          <img src={arrowIcon} alt="" width={11} height={14} />
        </Button>
      </form>
      {visibleError && (
        <p
          id="search-error"
          role="alert"
          className="mx-auto mt-2 w-full max-w-138.75 text-sm text-white"
        >
          {visibleError}
        </p>
      )}
    </>
  )
}
