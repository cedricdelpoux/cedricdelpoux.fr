import {
  getYearActivities,
  getYearReviewYears,
} from "../../../src/sources/sport-years"

export const dynamic = "force-static"
export const dynamicParams = false

export const generateStaticParams = async () =>
  (await getYearReviewYears()).map((year) => ({year}))

// Out of the page props, which would carry the tracks of the year
export const GET = async (request, {params}) =>
  Response.json(await getYearActivities((await params).year))
