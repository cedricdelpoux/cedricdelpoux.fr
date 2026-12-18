import {faAngleRight} from "@fortawesome/pro-light-svg-icons"

import {cn} from "../utils/cn"
import {Flag} from "./flag"
import {Icon} from "./icon"
import {Text} from "./text"
import {View} from "./view"

export const Button = ({
  as = "button",
  children,
  className,
  flag,
  icon,
  inset,
  noArrow,
  text,
  style,
  ...props
}) => (
  <View
    as={as}
    className={cn(
      "relative z-0 cursor-pointer flex-row items-center gap-1 rounded-full border-0 px-2 py-1 text-text outline-none transition-[color]",
      "before:absolute before:inset-0 before:-z-1 before:rounded-full before:bg-[image:var(--gradient)] before:content-['']",
      "after:absolute after:inset-[var(--inset,4px)] after:-z-1 after:rounded-full after:bg-background after:opacity-100 after:transition-[background,opacity] after:duration-500 after:content-['']",
      "hover:text-white hover:after:opacity-0 focus:text-white focus:after:opacity-0",
      className
    )}
    style={inset ? {"--inset": inset, ...style} : style}
    {...props}
  >
    {children ? (
      children
    ) : (
      <>
        {icon && <Icon icon={icon} />}
        {flag && <Flag country={flag} className="w-[25px]" />}
        {text && <Text>{text}</Text>}
      </>
    )}
    {props.to && !noArrow && <Icon icon={faAngleRight} />}
  </View>
)
