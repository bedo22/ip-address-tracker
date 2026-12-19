import { useCallback, useEffect, useRef, useState } from "react"

import { lookup, type IpifyResponse } from "@/lib/ipify"
import { toUserErrorMessage } from "@/lib/user-error"

/**
 * Owns the lookup state machine: the last successful result, whether a
 * request is in flight, and the contextual error message for the last
 * failure. On mount it loads the visitor's own IP; `search` runs a targeted
 * lookup.
 *
 * The last result is never cleared by loading or failure. The automatic
 * load carries an `AbortController` that is aborted on unmount, so in
 * development StrictMode (mount → unmount → remount) cancels the duplicate
 * initial request instead of firing it twice. Manual searches need no
 * signal: the form is disabled while a request is in flight, so only one
 * search is ever outstanding.
 */
export function useIpLookup() {
  const [result, setResult] = useState<IpifyResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lookupError, setLookupError] = useState<string | null>(null)
  // Mirrors the latest result so the stable `run` callback can read it for
  // the error message's context clause without changing identity.
  const resultRef = useRef<IpifyResponse | null>(null)

  const run = useCallback(async (target?: string, signal?: AbortSignal) => {
    setLookupError(null)
    setIsLoading(true)
    try {
      const data = await lookup(target, signal)
      resultRef.current = data
      setResult(data)
    } catch (error) {
      if (signal?.aborted) return
      setLookupError(toUserErrorMessage({ error, target, hasResult: resultRef.current !== null }))
    } finally {
      if (!signal?.aborted) setIsLoading(false)
    }
  }, [])

  const search = useCallback(
    (target: string) => {
      void run(target)
    },
    [run],
  )

  const clearLookupError = useCallback(() => setLookupError(null), [])

  useEffect(() => {
    const controller = new AbortController()
    // oxlint-disable-next-line react/set-state-in-effect -- intentional: kicking off the initial external load on mount
    void run(undefined, controller.signal)
    return () => controller.abort()
  }, [run])

  return { result, isLoading, lookupError, search, clearLookupError }
}
