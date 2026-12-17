# Map library: Leaflet with OpenStreetMap tiles

We use Leaflet with OpenStreetMap tiles (custom SVG marker, world view first, then zoom to the result) instead of a Google-Maps-style provider. The mockup map looks like Google Maps, but matching its tile style would need an API key and billing for a cosmetic difference; the deliverable is marker placement and recentering, which OSM provides free, without a key.

## Considered options

- **Google Maps** — closest visual match to the mockup, rejected: API key plus billing exposure for a demo app.
- **Mapbox** — rejected: also key-gated; no advantage over OSM for a single marker.
