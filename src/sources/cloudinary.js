import {v2 as cloudinary} from "cloudinary"

const toDate = (displayName) => {
  const [day, time] = displayName.split("_")

  return new Date(`${day}T${time.replaceAll("-", ":")}Z`)
}

const toPhoto = (asset) => {
  const [category, country, region] = asset.asset_folder.split("/")

  return {
    public_id: asset.public_id,
    secure_url: asset.secure_url,
    width: asset.width,
    height: asset.height,
    date: toDate(asset.display_name),
    category,
    country,
    region: region ?? null,
  }
}

const listAssets = async () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD,
    api_key: process.env.CLOUDINARY_KEY,
    api_secret: process.env.CLOUDINARY_SECRET,
  })

  const assets = []
  let nextCursor

  do {
    const page = await cloudinary.api.resources({
      resource_type: "image",
      type: "upload",
      max_results: 500,
      next_cursor: nextCursor,
    })

    assets.push(...page.resources)
    nextCursor = page.next_cursor
  } while (nextCursor)

  return assets.map(toPhoto)
}

let photosListing

const listPhotos = () => {
  photosListing ??= listAssets()

  return photosListing
}

// `region: null` keeps the photos of the country without a region
export const getPhotos = async ({category, country, region} = {}) => {
  const photos = await listPhotos()

  return photos.filter(
    (photo) =>
      (category === undefined || photo.category === category) &&
      (country === undefined || photo.country === country) &&
      (region === undefined || photo.region === region)
  )
}

export const getPlaceStats = async (country, region) => {
  const photos = (await listPhotos()).filter(
    (photo) => photo.country === country && (!region || photo.region === region)
  )

  return {
    photosCount: photos.length,
    lastVisitDate: photos.reduce(
      (last, {date}) => (!last || date > last ? date : last),
      undefined
    ),
  }
}
