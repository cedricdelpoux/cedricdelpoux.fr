import {faBiking, faRunning} from "@fortawesome/pro-light-svg-icons"
import {secondsToHours} from "date-fns"

import {metersToKilometers} from "../utils/convertors"
import {Icon} from "./icon"
import {Paper} from "./paper"
import {Text} from "./text"
import {View} from "./view"

const Stat = ({data, text, className}) => (
  <View className="items-center">
    <Text className={`text-4 ${className}`}>{data}</Text>
    <Text>{text}</Text>
  </View>
)

const SportTotal = ({
  totals = {distance: 0, time: 0, elevation: 0},
  className,
  icon,
}) => (
  <View className="relative">
    <Paper className="flex-row gap-2 p-2">
      <Stat
        data={metersToKilometers(totals.distance, 0)}
        text="km"
        className={className}
      />
      <Stat data={secondsToHours(totals.time)} text="h" className={className} />
      <Stat
        data={totals.elevation.toFixed(0)}
        text="d+"
        className={className}
      />
    </Paper>
    <View className="absolute left-1/2 top-0 size-[50px] -translate-x-1/2 -translate-y-[55%] items-center justify-center rounded-full bg-background-light text-3">
      <Icon icon={icon} className={`text-5 ${className}`} />
    </View>
  </View>
)

export const SportStatsTotals = ({totals}) => (
  <View className="flex-row items-center justify-between">
    <SportTotal
      totals={totals.find(({sport}) => sport === "Run")}
      className="text-secondary"
      icon={faRunning}
    />
    <SportTotal
      totals={totals.find(({sport}) => sport === "Ride")}
      className="text-primary"
      icon={faBiking}
    />
  </View>
)
