import {
  getActivityImage,
  getActivityImageIds,
} from "../../../src/sources/activity-images"
import {getYearReviewYears} from "../../../src/sources/sport-years"

export const dynamic = "force-static"
export const dynamicParams = false

// No image, so no URL, when `sharp` is not installed
export const generateStaticParams = async () =>
  (await getActivityImageIds(await getYearReviewYears())).map((id) => ({id}))

export const GET = async (request, {params}) => {
  const image = await getActivityImage((await params).id)

  return image
    ? new Response(image, {headers: {"content-type": "image/webp"}})
    : new Response(null, {status: 404})
}
