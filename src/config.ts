/**
 * IPify API key — PUBLIC BY DESIGN.
 *
 * Vite inlines any `VITE_*` variable into the client bundle at build time, so
 * this value is readable by any visitor. It is kept out of git (`.env.local`
 * locally, a GitHub Actions secret in CI) so that it never enters the
 * repository's permanent history and can be rotated by changing a secret.
 * That is a hygiene decision, NOT a security boundary — see
 * Docs/adr/0001-api-key-public-in-client.md.
 *
 * Do not reuse this key. Never attach a payment method to the account.
 */
const apiKey = import.meta.env.VITE_IPIFY_API_KEY

if (!apiKey) {
  throw new Error(
    'VITE_IPIFY_API_KEY is missing. Copy .env.example to .env.local and set the key.',
  )
}

export const config = {
  apiKey,
  /** Swap for a proxy origin (e.g. `/api/lookup`) to move the key server-side. */
  ipifyBaseUrl: 'https://geo.ipify.org/api/v2/country,city',
} as const