"use client"

import {memo, useCallback, useEffect, useMemo, useRef, useState} from "react"
import {useIntl} from "react-intl"

import {cn} from "../utils/cn"
import {Text} from "./text"
import {View} from "./view"

const TRACK_HEIGHT = 6
const THUMB_SIZE = 18
const RULER_HEIGHT = 30
const TOOLTIP_GAP = 6

// The most year labels the ruler shows on each breakpoint before they overlap
const MAX_YEAR_LABELS = {_: 8, s: 12}

const noop = () => {}

const thumbRatio = (index, max) => (max > 0 ? index / max : 1)

// The thumb never overflows the input, so its center runs from half a thumb to the end minus half a thumb
const thumbCenter = (index, max) =>
  `calc(${THUMB_SIZE / 2}px + (100% - ${THUMB_SIZE}px) * ${thumbRatio(
    index,
    max
  )})`

const Ruler = memo(({yearMonths}) => {
  const max = yearMonths.length - 1
  const yearsCount = yearMonths.filter((yearMonth) =>
    yearMonth.endsWith("-01")
  ).length
  const yearSteps = {
    _: Math.ceil(yearsCount / MAX_YEAR_LABELS._),
    s: Math.ceil(yearsCount / MAX_YEAR_LABELS.s),
  }

  return (
    <View
      aria-hidden
      className="pointer-events-none relative"
      style={{height: RULER_HEIGHT}}
    >
      {yearMonths.map((yearMonth, index) => {
        const [year, month] = yearMonth.split("-")
        const isYear = month === "01"

        return (
          <View
            key={yearMonth}
            className="absolute bottom-0 -translate-x-1/2 items-center"
            style={{left: thumbCenter(index, max)}}
          >
            {isYear && (
              <Text
                className={cn(
                  "text-1 leading-[1.6] font-bold whitespace-nowrap m:block",
                  year % yearSteps._ === 0 ? "block" : "hidden",
                  year % yearSteps.s === 0 ? "s:block" : "s:hidden"
                )}
              >
                {year}
              </Text>
            )}
            <View
              className={cn(
                "w-px bg-text",
                isYear ? "h-[10px] opacity-80" : "h-[4px] opacity-30"
              )}
            />
          </View>
        )
      })}
    </View>
  )
})

// Draggable only when `onIndexChange` is given, which a drag calls once the thumb is released
export const MapTimeline = ({
  yearMonths,
  index: committedIndex,
  onIndexChange,
  children,
  className,
  containerRef,
}) => {
  const intl = useIntl()
  const max = yearMonths.length - 1
  const isInteractive = Boolean(onIndexChange)

  const [draggedIndex, setDraggedIndex] = useState(null)
  const index = draggedIndex ?? committedIndex
  const isDragging = useRef(false)
  const draggedIndexRef = useRef(null)
  draggedIndexRef.current = draggedIndex

  // The pointer is often released outside of the input
  const endDrag = useCallback(() => {
    if (!isDragging.current) return

    isDragging.current = false
    if (draggedIndexRef.current !== null) {
      onIndexChange(draggedIndexRef.current)
    }
    setDraggedIndex(null)
  }, [onIndexChange])

  useEffect(() => {
    window.addEventListener("pointerup", endDrag)
    window.addEventListener("pointercancel", endDrag)

    return () => {
      window.removeEventListener("pointerup", endDrag)
      window.removeEventListener("pointercancel", endDrag)
    }
  }, [endDrag])

  const handleChange = (event) => {
    const value = Number(event.target.value)

    if (isDragging.current) {
      setDraggedIndex(value)
    } else {
      onIndexChange(value)
    }
  }

  const label = useMemo(
    () =>
      yearMonths[index]
        ? new Date(`${yearMonths[index]}-01`).toLocaleDateString(intl.locale, {
            month: "long",
            year: "numeric",
          })
        : "",
    [yearMonths, index, intl.locale]
  )

  return (
    <View className={cn("self-stretch", className)}>
      <Ruler yearMonths={yearMonths} />
      <View ref={containerRef} className="map-timeline relative">
        {/* Clipped to the map's rounded corners, the track follows them */}
        <View className="relative overflow-hidden rounded-2 [&_.maplibregl-ctrl-top-left]:top-[36px] [&_.maplibregl-ctrl-top-right]:top-[36px]">
          {children}
          {/* `View` animates its background, the fill would lag behind the
              thumb while dragging */}
          <View
            className="pointer-events-none absolute inset-x-0 top-0 z-1 bg-no-repeat transition-none"
            style={{
              height: TRACK_HEIGHT,
              backgroundImage:
                "var(--gradient), linear-gradient(var(--background-light), var(--background-light))",
              backgroundSize: `${thumbCenter(index, max)} 100%, 100% 100%`,
            }}
          />
        </View>
        <View
          as="input"
          type="range"
          className={cn(
            "map-timeline-range absolute left-0 z-1 m-0 w-full appearance-none bg-transparent outline-none",
            isInteractive
              ? "cursor-pointer"
              : "pointer-events-none cursor-default"
          )}
          data-interactive={isInteractive ? "" : undefined}
          style={{
            top: TRACK_HEIGHT / 2 - THUMB_SIZE / 2,
            height: THUMB_SIZE,
          }}
          aria-label={label}
          min={0}
          max={max}
          step={1}
          value={index}
          readOnly={!isInteractive}
          tabIndex={isInteractive ? undefined : -1}
          onChange={isInteractive ? handleChange : noop}
          onPointerDown={
            isInteractive
              ? () => {
                  isDragging.current = true
                }
              : undefined
          }
        />
        <Text
          aria-hidden
          className="pointer-events-none absolute z-1 rounded-1 bg-background px-1 text-1 leading-[1.8] font-bold whitespace-nowrap shadow-box transition-none first-letter:uppercase"
          style={{
            top: TRACK_HEIGHT / 2 + THUMB_SIZE / 2 + TOOLTIP_GAP,
            left: thumbCenter(index, max),
            transform: `translateX(${-100 * thumbRatio(index, max)}%)`,
          }}
        >
          {label}
        </Text>
      </View>
    </View>
  )
}
