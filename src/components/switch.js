"use client"

import {useState} from "react"

import {cn} from "../utils/cn"
import {Text} from "./text"

export const Switch = ({onChange}) => {
  const [checked, setChecked] = useState(false)

  const toggle = () => {
    onChange?.(!checked)
    setChecked(!checked)
  }

  return (
    <Text
      as="label"
      className={cn(
        "relative block h-[30px] w-[60px] cursor-pointer rounded-full bg-background-light",
        "after:absolute after:top-0 after:size-[30px] after:rounded-full after:bg-[image:var(--gradient)] after:transition-[left,transform] after:duration-500 after:content-['']",
        checked
          ? "after:left-full after:-translate-x-full"
          : "after:left-0 after:translate-x-0"
      )}
    >
      <input
        type="checkbox"
        className="invisible size-0"
        checked={checked}
        onChange={toggle}
      />
    </Text>
  )
}
