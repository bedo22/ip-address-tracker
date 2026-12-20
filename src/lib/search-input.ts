/**
 * Parse a raw search string into either a canonical lookup target or a
 * user-facing validation message.
 *
 * Syntax validation delegates to the WHATWG `URL` parser (the browser): it
 * rejects malformed IPv4/IPv6 hosts and canonicalizes shorthand/octal IPv4
 * forms to dotted quad. This module only adds
 * the project rules the API enforces beyond URL syntax (domain label
 * structure, underscores) and selects a helpful message. `target` is the
 * parser's `hostname`, so `1.2.3` becomes `1.2.0.3` and IPv6 brackets and a
 * trailing domain dot are removed.
 */

export type SearchInputParse = { ok: true; target: string } | { ok: false; message: string }

export function parseSearchInput(value: string): SearchInputParse {
  const v = value.trim()
  if (!v) return { ok: false, message: "Please enter an IP address or domain." }
  if (/\s/.test(v))
    return { ok: false, message: "Spaces aren't allowed — enter one IP address or domain." }

  // A bracketed IPv6 literal (`[::1]`, the URL notation) is accepted: strip
  // the outer brackets, then treat the inside as the address. Only when the
  // inside contains a colon, so `[example.com]` stays invalid.
  const unbracketed = v.startsWith("[") && v.endsWith("]") ? v.slice(1, -1) : v
  const candidate = unbracketed.includes(":") ? unbracketed : v
  // A valid IPv6 form always has at least two colons (`::1`, `1::`, full
  // form); a single colon (`example.com:8080`, `abc:xyz`) is neither IPv6
  // nor a domain the API accepts, and gets an accurate generic message.
  const colonCount = (candidate.match(/:/g) ?? []).length
  if (colonCount === 1)
    return {
      ok: false,
      message:
        "That doesn't look like a valid IP address or domain. Example: 192.168.0.1 or example.com.",
    }

  const failure =
    colonCount >= 2
      ? "That doesn't look like a valid IPv6 address."
      : /^[0-9.]+$/.test(candidate)
        ? "That doesn't look like a valid IPv4 address. Example: 192.168.0.1."
        : "That doesn't look like a valid domain. Example: example.com."

  try {
    const url = colonCount >= 2 ? new URL(`http://[${candidate}]`) : new URL(`https://${candidate}`)
    // IPv6: the URL parser already enforced the grammar; hostname is the
    // bracketed form, which the API wants without brackets.
    if (colonCount >= 2) return { ok: true, target: url.hostname.replace(/^\[|\]$/g, "") }

    const host = url.hostname.endsWith(".") ? url.hostname.slice(0, -1) : url.hostname
    const labels = host.split(".")
    const labelsValid =
      host.length <= 253 &&
      labels.every(
        (l) =>
          l !== "" && l.length <= 63 && !l.startsWith("-") && !l.endsWith("-") && !l.includes("_"),
      )
    return labelsValid ? { ok: true, target: host } : { ok: false, message: failure }
  } catch {
    return { ok: false, message: failure }
  }
}
