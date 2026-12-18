"use client"

import {faMapLocationDot} from "@fortawesome/pro-light-svg-icons"
import {useEffect, useMemo, useState} from "react"
import {FormattedMessage} from "react-intl"

import {colors} from "../config/theme"
import {useJson} from "../hooks/use-json"
import {getMonthlyTiles} from "../utils/tiles-timeline"
import {Button} from "./button"
import {Link} from "./link"
import {MapTimeline} from "./map-timeline"
import {Paper} from "./paper"
import {SportTilesMap} from "./sport-tiles-map"
import {Text} from "./text"
import {View} from "./view"

const toKm = (x) => Math.ceil(x * 1.609344)
// Earlier years are mostly empty tiles, so the loop starts here
const TILES_START_MONTH = "2019-01"
const STEP_DURATION_MS = 500

const TilesLegend = ({color, bordered = false, children}) => (
  <View className="flex-row items-center gap-1">
    <View
      className="size-[14px] shrink-0 rounded-[2px]"
      style={{
        border: `${bordered ? 2 : 1}px solid ${color}`,
        background: bordered ? "transparent" : `${color}80`,
      }}
    />
    <Text className="text-1">{children}</Text>
  </View>
)

export const HomeTiles = ({allYearMonths, moreHref}) => {
  const tilesTimeline = useJson("/tiles-timeline.json")
  const allMonthly = useMemo(
    () => tilesTimeline && getMonthlyTiles(tilesTimeline),
    [tilesTimeline]
  )
  const startIndex = useMemo(() => {
    const index = allYearMonths.findIndex(
      (yearMonth) => yearMonth >= TILES_START_MONTH
    )

    return index === -1 ? allYearMonths.length : index
  }, [allYearMonths])
  const yearMonths = useMemo(
    () => allYearMonths.slice(startIndex),
    [allYearMonths, startIndex]
  )
  // A decorative strip, not a player: it advances on a timer
  const [monthIndex, setMonthIndex] = useState(0)

  useEffect(() => {
    if (yearMonths.length === 0) return

    const interval = setInterval(() => {
      setMonthIndex((index) => (index < yearMonths.length - 1 ? index + 1 : 0))
    }, STEP_DURATION_MS)

    return () => clearInterval(interval)
  }, [yearMonths])

  const month = allMonthly?.[startIndex + monthIndex]

  return (
    <MapTimeline yearMonths={yearMonths} index={monthIndex}>
      <View className="relative aspect-[10/16] w-full overflow-hidden rounded-2 s:aspect-[16/10]">
        {allMonthly && (
          <SportTilesMap
            monthly={allMonthly}
            monthIndex={startIndex + monthIndex}
            showTiles
            initialZoom={6.5}
            initialZoomWidth={900}
          />
        )}
        {month && (
          <Paper className="absolute bottom-1 left-1 hidden gap-1 p-2 whitespace-nowrap s:bottom-2 s:left-2 s:flex">
            <TilesLegend color={colors.secondary}>
              <FormattedMessage
                id="home.tiles.count"
                values={{count: month.count}}
              />
            </TilesLegend>
            <TilesLegend color={colors.primary}>
              <FormattedMessage
                id="home.tiles.new"
                values={{count: month.new.length}}
              />
            </TilesLegend>
            <TilesLegend color={colors.primary} bordered>
              <FormattedMessage
                id="home.tiles.square"
                values={{
                  size: month.square?.size || 0,
                  km: toKm(month.square?.size || 0),
                }}
              />
            </TilesLegend>
          </Paper>
        )}
        <Button
          as={Link}
          to={moreHref}
          icon={faMapLocationDot}
          text={<FormattedMessage id="actions.see-more" />}
          className="absolute right-1 bottom-1 s:right-2 s:bottom-2"
        />
      </View>
    </MapTimeline>
  )
}
