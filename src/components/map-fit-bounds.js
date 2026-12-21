import {useEffect} from "react"
import {useMap} from "react-map-gl/maplibre"

export const MapFitBounds = ({
  bounds,
  padding = 40,
  maxZoom = 12,
  duration = 1000,
}) => {
  const map = useMap().current?.getMap()

  useEffect(() => {
    if (map && bounds) map.fitBounds(bounds, {padding, maxZoom, duration})
  }, [map, bounds, padding, maxZoom, duration])

  return null
}

export const MapBoundsVisibility = ({bounds, onChange}) => {
  const map = useMap().current?.getMap()

  useEffect(() => {
    if (!map || !bounds) return

    const report = () => {
      const view = map.getBounds()

      onChange(bounds.every((corner) => view.contains(corner)))
    }

    report()
    map.on("moveend", report)

    return () => map.off("moveend", report)
  }, [map, bounds, onChange])

  return null
}
