import * as turf from "@turf/turf"
import mapboxPolyline from "@mapbox/polyline"
import {getMaps} from "next-google-mymaps/maps"

const toRoute = (layers) =>
  [...layers]
    .sort((a, b) => a.name - b.name)
    .flatMap((layer) =>
      layer.lineStrings.flatMap((lineString) =>
        lineString.coordinates.map(({latitude, longitude}) => [
          longitude,
          latitude,
        ])
      )
    )

const toPoints = (layers, route) => {
  const line = turf.lineString(route)
  const routePoints = turf.featureCollection(route.map((c) => turf.point(c)))

  return layers
    .flatMap((layer) => layer.points)
    .map(({coordinates}) => {
      const snapped = turf.nearestPointOnLine(
        line,
        turf.point([coordinates.longitude, coordinates.latitude])
      )
      const [longitude, latitude] = snapped.geometry.coordinates
      const [nearestLon, nearestLat] = turf.nearestPoint(snapped, routePoints)
        .geometry.coordinates
      const routeIndex = route.findIndex(
        ([lon, lat]) => lon === nearestLon && lat === nearestLat
      )

      return {routeIndex, longitude, latitude}
    })
    .sort((a, b) => a.routeIndex - b.routeIndex)
}

const transformMap = (map) => {
  const route = toRoute(map.layers)
  const simple = turf.simplify(
    {type: "Feature", geometry: {type: "LineString", coordinates: route}},
    {tolerance: 0.01}
  )

  return {
    ...map,
    route,
    polyline: mapboxPolyline.fromGeoJSON(simple),
    points: toPoints(map.layers, route),
  }
}

let mapsByName

const getMapsByName = () => {
  mapsByName ??= getMaps().then((maps) =>
    Object.fromEntries(maps.map((map) => [map.name, transformMap(map)]))
  )

  return mapsByName
}

export const getCountryMap = async (country) =>
  (await getMapsByName())[country] || null

export const getCountriesWithMap = async () =>
  Object.keys(await getMapsByName())
