import {faArrowUp} from "@fortawesome/pro-light-svg-icons"
import {FormattedMessage} from "react-intl"

import {Icon} from "./icon"
import {getEdgeStyle, MapBubble} from "./map-bubble"
import {View} from "./view"

// The direction from `from` to `to` on screen, as a vector pointing right
// and down
const getDirection = (from, to) => [
  (to[0] - from[0]) * Math.cos((from[1] * Math.PI) / 180),
  from[1] - to[1],
]

// Where the ray from the center of the map along `direction` leaves the map,
// as ratios of its width and height
const getEdgePosition = ([x, y]) => {
  const scale = 1 / (2 * Math.max(Math.abs(x), Math.abs(y)))

  return [0.5 + x * scale, 0.5 + y * scale]
}

const getAngle = ([x, y]) => (Math.atan2(x, -y) * 180) / Math.PI

export const MapZoneBubbles = ({zones, activeIndex, fromCenter, onSelect}) =>
  zones.map((zone, index) => {
    if (index === activeIndex) return null

    const direction = getDirection(fromCenter, zone.center)

    return (
      <MapBubble
        key={index}
        style={getEdgeStyle(...getEdgePosition(direction))}
        onClick={() => onSelect(index)}
      >
        <View className="flex-row items-center">
          <Icon
            icon={faArrowUp}
            className="mr-[6px] text-[14px]"
            style={{transform: `rotate(${getAngle(direction)}deg)`}}
          />
          {zone.activitiesCount > 0 ? (
            <FormattedMessage
              id="sport.year.zone.activities"
              values={{count: zone.activitiesCount}}
            />
          ) : (
            <FormattedMessage id="sport.year.zone.tiles" />
          )}
        </View>
      </MapBubble>
    )
  })
