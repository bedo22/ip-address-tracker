import { config } from "@/config"

export interface IpifyLocation {
  country?: string
  region?: string
  city?: string
  lat?: number
  lng?: number
  postalCode?: string
  timezone?: string
}

export interface IpifyResponse {
  ip?: string
  location?: IpifyLocation
  isp?: string
  as?: { name?: string }
}

/**
 * An API failure carrying its HTTP status as a value, so callers can
 * distinguish e.g. `429` (rate limit) from a network failure without parsing
 * message text. Network failures reject with the native `TypeError` from
 * `fetch` instead and carry no status.
 */
export class IpifyRequestError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`IPify request failed: ${status}`)
    this.name = "IpifyRequestError"
    this.status = status
  }
}

/**
 * The single network boundary of this app.
 *
 * Every IPify call goes through here; nothing else knows the base URL or the
 * key. Moving the key server-side later means changing `ipifyBaseUrl` in
 * `src/config.ts` to a proxy path and nothing else — see ADR-0001.
 *
 * @param target A canonical IPv4/IPv6 address or domain (see
 *   `parseSearchInput`). Omit it to resolve the caller's own public IP.
 * @param signal Optional abort signal, used to cancel the automatic
 *   initial load when the component unmounts.
 */
export async function lookup(target?: string, signal?: AbortSignal): Promise<IpifyResponse> {
  const url = new URL(config.ipifyBaseUrl)
  url.searchParams.set("apiKey", config.apiKey)

  if (target !== undefined && target.trim() !== "") {
    const query = target.trim()
    url.searchParams.set(
      /^[\d.]+$/.test(query) || query.includes(":") ? "ipAddress" : "domain",
      query,
    )
  }

  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new IpifyRequestError(response.status)
  }

  return (await response.json()) as IpifyResponse
}
