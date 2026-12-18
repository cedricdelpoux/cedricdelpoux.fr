import {faBiking, faRunning} from "@fortawesome/pro-light-svg-icons"

import {cn} from "../utils/cn"
import {Icon} from "./icon"
import {Switch} from "./switch"
import {View} from "./view"

export const SwitcherSport = ({onChange, className, ...props}) => (
  <View className={cn("flex-row items-center gap-2", className)} {...props}>
    <Icon icon={faRunning} className="text-5" gradient />
    <View className="[&_label]:shadow-box">
      <Switch onChange={(checked) => onChange(checked ? "Ride" : "Run")} />
    </View>
    <Icon icon={faBiking} className="text-5" gradient />
  </View>
)
