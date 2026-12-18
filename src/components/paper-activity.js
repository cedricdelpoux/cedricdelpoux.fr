import {
  faBiking,
  faCalendar,
  faHourglassHalf,
  faMountains,
  faRabbitFast,
  faRoad,
  faRunning,
} from "@fortawesome/pro-light-svg-icons"

import {cn} from "../utils/cn"
import {
  metersPerSecondTokmPerHour,
  metersToKilometers,
} from "../utils/convertors"
import {secondsToHms} from "../utils/formattors"
import {getStravaActivityUrl} from "../utils/strava"
import {Icon} from "./icon"
import {Paper, PaperIcon, PaperMetadata} from "./paper"
import {Text} from "./text"
import {ThemedMap} from "./themed-map"
import {View} from "./view"

const GridItem = ({children}) => (
  <View className="items-center gap-1 p-2">{children}</View>
)

const Stat = ({icon, value, unit}) => (
  <GridItem>
    <Icon icon={icon} className="text-5" gradient />
    <Text>
      <Text className="text-3">{value}</Text>
      {unit && <Text className="text-2">{` ${unit}`}</Text>}
    </Text>
  </GridItem>
)

export const PaperActivity = ({
  average_speed,
  distance,
  id,
  map,
  start_date,
  total_elevation_gain,
  type,
  className,
  ...props
}) => (
  <Paper
    to={getStravaActivityUrl(id)}
    className={cn("relative p-0", className)}
    {...props}
  >
    <ThemedMap
      polyline={map.summary_polyline}
      width={300}
      height={300}
      alt={`Activity map ${id}`}
      className="min-h-[300px]"
    />
    <PaperIcon
      icon={type === "Ride" ? faBiking : faRunning}
      className="absolute top-2 right-2"
    />
    <View
      className={cn(
        "relative grid grid-cols-2 gap-px bg-[image:var(--gradient)] text-center font-bold text-text [&>*]:bg-background-light",
        "after:absolute after:inset-x-0 after:-top-px after:h-[2px] after:bg-[linear-gradient(to_right,var(--color-secondary)_0%,var(--color-secondary)_30%,var(--color-primary)_100%)] after:content-['']"
      )}
    >
      <GridItem>
        <Icon icon={faCalendar} className="text-5" gradient />
        <Text className="text-3 font-bold">{start_date}</Text>
      </GridItem>
      <Stat icon={faMountains} value={total_elevation_gain} unit="d+" />
      <Stat icon={faRoad} value={metersToKilometers(distance)} unit="km" />
      <Stat
        icon={faRabbitFast}
        value={metersPerSecondTokmPerHour(average_speed)}
        unit="km/h"
      />
    </View>
  </Paper>
)

const getDurationLabel = (seconds) => {
  const {h, m} = secondsToHms(seconds)

  return `${Number(h)}h${m}`
}

export const PaperActivityCompact = ({
  id,
  type,
  start_date,
  distance,
  map,
  name,
  total_elevation_gain,
  moving_time,
  cardUrl,
  isDetailed = false,
  className,
  ...props
}) => (
  <Paper
    to={getStravaActivityUrl(id)}
    className={cn(cardUrl ? "flex-col" : "flex-row", "p-0", className)}
    {...props}
  >
    {cardUrl ? (
      <img
        src={cardUrl}
        alt={`Activity map ${id}`}
        className="aspect-[2/1] w-full object-cover"
      />
    ) : (
      <ThemedMap
        polyline={map.summary_polyline}
        width={130}
        height={75}
        alt={`Activity map ${id}`}
        className="h-[75px] w-[130px] object-cover"
      />
    )}
    <View className="flex-1 px-2 py-1">
      <View className="flex-row items-center gap-1">
        <Icon
          icon={type === "Ride" ? faBiking : faRunning}
          className="text-[20px]"
          gradient
        />
        <Text ellipsis>{name}</Text>
      </View>
      <PaperMetadata
        items={[
          {icon: faRoad, label: `${metersToKilometers(distance, 0)} km`},
          {icon: faMountains, label: `${total_elevation_gain.toFixed(0)} d+`},
          {icon: faCalendar, label: start_date},
          isDetailed && {
            icon: faHourglassHalf,
            label: getDurationLabel(moving_time),
          },
        ]}
        showAll={isDetailed}
        className="flex-wrap justify-start p-0"
      />
    </View>
  </Paper>
)
