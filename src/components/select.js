import {cn} from "../utils/cn"
import {Text} from "./text"
import {View} from "./view"

export const Select = ({className, ...props}) => (
  <Text
    as="select"
    className={cn(
      "cursor-pointer border-0 bg-transparent text-[length:inherit] text-inherit",
      className
    )}
    {...props}
  />
)

export const SelectGradient = ({className, ...props}) => (
  <View className="rounded-2 bg-[image:var(--gradient)] p-[2px]">
    <Select
      className={cn(
        "rounded-2 bg-background-light p-[4px] transition-[background] duration-500",
        className
      )}
      {...props}
    />
  </View>
)
