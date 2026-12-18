"use client"

import {cloneElement, useState} from "react"
import CalendarHeatmap from "react-calendar-heatmap"

import {generateColorsRange, getColorFromRange} from "../utils/colors"
import {metersToKilometers} from "../utils/convertors"
import {Grid} from "./grid"
import {PaperActivity} from "./paper-activity"
import {Sidebar} from "./sidebar"
import {View} from "./view"

const COLORS = ["#5ddb95", "#4794e6"]

const getTitle = (day) =>
  day ? `${day.date}: ${metersToKilometers(day.distance)} km` : ""

export const SportHeatmapCalendar = ({year, days}) => {
  const [activeDay, setActiveDay] = useState(null)
  const colorsRange = generateColorsRange({
    colors: COLORS,
    min: 0,
    max: Math.max(...days.map((day) => day.distance)),
  })

  return (
    <View className="my-2">
      <CalendarHeatmap
        startDate={new Date(year, 0, 1)}
        endDate={new Date(year, 11, 31)}
        values={days}
        gutterSize={2}
        showWeekdayLabels={false}
        titleForValue={getTitle}
        onClick={(day) => day && setActiveDay(day)}
        transformDayElement={(element, day) =>
          day
            ? cloneElement(element, {
                style: {fill: getColorFromRange(colorsRange, day.distance)},
              })
            : element
        }
      />
      <Sidebar
        isOpen={Boolean(activeDay)}
        onClose={() => setActiveDay(null)}
        className="w-screen m:w-[75vw]"
      >
        {activeDay && (
          <Grid>
            {activeDay.activities.map((activity) => (
              <PaperActivity key={activity.id} {...activity} />
            ))}
          </Grid>
        )}
      </Sidebar>
    </View>
  )
}
