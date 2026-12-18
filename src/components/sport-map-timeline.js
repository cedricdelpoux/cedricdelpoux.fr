"use client"

import {useCallback, useEffect, useMemo, useState} from "react"

import {useJson} from "../hooks/use-json"
import {getMonthlyTiles} from "../utils/tiles-timeline"
import {MapPlayControl} from "./map-play-control"
import {MapTimeline} from "./map-timeline"
import {SportTilesMap} from "./sport-tiles-map"
import {View} from "./view"

const STEP_DURATION_MS = 500

const MAP_CLASS_NAME = "h-[75svh] s:aspect-[20/10] s:h-auto"

export const SportMapTimeline = ({yearMonths}) => {
  const activities = useJson("/map-activities.json")
  const tilesTimeline = useJson("/tiles-timeline.json")
  const monthly = useMemo(
    () => tilesTimeline && getMonthlyTiles(tilesTimeline),
    [tilesTimeline]
  )

  const lastIndex = Math.max(0, yearMonths.length - 1)
  const [monthIndex, setMonthIndex] = useState(lastIndex)
  const [isPlaying, setIsPlaying] = useState(false)
  const [timelineElement, setTimelineElement] = useState(null)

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

  const map =
    activities && monthly ? (
      <SportTilesMap
        activities={activities}
        monthly={monthly}
        monthIndex={monthIndex}
        showActivities
        showTiles
        withControls
        fullscreenContainer={timelineElement}
        controls={
          yearMonths.length > 1 && (
            <MapPlayControl isPlaying={isPlaying} onClick={togglePlaying} />
          )
        }
        initialZoomWidth={1000}
        className={MAP_CLASS_NAME}
      />
    ) : (
      <View className={MAP_CLASS_NAME} />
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
