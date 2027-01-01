"use client"

import chroma from "chroma-js"
import {useEffect, useMemo, useState} from "react"
import {Layer, Source, useMap} from "react-map-gl/mapbox"

import {colors} from "../config/theme"
import {LABELS_LAYER} from "../config/map-style"
import {mapColors} from "../config/map-colors"
import {useMonthFeatureStates} from "../hooks/use-month-feature-states"
import {statusAt} from "../utils/tiles-timeline"
import {getZoomValue} from "../utils/zoom-value"

const OLD_COLOR = chroma(colors.secondary).darken(1.2).hex()
const NEW_COLOR = chroma(colors.primary).darken(1).hex()
const SELECTED_COLOR = chroma(colors.primary).darken(1.5).hex()

// `stubs` are hidden under `hideUntil` and from `showUntil` (0 for never)
const activitiesToFeatureCollections = (activities) => {
  const parts = []
  const stubs = []

  activities
    .filter((activity) => activity.declutter && !activity.declutter.hidden)
    .forEach(({id, date_year_month: yearMonth, declutter}) => {
      const properties = {id, yearMonth}

      parts.push({
        type: "Feature",
        properties,
        geometry: {type: "MultiLineString", coordinates: declutter.parts},
      })
      declutter.stubs.forEach(({hideUntil, showUntil, coordinates}) =>
        stubs.push({
          type: "Feature",
          properties: {...properties, hideUntil, showUntil},
          geometry: {type: "LineString", coordinates},
        })
      )
    })

  return [
    {type: "FeatureCollection", features: parts},
    {type: "FeatureCollection", features: stubs},
  ]
}

// `zoom` is only allowed as the input of a top level `step`: hence a step per
// whole zoom level, each one comparing the stub's properties to that level
const ZOOM_STEPS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]

const opacityAt = (zoom) => [
  "case",
  [
    "all",
    ["<=", ["get", "hideUntil"], zoom],
    ["any", ["==", ["get", "showUntil"], 0], [">", ["get", "showUntil"], zoom]],
  ],
  1,
  0,
]

const STUBS_OPACITY = [
  "step",
  ["zoom"],
  opacityAt(ZOOM_STEPS[0] - 1),
  ...ZOOM_STEPS.flatMap((zoom) => [zoom, opacityAt(zoom)]),
]

const BEFORE = LABELS_LAYER

const LAYOUT = {"line-join": "round", "line-cap": "round"}

const isStatus = (status) => ["==", ["feature-state", "status"], status]

const isReplaced = ["boolean", ["feature-state", "replaced"], false]

// A width rather than a filter, which would rebuild the tiles at each month
const OLD_WIDTH = ["case", isStatus("old"), 1.5, 0]
const NEW_WIDTH = ["case", ["all", isStatus("new"), ["!", isReplaced]], 1.5, 0]
const HIT_WIDTH = ["case", ["any", isStatus("old"), isStatus("new")], 10, 0]

export const getActivityMonths = (activities, yearMonths) => {
  const indexes = new Map((yearMonths || []).map((ym, index) => [ym, index]))
  const months = new Map()
  const idsByMonth = yearMonths ? yearMonths.map(() => []) : [[]]

  activities.forEach(({id, date_year_month: yearMonth}) => {
    const index = yearMonths
      ? (indexes.get(yearMonth) ?? (yearMonth < yearMonths[0] ? 0 : undefined))
      : 0

    if (index === undefined) return

    months.set(id, index)
    idsByMonth[index].push(id)
  })

  return {
    idsByMonth,
    getState: (id, month) => ({status: statusAt(months.get(id), month)}),
  }
}

export const SportActivitiesMapLayer = ({
  id,
  activities,
  activityMonths,
  monthIndex,
  replacedIds,
}) => {
  const map = useMap().current?.getMap()
  const stubsId = `${id}_stubs`

  const [partsData, stubsData] = useMemo(
    () => activitiesToFeatureCollections(activities),
    [activities]
  )

  useMonthFeatureStates(
    id,
    activityMonths.idsByMonth,
    monthIndex,
    activityMonths.getState
  )
  useMonthFeatureStates(
    stubsId,
    activityMonths.idsByMonth,
    monthIndex,
    activityMonths.getState
  )

  useEffect(() => {
    // The map is already removed on unmount
    const setReplaced = (replaced) =>
      map.style &&
      [id, stubsId].forEach((source) => {
        if (!map.getSource(source)) return

        replacedIds.forEach((featureId) =>
          map.setFeatureState({source, id: featureId}, {replaced})
        )
      })

    setReplaced(true)

    return () => setReplaced(false)
  }, [map, id, stubsId, replacedIds])

  return (
    <>
      <Source id={id} type="geojson" data={partsData} promoteId="id" />
      <Source id={stubsId} type="geojson" data={stubsData} promoteId="id" />
      <Layer
        id={id}
        type="line"
        source={id}
        layout={LAYOUT}
        paint={PAINTS.old}
        beforeId={BEFORE}
      />
      <Layer
        id={stubsId}
        type="line"
        source={stubsId}
        layout={LAYOUT}
        paint={PAINTS.oldStubs}
        beforeId={BEFORE}
      />
      <Layer
        id={`${id}_new`}
        type="line"
        source={id}
        layout={LAYOUT}
        paint={PAINTS.new}
        beforeId={BEFORE}
      />
      <Layer
        id={`${stubsId}_new`}
        type="line"
        source={stubsId}
        layout={LAYOUT}
        paint={PAINTS.newStubs}
        beforeId={BEFORE}
      />
      {/* Invisible and wider than the track: at 1.5 px, aiming at a line is
          close to impossible */}
      <Layer
        id={`${id}_hit`}
        type="line"
        source={id}
        paint={ACTIVITIES_HIT_PAINT}
        beforeId={BEFORE}
      />
    </>
  )
}

const PAINTS = {
  old: {"line-color": OLD_COLOR, "line-width": OLD_WIDTH},
  new: {"line-color": NEW_COLOR, "line-width": NEW_WIDTH},
  oldStubs: {
    "line-color": OLD_COLOR,
    "line-width": OLD_WIDTH,
    "line-opacity": STUBS_OPACITY,
  },
  newStubs: {
    "line-color": NEW_COLOR,
    "line-width": NEW_WIDTH,
    "line-opacity": STUBS_OPACITY,
  },
}

const ACTIVITIES_HIT_PAINT = {"line-width": HIT_WIDTH, "line-opacity": 0}

const MONTH_TRACKS_WIDTH = getZoomValue([0.8, 1.5, 2.5])
const HALO_WIDTH = getZoomValue([2.4, 3.2, 5.5])
const HIGHLIGHT_WIDTH = getZoomValue([1.6, 2.5, 4])
const HIGHLIGHT_HALO_WIDTH = getZoomValue([2.6, 3.8, 7])
const HIT_RADIUS = 6
const STUB_ZOOM_RANGE = [ZOOM_STEPS[0] - 1, ZOOM_STEPS[ZOOM_STEPS.length - 1]]

const isStubShown = ({hideUntil, showUntil}, zoom) =>
  hideUntil <= zoom && (showUntil === 0 || showUntil > zoom)

const findTrackId = (map, point, layerIds) => {
  const zoom = Math.min(
    Math.max(Math.floor(map.getZoom()), STUB_ZOOM_RANGE[0]),
    STUB_ZOOM_RANGE[1]
  )
  const features = map.queryRenderedFeatures(
    [
      [point.x - HIT_RADIUS, point.y - HIT_RADIUS],
      [point.x + HIT_RADIUS, point.y + HIT_RADIUS],
    ],
    {layers: layerIds}
  )

  return features.find(
    ({properties}) =>
      properties.hideUntil === undefined || isStubShown(properties, zoom)
  )?.properties.id
}

export const SportMonthTracksMapLayer = ({
  id,
  activities,
  selectedId,
  onTrackClick,
  onBlankClick,
}) => {
  const map = useMap().current?.getMap()
  const stubsId = `${id}_stubs`
  const [hoveredId, setHoveredId] = useState(null)

  useEffect(() => {
    if (!map) return

    const layerIds = [`${id}_track`, `${stubsId}_track`]
    const handleMove = ({point}) => {
      const trackId = findTrackId(map, point, layerIds) ?? null

      map.getCanvas().style.cursor = trackId ? "pointer" : ""
      setHoveredId(trackId)
    }
    const handleClick = ({point, lngLat}) => {
      const trackId = findTrackId(map, point, layerIds)

      if (trackId) onTrackClick(trackId, lngLat)
      else onBlankClick()
    }

    map.on("mousemove", handleMove)
    map.on("click", handleClick)

    return () => {
      map.off("mousemove", handleMove)
      map.off("click", handleClick)
      map.getCanvas().style.cursor = ""
    }
  }, [map, id, stubsId, onTrackClick, onBlankClick])

  const [partsData, stubsData] = useMemo(
    () => activitiesToFeatureCollections(activities),
    [activities]
  )
  const highlightFilter = ["==", ["get", "id"], hoveredId ?? selectedId ?? ""]
  const sources = [
    {id, extraPaint: {}},
    {id: stubsId, extraPaint: {"line-opacity": STUBS_OPACITY}},
  ]
  const lines = [
    {name: "halo", color: mapColors.trackHalo, width: HALO_WIDTH},
    {name: "track", color: mapColors.track, width: MONTH_TRACKS_WIDTH},
    {
      name: "highlight_halo",
      color: mapColors.trackHalo,
      width: HIGHLIGHT_HALO_WIDTH,
      filter: highlightFilter,
    },
    {
      name: "highlight",
      color: mapColors.trackHighlight,
      width: HIGHLIGHT_WIDTH,
      filter: highlightFilter,
    },
  ]

  return (
    <>
      {sources.map(({id: sourceId}, index) => (
        <Source
          key={sourceId}
          id={sourceId}
          type="geojson"
          data={index === 0 ? partsData : stubsData}
        />
      ))}
      {lines.flatMap(({name, color, width, filter}) =>
        sources.map(({id: sourceId, extraPaint}) => (
          <Layer
            key={`${sourceId}_${name}`}
            id={`${sourceId}_${name}`}
            type="line"
            source={sourceId}
            layout={LAYOUT}
            {...(filter && {filter})}
            paint={{"line-color": color, "line-width": width, ...extraPaint}}
            beforeId={BEFORE}
          />
        ))
      )}
    </>
  )
}

const toFeatureCollection = (tracks) => ({
  type: "FeatureCollection",
  features: tracks.map(({id, coordinates}) => ({
    type: "Feature",
    properties: {id},
    geometry: {type: "LineString", coordinates},
  })),
})

export const SportNewTracksMapLayer = ({
  id,
  tracks,
  activityMonths,
  monthIndex,
}) => {
  const data = useMemo(() => toFeatureCollection(tracks), [tracks])

  useMonthFeatureStates(
    id,
    activityMonths.idsByMonth,
    monthIndex,
    activityMonths.getState
  )

  return (
    <>
      <Source id={id} type="geojson" data={data} promoteId="id" />
      <Layer
        id={id}
        type="line"
        source={id}
        layout={TRACK_LAYOUT}
        paint={NEW_TRACKS_PAINT}
        beforeId={BEFORE}
      />
      <Layer
        id={`${id}_hit`}
        type="line"
        source={id}
        paint={NEW_TRACKS_HIT_PAINT}
        beforeId={BEFORE}
      />
    </>
  )
}

const NEW_TRACKS_PAINT = {
  "line-color": NEW_COLOR,
  "line-width": ["case", isStatus("new"), 1.5, 0],
}

const NEW_TRACKS_HIT_PAINT = {
  "line-width": ["case", isStatus("new"), 10, 0],
  "line-opacity": 0,
}

// Uncut tracks (see `tracks.json`)
export const SportTracksMapLayer = ({id, tracks}) => {
  const data = useMemo(() => toFeatureCollection(tracks), [tracks])

  return (
    <>
      <Source id={id} type="geojson" data={data} />
      <Layer
        id={id}
        type="line"
        source={id}
        layout={TRACK_LAYOUT}
        paint={SELECTED_PAINT}
        beforeId={BEFORE}
      />
    </>
  )
}

const SELECTED_PAINT = {"line-color": SELECTED_COLOR, "line-width": 4}

const TRACK_LAYOUT = {"line-join": "round", "line-cap": "round"}
