import polyline from "@mapbox/polyline"
import geocoder from "city-reverse-geocoder"
import {getActivities, getAthlete} from "next-strava/activities"
import {getDeclutters} from "next-strava-declutter/declutter"
import {getActivityTiles, getAthleteTiles} from "next-strava-tiles/tiles"

import {isMapActivity} from "../config/strava-declutter.js"
import {getMonthlyTiles} from "../utils/tiles-timeline.js"

const ACTIVITIES_TYPES = ["Run", "Ride"]

const toKebabCase = (str) =>
  str &&
  str
    .match(/[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+/g)
    .map((x) => x.toLowerCase())
    .join("-")

const twoDigit = (number) => String(number).padStart(2, "0")

const countriesFix = {
  "Bosnia And Herzegowina": "bosnia",
  Israel: "jordan",
  Reunion: "france",
}

const extendActivity = (activity) => {
  const extended = {...activity}

  if (activity.start_latlng) {
    const [latitude, longitude] = activity.start_latlng
    const {city, country} = geocoder(latitude, longitude)[0]

    extended.city = city
    extended.country = countriesFix[country] || toKebabCase(country)
  }

  if (activity.map?.summary_polyline) {
    extended.map = {
      ...activity.map,
      geoJSON: polyline.toGeoJSON(activity.map.summary_polyline),
    }
  }

  const date = new Date(activity.start_date)
  const month = twoDigit(date.getMonth() + 1)

  extended.date_year = date.getFullYear()
  extended.date_month = month
  extended.date_year_month = `${extended.date_year}-${month}`
  extended.date_day = twoDigit(date.getDate())

  return extended
}

const sortByPopularity = (a, b) => b.count - a.count

const getActivitiesCounts = (activities) => {
  const types = {}
  const cities = {}
  const countries = {}

  ACTIVITIES_TYPES.forEach((type) => {
    types[type] = 0
    cities[type] = []
    countries[type] = []
  })

  activities
    .filter(
      (activity) =>
        ACTIVITIES_TYPES.includes(activity.type) &&
        activity.map?.summary_polyline
    )
    .forEach((activity) => {
      const [latitude, longitude] = activity.start_latlng
      const nearest = geocoder(latitude, longitude)[0]
      const country = countries[activity.type].find(
        ({name}) => name === nearest.country
      )
      const city = cities[activity.type].find(({name}) => name === nearest.city)

      if (country) {
        country.count++
      } else {
        countries[activity.type].push({name: nearest.country, count: 1})
      }

      if (city) {
        city.count++
      } else {
        cities[activity.type].push({
          name: nearest.city,
          country: nearest.country,
          latitude: nearest.latitude,
          longitude: nearest.longitude,
          count: 1,
        })
      }

      types[activity.type]++
    })

  ACTIVITIES_TYPES.forEach((type) => {
    cities[type].sort(sortByPopularity)
    countries[type].sort(sortByPopularity)
  })

  return {types, cities, countries}
}

// The geocoding runs once per process, the pages share the result
let loading

const load = () => {
  loading ??= (async () => {
    const [stored, athlete, declutters] = await Promise.all([
      // The pages draw the polylines, the full streams are for stravart
      getActivities({streams: []}),
      getAthlete(),
      getDeclutters(),
    ])

    return {
      activities: stored.map(extendActivity),
      athlete: {...athlete, activitiesCounts: getActivitiesCounts(stored)},
      declutters,
    }
  })()

  return loading
}

export const getStravaActivities = async (filter = () => true) =>
  (await load()).activities.filter(filter)

// Photo dates are camera local times, like start_date_local (written with a Z)
export const getActivityAt = async (date) =>
  (await load()).activities.find((activity) => {
    const start = new Date(activity.start_date_local).getTime()

    return start <= date && date <= start + activity.elapsed_time * 1000
  })

export const getYearReviewActivities = async (year) =>
  (
    await getStravaActivities(
      (activity) =>
        String(activity.date_year) === String(year) &&
        isMapActivity(activity) &&
        activity.map?.summary_polyline
    )
  ).sort((a, b) => b.start_date.localeCompare(a.start_date))

export const getStravaAthlete = async () => (await load()).athlete

export const getMapActivities = async () => {
  const {activities, declutters} = await load()
  const mapActivities = activities.filter(
    (activity) => isMapActivity(activity) && activity.coordinates?.length > 1
  )

  return Promise.all(
    mapActivities.map(async (activity) => ({
      ...activity,
      tiles: await getActivityTiles(activity.id),
      declutter: declutters[activity.id] ?? null,
    }))
  )
}

// The monthly parts repeat every tile covered so far, tens of megabytes in a
// page: only the new ones are kept, the browser sums them up
export const getTilesTimeline = async () => {
  const athleteTiles = await getAthleteTiles()

  return (athleteTiles?.monthly || []).map(({yearMonth, parts}) => ({
    yearMonth,
    square: parts.squareSize > 0 ? parts.squareBorder : null,
    new: parts.new,
  }))
}

// `squareGain` is empty until strava-tiles computes it
export const getTilesGains = async () => {
  const athleteTiles = await getAthleteTiles()

  return Object.fromEntries(
    (athleteTiles?.monthly || [])
      .filter(({parts}) => parts.squareGain?.length > 0)
      .map(({yearMonth, parts}) => [yearMonth, parts.squareGain])
  )
}

export const getTilesYearMonths = async () =>
  getMonthlyTiles(await getTilesTimeline()).map(({yearMonth}) => yearMonth)

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "2-digit",
})

export const formatActivityDate = (date) => dateFormat.format(new Date(date))

export const getPublicActivities = async (types = ["Run", "Ride"]) =>
  (
    await getStravaActivities(
      (activity) =>
        types.includes(activity.type) &&
        activity.map?.summary_polyline &&
        activity.visibility === "everyone"
    )
  ).sort((a, b) => b.start_date.localeCompare(a.start_date))

export const toActivityCard = ({
  id,
  name,
  type,
  start_date,
  distance,
  average_speed,
  total_elevation_gain,
  map,
}) => ({
  id,
  name,
  type,
  start_date: formatActivityDate(start_date),
  distance,
  average_speed,
  total_elevation_gain,
  map: {summary_polyline: map.summary_polyline},
})

// Without the tracks, which would weigh on the page
export const getSportStatsActivities = async (filter = () => true) =>
  (
    await getStravaActivities(({type}) =>
      ["Run", "Ride", "VirtualRide"].includes(type)
    )
  )
    .map((activity) => ({
      id: activity.id,
      type: activity.type,
      start_date: dateFormat.format(new Date(activity.start_date)),
      date_year: activity.date_year,
      date_month: activity.date_month,
      date_year_month: activity.date_year_month,
      date_day: activity.date_day,
      moving_time: activity.moving_time,
      elapsed_time: activity.elapsed_time,
      distance: activity.distance,
      total_elevation_gain: activity.total_elevation_gain,
      visibility: activity.visibility,
    }))
    .reverse()
    .filter(filter)
