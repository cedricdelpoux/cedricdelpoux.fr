import parse from "date-fns/parse"

import {groupBySport} from "../hooks/use-sport-stats"
import {getSportStatsActivities} from "../sources/strava"
import {SportStatsChart} from "./sport-stats-chart"
import {SportStatsTotals} from "./sport-stats-totals"

export const SportStatsYear = async ({year}) => {
  const activities = await getSportStatsActivities(
    (activity) => String(activity.date_year) === String(year)
  )

  if (activities.length === 0) return null

  const months = Array.from({length: 12}, (_, i) => i + 1)
  const chartData = months.map((month) => {
    const monthActivities = activities.filter(
      (activity) => Number(activity.date_month) === month
    )

    return {
      data:
        monthActivities.length > 0
          ? {group: groupBySport(monthActivities)}
          : undefined,
      date: parse(year + "-" + month, "yyyy-MM", new Date()),
    }
  })

  return (
    <>
      <SportStatsTotals totals={groupBySport(activities)} />
      <SportStatsChart
        data={chartData}
        xDateOptions={{month: "short"}}
        tooltipDateOptions={{year: "numeric", month: "long"}}
      />
    </>
  )
}
