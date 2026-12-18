import getDaysInMonth from "date-fns/getDaysInMonth"
import parse from "date-fns/parse"

import {groupBySport} from "../hooks/use-sport-stats"
import {getSportStatsActivities} from "../sources/strava"
import {SportStatsChart} from "./sport-stats-chart"
import {SportStatsTotals} from "./sport-stats-totals"

export const SportStatsMonth = async ({month}) => {
  const activities = await getSportStatsActivities(
    (activity) => activity.date_year_month === month
  )

  if (activities.length === 0) return null

  const days = Array.from(
    {length: getDaysInMonth(new Date(month))},
    (_, i) => i + 1
  )
  const chartData = days.map((day) => {
    const dayActivities = activities.filter(
      (activity) => Number(activity.date_day) === day
    )

    return {
      data:
        dayActivities.length > 0
          ? {group: groupBySport(dayActivities)}
          : undefined,
      date: parse(month + "-" + day, "yyyy-MM-dd", new Date()),
    }
  })

  return (
    <>
      <SportStatsTotals totals={groupBySport(activities)} />
      <SportStatsChart
        data={chartData}
        xDateOptions={{day: "numeric"}}
        tooltipDateOptions={{day: "numeric", year: "numeric", month: "long"}}
      />
    </>
  )
}
