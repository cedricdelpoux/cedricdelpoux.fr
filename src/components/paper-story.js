import {
  faCalendar,
  faHourglassStart,
  faRoute,
} from "@fortawesome/pro-light-svg-icons"
import {getDocument} from "next-google-docs/documents"
import readingTime from "reading-time"

import {getCountryMap} from "../sources/mymaps"
import {getRelativeDate} from "../utils/relative-date"
import {Flag} from "./flag"
import {Paper, PaperIcon, PaperMetadata} from "./paper"
import {Text} from "./text"
import {ThemedMap} from "./themed-map"
import {Title} from "./title"
import {View} from "./view"

const getStory = async ({slug, date, country, locale = "fr"}) => {
  const [{markdown}, map] = await Promise.all([
    getDocument(slug),
    getCountryMap(country),
  ])

  return {
    polyline: map?.polyline,
    items: [
      {icon: faCalendar, label: getRelativeDate(date, locale)},
      {
        icon: faHourglassStart,
        label: `${Math.ceil(readingTime(markdown).minutes)} min`,
      },
    ],
  }
}

export const PaperStory = async ({metadata, flag}) => {
  const {country, name, slug} = metadata
  const {polyline, items} = await getStory(metadata)

  return (
    <Paper to={slug} className="gap-3 px-0 pb-0">
      <Title as="h2" className="mx-3">
        {name}
      </Title>
      {flag && <Flag country={country} className="self-center" />}
      <PaperMetadata items={items} />
      {polyline && (
        <View className="relative">
          <PaperIcon icon={faRoute} className="absolute top-2 right-2" />
          <ThemedMap
            polyline={polyline}
            width={320}
            height={320}
            alt={`${country} map`}
            className="h-auto w-full"
          />
        </View>
      )}
    </Paper>
  )
}

export const PaperStoryCompact = async ({metadata}) => {
  const {country, name, slug} = metadata
  const {polyline, items} = await getStory(metadata)

  return (
    <Paper to={slug} className="flex-row p-0">
      {polyline && (
        <ThemedMap
          polyline={polyline}
          width={130}
          height={75}
          alt={`${country} map`}
          className="h-[75px] w-[130px] object-cover"
        />
      )}
      <View className="flex-1 px-2 py-1">
        <View className="flex-row gap-1">
          <Flag country={country} className="w-[25px]" />
          <Text ellipsis>{name}</Text>
        </View>
        <PaperMetadata items={items} className="justify-start p-0" />
      </View>
    </Paper>
  )
}
