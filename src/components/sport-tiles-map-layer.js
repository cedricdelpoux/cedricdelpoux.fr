"use client"

import {useMemo} from "react"
import {Layer, Source, useMap} from "react-map-gl/mapbox"
import {latToYf, lngToXf, xToLng, yToLat} from "strava-tiles/map"
import {tileToCoords, tilesToOutline} from "strava-tiles/tiles"

import {mapColors, mapHatches} from "../config/map-colors"
import {useMonthFeatureStates} from "../hooks/use-month-feature-states"
import {getTimelineTiles} from "../utils/tiles-timeline"
import {getZoomValue} from "../utils/zoom-value"

const tileToFeature = (tile) => ({
  type: "Feature",
  geometry: {
    type: "Polygon",
    coordinates: [tileToCoords(tile)],
  },
})

const tilesToFeatureCollection = (tiles) => ({
  type: "FeatureCollection",
  features: tiles.map(tileToFeature),
})

const outlineToFeature = (outline) => ({
  type: "Feature",
  geometry: {
    type: "MultiPolygon",
    coordinates: outline,
  },
})

export const SportTilesMapLayer = ({
  id,
  tiles,
  outline,
  color,
  fillOpacity = 0.3,
  lineOpacity = 0.3,
  lineWidth = 1,
}) => {
  const data = useMemo(
    () =>
      outline ? outlineToFeature(outline) : tilesToFeatureCollection(tiles),
    [outline, tiles]
  )

  return (
    <>
      <Source id={id} type="geojson" data={data} />
      {fillOpacity > 0 && (
        <Layer
          id={id}
          type="fill"
          source={id}
          paint={{
            "fill-color": color,
            "fill-opacity": fillOpacity,
          }}
          beforeId="departments-border"
        />
      )}
      <Layer
        id={`${id}_borders`}
        type="line"
        source={id}
        paint={{
          "line-color": color,
          "line-width": lineWidth,
          "line-opacity": lineOpacity,
        }}
        beforeId="departments-border"
      />
    </>
  )
}

const byStatus = (status, values, fallback) => [
  "match",
  ["feature-state", "status"],
  ...Object.entries(values).flat(),
  fallback,
]

const squareOutline = (square) => [[tileToCoords(square)]]

const DEFAULT_ANCHOR = "departments-border"

// Anchors the tiles under the roads, boundaries and labels
const useTilesAnchor = (isEnabled) => {
  const map = useMap().current?.getMap()

  return useMemo(
    () =>
      (isEnabled &&
        map?.getStyle().layers.find(({id}) => id.startsWith("road"))?.id) ||
      DEFAULT_ANCHOR,
    [map, isEnabled]
  )
}

// Filled lighter so the tracks in the same colors stand out
export const SportTimelineTilesMapLayer = ({
  monthly,
  monthIndex,
  colors,
  withActivities,
  isSubtle = false,
}) => {
  const {
    tilesData,
    tileIdsByMonth,
    getTileState,
    edgesData,
    edgeIdsByMonth,
    getEdgeState,
  } = useMemo(() => getTimelineTiles(monthly), [monthly])

  useMonthFeatureStates("tiles", tileIdsByMonth, monthIndex, getTileState)
  useMonthFeatureStates("tiles_edges", edgeIdsByMonth, monthIndex, getEdgeState)

  const tilesPaint = useMemo(
    () => ({
      "fill-color": byStatus("new", {new: colors.new}, colors.old),
      "fill-opacity": byStatus(
        "old",
        isSubtle
          ? {old: 1, new: 1}
          : withActivities
            ? {old: 0.15, new: 0.25}
            : {old: 0.45, new: 0.6},
        0
      ),
    }),
    [colors, withActivities, isSubtle]
  )
  const edgesPaint = useMemo(
    () => ({
      "line-color": byStatus(
        "new",
        {new: colors.newEdge ?? colors.new},
        colors.oldEdge ?? colors.old
      ),
      "line-opacity": isSubtle
        ? [
            "interpolate",
            ["linear"],
            ["zoom"],
            9,
            0,
            11,
            byStatus("old", {old: 0.4, new: 0.4}, 0),
            12,
            byStatus("old", {old: 0.9, new: 0.9}, 0),
          ]
        : byStatus("old", {old: 1, new: 1}, 0),
      "line-width": isSubtle ? getZoomValue([0.3, 0.6, 1]) : 1.5,
    }),
    [colors, isSubtle]
  )

  const anchor = useTilesAnchor(isSubtle)
  const square = monthly[monthIndex]?.square
  const squareData = useMemo(
    () =>
      square && square.size > 0
        ? outlineToFeature(squareOutline(square))
        : {type: "FeatureCollection", features: []},
    [square]
  )
  const squarePaint = useMemo(
    () => ({
      "line-color": colors.square ?? colors.new,
      "line-width": isSubtle ? getZoomValue([0.5, 0.8, 1.2]) : 2,
    }),
    [colors, isSubtle]
  )

  return (
    <>
      <Source id="tiles" type="geojson" data={tilesData} />
      <Layer
        id="tiles"
        type="fill"
        source="tiles"
        paint={tilesPaint}
        beforeId={anchor}
      />
      <Source id="tiles_edges" type="geojson" data={edgesData} />
      <Layer
        id="tiles_edges"
        type="line"
        source="tiles_edges"
        layout={{"line-cap": "square"}}
        paint={edgesPaint}
        beforeId={anchor}
      />
      <Source id="tiles_square" type="geojson" data={squareData} />
      <Layer
        id="tiles_square"
        type="line"
        source="tiles_square"
        paint={squarePaint}
        beforeId={anchor}
      />
    </>
  )
}

const TILE_PIXELS_AT_ZOOM_14 = 512
const MIN_STRIPE_PERIOD_PX = 8
const STRIPE_TILE_RATIO = 1 / 40
const MIN_STRIPE_WIDTH_PX = 0.6
const MAX_STRIPE_WIDTH_PX = 2

const getZoomForTilePixels = (pixels) =>
  14 + Math.log2(pixels / TILE_PIXELS_AT_ZOOM_14)

// From the finest to the coarsest: each lattice is a subset of the finer one,
// so the stripes stay in place when the level of detail changes. A lattice is
// shown once its stripes are at least MIN_STRIPE_PERIOD_PX apart.
const HATCH_LEVELS = [8, 4, 2, 1].map((stripes, index, levels) => ({
  stripes,
  minZoom: getZoomForTilePixels(MIN_STRIPE_PERIOD_PX * stripes),
  maxZoom:
    index === 0
      ? undefined
      : getZoomForTilePixels(MIN_STRIPE_PERIOD_PX * levels[index - 1]),
}))
const FILL_MAX_ZOOM = HATCH_LEVELS[HATCH_LEVELS.length - 1].minZoom

// A stripe of a fortieth of a tile, kept between two widths on screen
const STRIPE_WIDTH = [
  "interpolate",
  ["exponential", 2],
  ["zoom"],
  6,
  MIN_STRIPE_WIDTH_PX,
  getZoomForTilePixels(MIN_STRIPE_WIDTH_PX / STRIPE_TILE_RATIO),
  MIN_STRIPE_WIDTH_PX,
  getZoomForTilePixels(MAX_STRIPE_WIDTH_PX / STRIPE_TILE_RATIO),
  MAX_STRIPE_WIDTH_PX,
]

// On the lattice x + y = k / stripes, so they run on across adjacent tiles
const getHatchLines = (tiles, stripes) =>
  tiles.flatMap(({x, y}) => {
    const first = Math.ceil((x + y) * stripes)
    const last = Math.floor((x + y + 2) * stripes)
    const lines = []

    for (let step = first; step <= last; step++) {
      const sum = step / stripes
      const west = Math.max(x, sum - y - 1)
      const east = Math.min(x + 1, sum - y)

      if (west < east) {
        lines.push([
          [xToLng(west), yToLat(sum - west)],
          [xToLng(east), yToLat(sum - east)],
        ])
      }
    }

    return lines
  })

const SQUARE_GAIN_ID = "square_gain"
const SQUARE_GAIN_FILL_ID = "square_gain_fill"
const FILL_OPACITY = 0.15

// A faint fill when even the coarsest hatch is too dense
export const SportGainsMapLayer = ({month}) => {
  const anchor = useTilesAnchor(true)
  const {hatch, fill} = useMemo(() => {
    const tiles = month.squareGain || []

    return {
      hatch: {
        type: "FeatureCollection",
        features: HATCH_LEVELS.map(({stripes}) => ({
          type: "Feature",
          properties: {stripes},
          geometry: {
            type: "MultiLineString",
            coordinates: getHatchLines(tiles, stripes),
          },
        })),
      },
      fill:
        tiles.length > 0
          ? outlineToFeature(tilesToOutline(tiles))
          : {type: "FeatureCollection", features: []},
    }
  }, [month])

  return (
    <>
      <Source id={SQUARE_GAIN_FILL_ID} type="geojson" data={fill} />
      <Layer
        id={SQUARE_GAIN_FILL_ID}
        type="fill"
        source={SQUARE_GAIN_FILL_ID}
        maxzoom={FILL_MAX_ZOOM}
        paint={{
          "fill-color": mapColors.squareGain,
          "fill-opacity": FILL_OPACITY,
        }}
        beforeId={anchor}
      />
      <Source id={SQUARE_GAIN_ID} type="geojson" data={hatch} />
      {HATCH_LEVELS.map(({stripes, minZoom, maxZoom}) => (
        <Layer
          key={stripes}
          id={`${SQUARE_GAIN_ID}_${stripes}`}
          type="line"
          source={SQUARE_GAIN_ID}
          filter={["==", ["get", "stripes"], stripes]}
          minzoom={minZoom}
          {...(maxZoom !== undefined && {maxzoom: maxZoom})}
          paint={{
            "line-color": mapColors.squareGain,
            "line-opacity": mapHatches.squareGain.opacity,
            "line-width": STRIPE_WIDTH,
          }}
          beforeId={anchor}
        />
      ))}
    </>
  )
}

const SHADOW_PAINT = {
  "line-color": mapColors.coverShadow,
  "line-width": getZoomValue([3, 6, 14]),
  "line-blur": getZoomValue([3, 6, 14]),
  "line-opacity": getZoomValue([0.2, 0.35, 0.4]),
  "line-offset": getZoomValue([-1.5, -3, -7]),
}

// Holes smaller than this, in tiles, get no shadow of their own
const MIN_SHADOW_HOLE_TILES = 16

const getRingTilesArea = (ring) =>
  Math.abs(
    ring.reduce((sum, [lng, lat], index) => {
      const [nextLng, nextLat] = ring[(index + 1) % ring.length]

      return (
        sum +
        (lngToXf(lng) * latToYf(nextLat) - lngToXf(nextLng) * latToYf(lat))
      )
    }, 0) / 2
  )

const dropSmallHoles = (outline) =>
  outline.map(([outer, ...holes]) => [
    outer,
    ...holes.filter((hole) => getRingTilesArea(hole) >= MIN_SHADOW_HOLE_TILES),
  ])

export const SportCoverShadowMapLayer = ({monthly, monthIndex}) => {
  const anchor = useTilesAnchor(true)
  const data = useMemo(
    () =>
      outlineToFeature(
        dropSmallHoles(
          tilesToOutline(
            monthly.slice(0, monthIndex + 1).flatMap((month) => month.new)
          )
        )
      ),
    [monthly, monthIndex]
  )

  return (
    <>
      <Source id="cover_shadow" type="geojson" data={data} />
      <Layer
        id="cover_shadow"
        type="line"
        source="cover_shadow"
        layout={{"line-join": "round"}}
        paint={SHADOW_PAINT}
        beforeId={anchor}
      />
    </>
  )
}
