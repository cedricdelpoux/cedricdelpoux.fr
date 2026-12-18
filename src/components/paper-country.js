import {
  faCalendar,
  faFilm,
  faImages,
  faRoute,
} from "@fortawesome/pro-light-svg-icons"

import {getPlaceData} from "../sources/travel"
import {getRelativeDate} from "../utils/relative-date"
import {CloudinaryImage} from "./cloudinary-image"
import {Flag} from "./flag"
import {Paper, PaperMetadata} from "./paper"
import {Text} from "./text"
import {Title} from "./title"
import {View} from "./view"

const getPlace = async ({metadata, locale}) => {
  const {country, region} = metadata
  const place = await getPlaceData({country, region})

  return {
    ...place,
    cover: place.photos.find((photo) => photo.category === "travel"),
    relativeDate:
      place.lastVisitDate && getRelativeDate(place.lastVisitDate, locale),
  }
}

export const PaperCountry = async ({metadata, locale}) => {
  const {name, slug, country, region} = metadata
  const {cover, photosCount, videos, polyline, relativeDate} = await getPlace({
    metadata,
    locale,
  })

  return (
    <Paper to={slug} className="gap-3 px-0">
      <Title as="h3" className="m-0">
        {name}
      </Title>
      {!region && <Flag country={country} className="self-center" />}
      <PaperMetadata
        items={[
          relativeDate && {icon: faCalendar, label: relativeDate},
          polyline && {icon: faRoute, label: 1},
          {icon: faImages, label: photosCount},
          {icon: faFilm, label: videos.length},
        ]}
      />
      {cover && (
        <CloudinaryImage
          photo={cover}
          alt={`${region || country} cover`}
          sizes="(min-width: 1024px) 330px, (min-width: 512px) 50vw, 100vw"
          className="-mb-3 h-auto w-full"
        />
      )}
    </Paper>
  )
}

export const PaperCountryCompact = async ({metadata, locale}) => {
  const {name, slug, country} = metadata
  const {cover, photosCount, videos, relativeDate} = await getPlace({
    metadata,
    locale,
  })

  return (
    <Paper to={slug} className="flex-row p-0">
      {cover && (
        <CloudinaryImage
          photo={cover}
          alt={`${country} cover`}
          sizes="130px"
          className="h-[75px] w-[130px] object-cover"
        />
      )}
      <View className="flex-1 px-2 py-1">
        <View className="flex-row gap-1">
          <Flag country={country} className="w-[25px]" />
          <Text ellipsis>{name}</Text>
        </View>
        <PaperMetadata
          items={[
            relativeDate && {icon: faCalendar, label: relativeDate},
            {icon: faImages, label: photosCount},
            {icon: faFilm, label: videos.length},
          ]}
          className="justify-start p-0"
        />
      </View>
    </Paper>
  )
}
