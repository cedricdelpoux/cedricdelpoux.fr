import {getDocuments} from "next-google-docs/documents"
import {declutter} from "strava-declutter"

import {getYearReview} from "../utils/year-review"
import {getActivityImageUrl} from "./activity-images"
import {formatActivityDate, getYearReviewActivities} from "./strava"

export const getYearReviewYears = async () =>
  [
    ...new Set(
      (await getDocuments())
        .map(({slug}) => getYearReview(slug))
        .filter(Boolean)
    ),
  ].sort()

// Declutters each month on its own, so a loop of the month has no gap
// (next-strava-declutter only stores the one of the whole history)
const getMonthDeclutters = (activities) => {
  const months = Map.groupBy(
    activities.filter((activity) => activity.coordinates?.length > 1),
    (activity) => activity.date_year_month
  )

  return new Map(
    [...months.values()].flatMap((monthActivities) => [
      ...declutter(monthActivities),
    ])
  )
}

const toPhoto = ({unique_id: id, urls}) => ({id, url: urls?.["1800"]})

const yearsActivities = new Map()

export const getYearActivities = (year) => {
  if (!yearsActivities.has(year)) {
    yearsActivities.set(
      year,
      (async () => {
        const activities = await getYearReviewActivities(year)
        const declutters = getMonthDeclutters(activities)

        return Promise.all(
          activities.map(async (activity) => ({
            id: activity.id,
            name: activity.name,
            type: activity.type,
            start_date: formatActivityDate(activity.start_date),
            distance: activity.distance,
            moving_time: activity.moving_time,
            average_speed: activity.average_speed,
            total_elevation_gain: activity.total_elevation_gain,
            map: {summary_polyline: activity.map.summary_polyline},
            date_year_month: activity.date_year_month,
            card: await getActivityImageUrl(activity.id),
            // Without fetched photos, Strava stores a summary object
            photos: (Array.isArray(activity.photos) ? activity.photos : [])
              .filter((photo) => photo.urls?.["1800"])
              .map(toPhoto),
            declutter: declutters.get(activity.id) ?? null,
          }))
        )
      })()
    )
  }

  return yearsActivities.get(year)
}
