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
 * The single network boundary of this app.
 *
 * Every IPify call goes through here; nothing else knows the base URL or the
 * key. Moving the key server-side later means changing `ipifyBaseUrl` in
 * `src/config.ts` to a proxy path and nothing else — see ADR-0001.
 *
 * @param target An IPv4/IPv6 address or a domain. Omit it to resolve the
 *   caller's own public IP.
 */
export async function lookup(target?: string): Promise<IpifyResponse> {
  const url = new URL(config.ipifyBaseUrl)
  url.searchParams.set("apiKey", config.apiKey)

  if (target !== undefined && target.trim() !== "") {
    const query = target.trim()
    url.searchParams.set(
      /^[\d.]+$/.test(query) || query.includes(":") ? "ipAddress" : "domain",
      query,
    )
  }

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`IPify request failed: ${response.status}`, { cause: response.statusText })
  }

  return (await response.json()) as IpifyResponse
}
