"use client"

import {useEffect, useMemo, useRef, useState} from "react"
import scrollama from "scrollama"

import {useJson} from "../hooks/use-json"
import {useScrollGuard} from "../hooks/use-scroll-guard"
import {getStoryStepOffset} from "../utils/story-offset"
import {getMonthlyTiles} from "../utils/tiles-timeline"
import {MapTimeline} from "./map-timeline"
import {SportTilesMap} from "./sport-tiles-map"
import {View} from "./view"

const MONTHS = [
  "janvier",
  "fevrier",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "aout",
  "septembre",
  "octobre",
  "novembre",
  "decembre",
]

const getMonthNumber = (heading) =>
  MONTHS.indexOf(
    heading.textContent
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
  ) + 1

// The map height of `StoryLayout`, less the timeline ruler
const MAP_CLASS_NAME =
  "h-[calc(35vh-30px)] s:h-[calc(40vh-30px)] m:h-[calc(100vh-30px)] rounded-none"
const SCROLL_GUARD_MS = 1500

const getMonthHeadings = () =>
  Array.from(document.getElementsByTagName("h3")).filter(getMonthNumber)

export const SportYearMap = ({year, yearMonths}) => {
  const timeline = useJson("/tiles-timeline.json")
  const gains = useJson("/tiles-gains.json")
  const activities = useJson(`/year-activities/${year}`)
  const monthly = useMemo(
    () =>
      timeline &&
      gains &&
      getMonthlyTiles(timeline).map((month) => ({
        ...month,
        squareGain: gains[month.yearMonth] || [],
      })),
    [timeline, gains]
  )

  const startIndex = Math.max(yearMonths.indexOf(`${year}-01`) - 1, 0)
  const yearIndexes = useMemo(
    () =>
      yearMonths
        .map((yearMonth, index) => (yearMonth.startsWith(year) ? index : -1))
        .filter((index) => index !== -1),
    [year, yearMonths]
  )
  const timelineYearMonths = useMemo(
    () => yearIndexes.map((index) => yearMonths[index]),
    [yearIndexes, yearMonths]
  )

  const [monthIndex, setMonthIndex] = useState(startIndex)
  const scrollGuard = useScrollGuard(SCROLL_GUARD_MS)
  const isDragging = useRef(false)

  useEffect(() => {
    const endDrag = () => {
      isDragging.current = false
    }

    window.addEventListener("pointerup", endDrag)
    window.addEventListener("pointercancel", endDrag)

    return () => {
      window.removeEventListener("pointerup", endDrag)
      window.removeEventListener("pointercancel", endDrag)
    }
  }, [])

  useEffect(() => {
    const headings = getMonthHeadings()
    const offset = getStoryStepOffset(window.innerWidth)

    // The last heading above the trigger line, whatever step events came
    const syncMonth = () => {
      if (isDragging.current || scrollGuard.isActive.current) return

      const heading = headings
        .filter(
          (candidate) =>
            candidate.getBoundingClientRect().top <= window.innerHeight * offset
        )
        .at(-1)
      const index = heading
        ? yearMonths.indexOf(
            `${year}-${String(getMonthNumber(heading)).padStart(2, "0")}`
          )
        : startIndex

      setMonthIndex(index === -1 ? yearMonths.length - 1 : index)
    }

    const scroller = scrollama()
      .setup({step: headings, offset})
      .onStepEnter(syncMonth)
    const handleLayout = () => {
      scroller.resize()
      syncMonth()
    }
    const resizeObserver = new ResizeObserver(handleLayout)

    syncMonth()
    resizeObserver.observe(document.body)
    window.addEventListener("load", handleLayout)
    window.addEventListener("scrollend", syncMonth)

    return () => {
      scroller.destroy()
      resizeObserver.disconnect()
      window.removeEventListener("load", handleLayout)
      window.removeEventListener("scrollend", syncMonth)
    }
  }, [year, yearMonths, startIndex, scrollGuard])

  const scrollToMonth = (timelineIndex) => {
    const month = Number(timelineYearMonths[timelineIndex].slice(-2))

    scrollGuard.start()
    setMonthIndex(yearIndexes[timelineIndex])
    getMonthHeadings()
      .find((heading) => getMonthNumber(heading) === month)
      ?.scrollIntoView({behavior: "smooth"})
  }

  const startDrag = (event) => {
    if (event.target.type !== "range") return

    isDragging.current = true
    scrollGuard.stop()
    window.scrollTo({top: window.scrollY, behavior: "instant"})
  }

  return (
    <View onPointerDownCapture={startDrag}>
      <MapTimeline
        yearMonths={timelineYearMonths}
        index={Math.max(yearIndexes.indexOf(monthIndex), 0)}
        onIndexChange={scrollToMonth}
      >
        {monthly && activities ? (
          <SportTilesMap
            activities={activities}
            monthly={monthly}
            monthIndex={monthIndex}
            showMonthTracks
            showTiles
            withNavigation
            showGains
            fitMonth
            className={MAP_CLASS_NAME}
          />
        ) : (
          <View className={MAP_CLASS_NAME} />
        )}
      </MapTimeline>
    </View>
  )
}
