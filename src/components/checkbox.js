"use client"

import {faSquare, faSquareCheck} from "@fortawesome/pro-light-svg-icons"

import {Icon} from "./icon"
import {Text} from "./text"
import {View} from "./view"

export const Checkbox = ({
  className,
  label,
  icon,
  checked,
  onChange,
  ...props
}) => (
  <View
    className="cursor-pointer flex-row items-center justify-center gap-1"
    onClick={onChange ? () => onChange(!checked) : undefined}
  >
    <Icon
      icon={checked ? faSquareCheck : faSquare}
      className={className || "text-5"}
      gradient
      {...props}
    />
    {label && <Text>{label}</Text>}
    {icon && <Icon icon={icon} className="text-3" gradient />}
  </View>
)
