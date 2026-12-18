import {cn} from "../utils/cn"
import {Icon} from "./icon"
import {Link} from "./link"
import {Text} from "./text"
import {View} from "./view"

export const Paper = ({to, className, children, ...props}) => (
  <View
    as={to && Link}
    to={to}
    className={cn(
      "paper overflow-hidden rounded-2 bg-background-light shadow-box transition-[background,transform] duration-500",
      (to || props.onClick) && "cursor-pointer hover:-translate-y-[4px]",
      className
    )}
    {...props}
  >
    {children}
  </View>
)

export const PaperMetadata = ({items, className, showAll = false}) => (
  <View
    className={cn(
      "flex-row items-center justify-between gap-1 overflow-hidden px-3 s:gap-2",
      className
    )}
  >
    {items.map(
      (item, i) =>
        item && (
          <Text
            key={i}
            className={i >= 2 && !showAll ? "hidden s:inline" : undefined}
          >
            <Icon icon={item.icon} gradient />
            <Text className="ml-1 first-letter:uppercase">{item.label}</Text>
          </Text>
        )
    )}
  </View>
)

export const PaperIcon = ({icon, className}) => (
  <View
    className={cn(
      "size-[40px] items-center justify-center rounded-full bg-background text-3",
      className
    )}
  >
    <Icon icon={icon} gradient />
  </View>
)
