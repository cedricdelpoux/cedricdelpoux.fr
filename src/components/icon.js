import "@fortawesome/fontawesome-svg-core/styles.css"

import {config} from "@fortawesome/fontawesome-svg-core"
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome"

import {cn} from "../utils/cn"

// Imported, not injected at hydration: unsized icons wrapped the metadata
config.autoAddCss = false

export const Icon = ({icon, gradient, className, ...props}) => (
  <FontAwesomeIcon
    icon={icon}
    className={cn(
      "h-[1em]",
      "text-[20px]",
      gradient && "[&_path:first-child]:fill-[url(#svg-gradient)]",
      className
    )}
    {...props}
  />
)
