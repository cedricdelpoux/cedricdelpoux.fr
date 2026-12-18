import {evaluate} from "@mdx-js/mdx"
import remarkGfm from "remark-gfm"
import remarkUnwrapImages from "remark-unwrap-images"
import remarkStrava, {consoleLogger} from "remark-strava"
import remarkYoutube from "remark-youtube-embed"
import * as runtime from "react/jsx-runtime"

import {mdxComponents} from "./mdx-components"

// Shared by the documents, so an activity is fetched once per build
const activitiesCache = new Map()

// Not PascalCase: the tag would need a capitalized component
const renderActivity = (activity) => {
  const startDate = new Date(activity.start_date).toLocaleDateString("fr-fr", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
  const photo = activity.photos?.primary?.urls["600"] || null

  return `
    <strava
      id="${activity.id}"
      average_speed="${activity.average_speed}"
      calories="${activity.calories}"
      comment_count="${activity.comment_count}"
      distance="${activity.distance}"
      elapsed_time="${activity.elapsed_time}"
      kudos_count="${activity.kudos_count}"
      moving_time="${activity.moving_time}"
      name="${activity.name}"
      photo="${photo}"
      photo_count="${activity.photo_count}"
      polyline="${activity.map?.summary_polyline}"
      start_date="${startDate}"
      suffer_score="${activity.suffer_score}"
      total_elevation_gain="${activity.total_elevation_gain}"
      type="${activity.type}"
    />
  `
}

const stravaOptions = {
  debug: Boolean(process.env.STRAVA_DEBUG),
  logger: consoleLogger,
  storeDir: ".strava",
  stravaClientId: process.env.STRAVA_CLIENT_ID,
  stravaClientSecret: process.env.STRAVA_CLIENT_SECRET,
  stravaToken: process.env.STRAVA_TOKEN,
  cache: {
    get: async (key) => activitiesCache.get(key),
    set: async (key, value) => activitiesCache.set(key, value),
  },
  output: "mdx",
  render: renderActivity,
}

export const Mdx = async ({source}) => {
  const {default: Content} = await evaluate(source, {
    ...runtime,
    remarkPlugins: [
      remarkGfm,
      remarkUnwrapImages,
      [remarkStrava, stravaOptions],
      [remarkYoutube, {output: "mdx"}],
    ],
  })

  return <Content components={mdxComponents} />
}
