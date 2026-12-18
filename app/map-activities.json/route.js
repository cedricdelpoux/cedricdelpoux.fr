import {formatActivityDate, getMapActivities} from "../../src/sources/strava"

export const dynamic = "force-static"

// Out of the page props, which would carry the declutter of every activity
export const GET = async () =>
  Response.json(
    (await getMapActivities())
      .sort((a, b) => b.start_date.localeCompare(a.start_date))
      .map((activity) => ({
        id: activity.id,
        type: activity.type,
        start_date: formatActivityDate(activity.start_date),
        distance: activity.distance,
        total_elevation_gain: activity.total_elevation_gain,
        visibility: activity.visibility,
        date_year_month: activity.date_year_month,
        hasTiles: activity.tiles?.length > 0,
        declutter: activity.declutter,
      }))
  )
