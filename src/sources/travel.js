import {getDocuments} from "next-google-docs/documents"

import {getCountryMap} from "./mymaps.js"
import {getPhotos, getPlaceStats} from "./cloudinary.js"
import {getVideosByPlace} from "./youtube.js"

// A country without region gets the photos of its regions too
export const getPlaceData = async ({country, region}) => {
  const [photos, videos, stats, map] = await Promise.all([
    getPhotos({country, region: region ?? undefined}),
    getVideosByPlace({country, region}),
    getPlaceStats(country, region),
    region ? null : getCountryMap(country),
  ])

  return {
    photos,
    videos,
    map,
    polyline: map?.polyline,
    photosCount: stats.photosCount,
    lastVisitDate: stats.lastVisitDate,
  }
}

const isPlaceDocument = (document, {locale, country, region}) =>
  document.locale === locale &&
  document.country === country &&
  (document.region ?? null) === (region ?? null)

const byDateDesc = (a, b) => new Date(b.date) - new Date(a.date)

export const getRegions = async (country, locale) => {
  const documents = await getDocuments()
  const regions = documents.filter(
    (document) =>
      document.locale === locale &&
      document.country === country &&
      document.region
  )
  const stats = await Promise.all(
    regions.map(({region}) => getPlaceStats(country, region))
  )

  return regions
    .map((document, index) => ({...document, ...stats[index]}))
    .sort((a, b) => (b.lastVisitDate || 0) - (a.lastVisitDate || 0))
}

// A region story is a document whose country is the region name
export const getStory = async (country, locale) =>
  (await getDocuments()).find(
    (document) =>
      document.locale === locale &&
      document.country === country &&
      document.template === "travel-story"
  ) || null

export const getPosts = async (country, locale, region) =>
  (await getDocuments())
    .filter(
      (document) =>
        document.template === "post" &&
        isPlaceDocument(document, {
          locale,
          country,
          region,
        })
    )
    .sort(byDateDesc)
