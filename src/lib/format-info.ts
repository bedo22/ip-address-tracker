import type { IpifyResponse } from "@/lib/ipify"

export interface InfoField {
  term: string
  value: string
}

const EMPTY = "—"

function clean(value: string | undefined): string {
  return value?.trim() ?? ""
}

function formatLocation(response: IpifyResponse): string {
  const { city, region, postalCode } = response.location ?? {}
  const place = clean(city)
  const rest = [clean(region), clean(postalCode)].filter(Boolean).join(" ")
  const parts = [place, rest].filter(Boolean)
  return parts.length > 0 ? parts.join(", ") : EMPTY
}

function formatTimezone(response: IpifyResponse): string {
  const offset = clean(response.location?.timezone)
  return offset ? `UTC ${offset}` : EMPTY
}

/** Project an IPify response onto the four values shown in the info card. */
export function toInfoFields(response: IpifyResponse | null): InfoField[] {
  if (!response) {
    return [
      { term: "IP Address", value: EMPTY },
      { term: "Location", value: EMPTY },
      { term: "Timezone", value: EMPTY },
      { term: "ISP", value: EMPTY },
    ]
  }

  return [
    { term: "IP Address", value: clean(response.ip) || EMPTY },
    { term: "Location", value: formatLocation(response) },
    { term: "Timezone", value: formatTimezone(response) },
    { term: "ISP", value: clean(response.isp) || EMPTY },
  ]
}
