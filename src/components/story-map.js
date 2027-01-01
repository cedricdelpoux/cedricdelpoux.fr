"use client"

import "mapbox-gl/dist/mapbox-gl.css"

import {useEffect, useMemo, useRef, useState} from "react"
import Map, {
  Layer,
  Marker,
  NavigationControl,
  ScaleControl,
  Source,
} from "react-map-gl/mapbox"
import scrollama from "scrollama"

import {MAP_STYLE} from "../config/map-style"
import {getColorsScale} from "../utils/colors"

const colorsScale = getColorsScale(["#5ddb95", "#4794e6"])
const gradientStops = [
  [0, 0],
  [0.1, 0.1],
  [0.3, 0.1],
  [0.5, 0.3],
  [0.9, 0.5],
  [1, 1],
].flatMap(([position, color]) => [position, colorsScale(color).css()])

export const StoryMap = ({route, points}) => {
  const mapRef = useRef(null)
  const [current, setCurrent] = useState(points[0])
  const [longitude, latitude] = route[current.routeIndex]

  const line = useMemo(
    () => ({
      type: "Feature",
      geometry: {
        type: "LineString",
        coordinates: route.slice(0, current.routeIndex),
      },
    }),
    [route, current]
  )

  useEffect(() => {
    const scroller = scrollama()
      .setup({step: Array.from(document.getElementsByTagName("h2"))})
      .onStepEnter(({index}) => setCurrent(points[index]))

    return () => scroller.destroy()
  }, [points])

  useEffect(() => {
    mapRef.current?.easeTo({center: [longitude, latitude], duration: 1000})
  }, [longitude, latitude])

  return (
    <Map
      ref={mapRef}
      initialViewState={{longitude, latitude, zoom: 7}}
      style={{height: "100%"}}
      mapStyle={MAP_STYLE}
      projection="mercator"
      mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
      attributionControl={false}
    >
      <Source id="routeSource" type="geojson" data={line} lineMetrics>
        <Layer
          id="route"
          type="line"
          layout={{"line-join": "round", "line-cap": "round"}}
          paint={{
            "line-width": 5,
            "line-gradient": [
              "interpolate",
              ["linear"],
              ["line-progress"],
              ...gradientStops,
            ],
          }}
        />
      </Source>
      {points
        .filter((point) => point.routeIndex <= current.routeIndex)
        .map((point) => {
          const size = point.routeIndex === current.routeIndex ? 30 : 20

          return (
            <Marker
              key={point.routeIndex}
              longitude={point.longitude}
              latitude={point.latitude}
            >
              <div
                className="rounded-full bg-[image:var(--gradient)]"
                style={{width: size, height: size}}
              />
            </Marker>
          )
        })}
      <NavigationControl showZoom position="top-right" />
      <ScaleControl unit="metric" position="bottom-right" />
    </Map>
  )
}
