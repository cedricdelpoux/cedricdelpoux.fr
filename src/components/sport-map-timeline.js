"use client"

import {useCallback, useEffect, useMemo, useState} from "react"

import {useJson} from "../hooks/use-json"
import {BASEMAP_FLAVOR} from "../utils/basemap"
import {getMonthlyTiles} from "../utils/tiles-timeline"
import {MapPlayControl} from "./map-play-control"
import {MapTimeline} from "./map-timeline"
import {SportTilesMap} from "./sport-tiles-map"
import {View} from "./view"

const STEP_DURATION_MS = 500

const EMPTY = []

const MAP_CLASS_NAME = "h-[75svh] s:aspect-[20/10] s:h-auto"

export const SportMapTimeline = ({yearMonths}) => {
  // Parsing waits for the basemap so it does not delay it
  const [isBasemapLoaded, setIsBasemapLoaded] = useState(false)
  const activities = useJson("/map-activities.json", isBasemapLoaded)
  const tilesTimeline = useJson("/tiles-timeline.json", isBasemapLoaded)
  const monthly = useMemo(
    () => tilesTimeline && getMonthlyTiles(tilesTimeline),
    [tilesTimeline]
  )

  const lastIndex = Math.max(0, yearMonths.length - 1)
  const [monthIndex, setMonthIndex] = useState(lastIndex)
  const [isPlaying, setIsPlaying] = useState(false)
  // The basemap needs `window`
  const [isMounted, setIsMounted] = useState(false)
  const [timelineElement, setTimelineElement] = useState(null)

  useEffect(() => setIsMounted(true), [])

  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(
      () => setMonthIndex((index) => Math.min(index + 1, lastIndex)),
      STEP_DURATION_MS
    )

    return () => clearInterval(interval)
  }, [isPlaying, lastIndex])

  useEffect(() => {
    if (isPlaying && monthIndex >= lastIndex) setIsPlaying(false)
  }, [isPlaying, monthIndex, lastIndex])

  const togglePlaying = () => {
    if (!isPlaying && monthIndex >= lastIndex) setMonthIndex(0)
    setIsPlaying(!isPlaying)
  }

  const handleIndexChange = useCallback((index) => {
    setIsPlaying(false)
    setMonthIndex(index)
  }, [])

  const isDataLoaded = !!(activities && monthly)
  const map = isMounted ? (
    <SportTilesMap
      activities={activities || EMPTY}
      monthly={monthly || EMPTY}
      monthIndex={monthIndex}
      showActivities={isDataLoaded}
      showTiles={isDataLoaded}
      withControls
      fullscreenContainer={timelineElement}
      onBasemapLoad={() => setIsBasemapLoaded(true)}
      controls={
        yearMonths.length > 1 && (
          <MapPlayControl isPlaying={isPlaying} onClick={togglePlaying} />
        )
      }
      initialZoomWidth={1000}
      className={MAP_CLASS_NAME}
    />
  ) : (
    <View
      className={MAP_CLASS_NAME}
      style={{backgroundColor: BASEMAP_FLAVOR.background}}
    />
  )

  return yearMonths.length > 0 ? (
    <MapTimeline
      yearMonths={yearMonths}
      index={monthIndex}
      onIndexChange={handleIndexChange}
      containerRef={setTimelineElement}
    >
      {map}
    </MapTimeline>
  ) : (
    map
  )
}
