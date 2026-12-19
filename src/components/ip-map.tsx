import { useEffect, useRef } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"

import pinIconUrl from "@/assets/icon-location.svg"

interface IpMapProps {
  /** Current result coordinates, or `null` before the first successful lookup. */
  target: { lat: number; lng: number } | null
}

const ZOOM_RESULT = 13
const ZOOM_MIN = 2
const ZOOM_MAX = 19

/**
 * The Leaflet map. Created once on mount and removed on unmount (so
 * development StrictMode's mount → unmount → remount cycle starts clean);
 * afterwards the single marker moves and the map flies only when the target
 * coordinates actually change. Zoom controls are hidden to match the
 * design; scroll-wheel, touch, double-click, and keyboard zoom remain.
 * When the info card grows too tall it drops into flow above the map (see
 * App.tsx), so the pin at the map centre is never covered.
 */
export function IpMap({ target }: IpMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const lastTargetRef = useRef<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || mapRef.current) return

    const map = L.map(container, {
      zoomControl: false,
      attributionControl: true,
      minZoom: ZOOM_MIN,
      maxZoom: ZOOM_MAX,
      worldCopyJump: true,
    }).setView([20, 0], ZOOM_MIN)

    map.attributionControl.setPrefix(false)
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: ZOOM_MAX,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map)

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      markerRef.current = null
      lastTargetRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !target) return

    const last = lastTargetRef.current
    if (last && last.lat === target.lat && last.lng === target.lng) return
    lastTargetRef.current = target

    const latLng = L.latLng(target.lat, target.lng)
    if (!markerRef.current) {
      const icon = L.divIcon({
        className: "",
        html: `<img src="${pinIconUrl}" alt="" width="46" height="56" />`,
        iconSize: [46, 56],
        iconAnchor: [23, 56],
      })
      markerRef.current = L.marker(latLng, { icon, keyboard: false }).addTo(map)
    } else {
      markerRef.current.setLatLng(latLng)
    }

    map.flyTo(latLng, ZOOM_RESULT)
  }, [target])

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label="Map"
      className="h-full min-h-64 w-full flex-1"
    />
  )
}
