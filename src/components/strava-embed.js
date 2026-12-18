import {faStrava} from "@fortawesome/free-brands-svg-icons"
import {
  faBiking,
  faCalendar,
  faFaceTongueSweat,
  faFire,
  faMessage,
  faMountains,
  faRabbitFast,
  faRoad,
  faRunning,
  faThumbsUp,
} from "@fortawesome/pro-light-svg-icons"

import {
  metersPerSecondTokmPerHour,
  metersToKilometers,
} from "../utils/convertors"
import {getStravaActivityUrl} from "../utils/strava"
import {Button} from "./button"
import {Icon} from "./icon"
import {Link} from "./link"
import {Paper, PaperIcon} from "./paper"
import {Text} from "./text"
import {Title} from "./title"
import {View} from "./view"

const MAP_STYLE = "mapbox/satellite-streets-v11"
const MAP_PATH_COLOR = "5ddb95"

const getMapUrl = (polyline) =>
  `https://api.mapbox.com/styles/v1/${MAP_STYLE}/static/path+${MAP_PATH_COLOR}(${encodeURIComponent(polyline)})/auto/300x180@2x?access_token=${process.env.NEXT_PUBLIC_MAPBOX_TOKEN}&logo=false&attribution=false`

const Data = ({icon, text, className}) => (
  <Text className={className}>
    <Icon icon={icon} className="mr-1 text-5" gradient />
    <Text>{text}</Text>
  </Text>
)

// The attributes come from the `render` of remark-strava, so everything is a string
export const StravaEmbed = ({
  id,
  type,
  name,
  average_speed,
  start_date,
  comment_count,
  calories,
  distance,
  kudos_count,
  suffer_score,
  polyline,
  total_elevation_gain,
  photo,
}) => (
  <Paper className="relative gap-2 text-3">
    <Title as="div" className="mx-4 text-4 font-bold">
      {name}
    </Title>
    <View className="flex-row flex-wrap justify-center gap-2">
      <Data icon={faCalendar} text={start_date} />
      <Data icon={faRoad} text={`${metersToKilometers(distance)} km`} />
      <Data icon={faMountains} text={`${total_elevation_gain} d+`} />
      <Data
        icon={faRabbitFast}
        text={`${metersPerSecondTokmPerHour(average_speed)} km/h`}
      />
    </View>
    <View className="flex-row gap-2">
      <View as={Link} to={getStravaActivityUrl(id)} className="flex-1 bg-none!">
        <img
          src={getMapUrl(polyline)}
          alt={`Activity map ${id}`}
          width={600}
          height={360}
          className="h-auto w-full bg-black/20"
        />
      </View>
      {photo && photo !== "null" && (
        <View
          as={Link}
          to={getStravaActivityUrl(id)}
          className="relative hidden flex-1 bg-none! bg-black/20 m:flex"
        >
          <img
            src={photo}
            alt={`Photo ${id}`}
            className="absolute inset-0 size-full object-cover"
          />
        </View>
      )}
    </View>
    <View className="flex-row flex-wrap items-center justify-center gap-2">
      <Data icon={faThumbsUp} text={kudos_count} />
      <Data icon={faMessage} text={comment_count} />
      <Button
        as={Link}
        to={getStravaActivityUrl(id)}
        icon={faStrava}
        text="Strava"
        inset="2px"
        className="order-5 mt-2 s:order-3 s:mt-0"
      />
      <Data icon={faFire} text={calories} className="order-3 s:order-4" />
      <Data
        icon={faFaceTongueSweat}
        text={suffer_score}
        className="order-4 s:order-5"
      />
    </View>
    <PaperIcon
      icon={type === "Ride" ? faBiking : faRunning}
      className="absolute left-3 top-3 mt-0"
    />
  </Paper>
)
