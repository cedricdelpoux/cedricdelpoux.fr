import {getPublicActivities, toActivityCard} from "../sources/strava"
import {SportHeatmapCalendar} from "./sport-heatmap-calendar"

export const SportHeatmap = async ({year}) => {
  const activities = await getPublicActivities()
  const days = {}

  for (const activity of activities) {
    const date = activity.start_date.slice(0, 10)

    if (!date.startsWith(String(year))) continue

    days[date] ??= {date, distance: 0, activities: []}
    days[date].distance += activity.distance
    days[date].activities.push(toActivityCard(activity))
  }

  if (Object.keys(days).length === 0) return null

  return <SportHeatmapCalendar year={Number(year)} days={Object.values(days)} />
}
