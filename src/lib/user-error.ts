import { IpifyRequestError } from "@/lib/ipify"

/**
 * Translate a lookup failure into the single contextual message shown under
 * search. Only two failure kinds get a specific clause — a rate limit
 * (`429`) and a network failure (`TypeError` from `fetch`); every other
 * failure falls back to the contextual sentence. The target that was actually
 * submitted is named so the message stays accurate even if the input changed.
 */
export function toUserErrorMessage({
  error,
  target,
  hasResult,
}: {
  error: unknown
  target?: string
  hasResult: boolean
}): string {
  const context = target ? `Couldn't load results for "${target}".` : "Couldn't load your location."

  let cause = ""
  if (error instanceof IpifyRequestError && error.status === 429) {
    cause = "Too many requests right now — wait a moment and try again. "
  } else if (error instanceof TypeError) {
    cause = "No internet connection — check your connection and try again. "
  }

  return cause + context + (hasResult ? " Still showing the last successful result." : "")
}
