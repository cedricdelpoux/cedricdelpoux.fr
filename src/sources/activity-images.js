import {mkdir, readFile, writeFile} from "node:fs/promises"
import {existsSync} from "node:fs"
import {dirname, join, resolve} from "node:path"

import {getActivityTiles} from "next-strava-tiles/tiles"
import {getActivityImages, renderActivityImage} from "strava-tiles/images"

import {mapColors, mapHatches} from "../config/map-colors"
import {getStravaActivities, getYearReviewActivities} from "./strava"

const IMAGES_DIR = ".activity-images"
const BACKGROUND_TILES_DIR = `${IMAGES_DIR}/background-tiles`

const STYLE = {
  covered: mapColors.imageCovered,
  added: mapColors.yearAdded,
  track: mapColors.track,
  trackWidth: 2.5,
  square: mapColors.squareGain,
  squareStripeWidth: mapHatches.squareGain.stripeWidth,
  squareStripeGap: mapHatches.squareGain.stripeGap,
  squareOpacity: mapHatches.squareGain.opacity,
  clustered: mapColors.clusterGain,
  clusterStripeWidth: mapHatches.clusterGain.stripeWidth,
  clusterStripeGap: mapHatches.clusterGain.stripeGap,
  clusterOpacity: mapHatches.clusterGain.opacity,
}

const getTileUrl = ({z, x, y}) =>
  `https://api.mapbox.com/styles/v1/mapbox/light-v11/tiles/256/${z}/${x}/${y}@2x?access_token=${process.env.NEXT_PUBLIC_MAPBOX_TOKEN}`

let hasWarned = false

// strava-tiles only has `sharp` as an optional peer dependency
const canRenderActivityImages = async () => {
  const isInstalled = existsSync(join(process.cwd(), "node_modules/sharp"))

  if (!isInstalled && !hasWarned) {
    hasWarned = true
    console.warn("activity images: sharp is not installed, none is drawn")
  }

  return isInstalled
}

export const getActivityImageUrl = async (id) =>
  (await canRenderActivityImages()) ? `/activity-images/${id}` : null

const imagesByYear = new Map()

// The cheap walk over the whole history, once for every activity of a year
const getYearImages = (year) => {
  if (!imagesByYear.has(year)) {
    imagesByYear.set(
      year,
      (async () => {
        const [activities, yearActivities] = await Promise.all([
          getStravaActivities(),
          getYearReviewActivities(year),
        ])
        const images = getActivityImages({
          activities: await Promise.all(
            activities.map(async ({id, start_date}) => ({
              id,
              start_date,
              tiles: await getActivityTiles(id),
            }))
          ),
          groups: yearActivities.map(({id}) => [id]),
        })

        return new Map(images.map((image) => [String(image.ids[0]), image]))
      })()
    )
  }

  return imagesByYear.get(year)
}

export const getActivityImageIds = async (years) =>
  (await canRenderActivityImages())
    ? (await Promise.all(years.map(getYearReviewActivities)))
        .flat()
        .map(({id}) => id)
    : []

// Kept on disk, drawn once
export const getActivityImage = async (id) => {
  const file = resolve(IMAGES_DIR, `${id}.webp`)

  try {
    return await readFile(file)
  } catch (error) {
    if (error.code !== "ENOENT") throw error
  }

  const [activity] = await getStravaActivities(
    (candidate) => candidate.id === String(id)
  )
  const image =
    activity && (await getYearImages(String(activity.date_year))).get(id)

  if (!image) return null

  const {image: buffer} = await renderActivityImage({
    ...image,
    coordinates: activity.coordinates,
    tileUrl: getTileUrl,
    cacheDir: BACKGROUND_TILES_DIR,
    hatchedSquare: true,
    style: STYLE,
  })

  await mkdir(dirname(file), {recursive: true})
  await writeFile(file, buffer)

  return buffer
}
