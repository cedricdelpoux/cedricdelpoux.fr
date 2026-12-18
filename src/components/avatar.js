import Image from "next/image"

import portrait from "../assets/cedric-delpoux.png"
import {cn} from "../utils/cn"
import {View} from "./view"

export const Avatar = ({className, ...props}) => (
  <View className={cn("relative w-[260px] items-center", className)} {...props}>
    <View className="absolute bottom-[-34px] left-1/2 w-full -translate-x-1/2 rounded-full bg-[image:var(--gradient)] pb-[100%]" />
    <View className="absolute bottom-[-30px] left-1/2 w-[calc(100%-8px)] -translate-x-1/2 rounded-full bg-background-light pb-[calc(100%-8px)]" />
    <Image
      src={portrait}
      alt="Cédric Delpoux"
      sizes="260px"
      className="relative h-auto w-full"
    />
    <View className="absolute top-full left-1/2 h-[34px] w-2/3 -translate-x-1/2 bg-background before:absolute before:top-[-4px] before:left-1/2 before:h-[4px] before:w-full before:-translate-x-1/2 before:bg-[image:var(--gradient)] before:content-['']" />
  </View>
)
