import {cn} from "../utils/cn"
import {View} from "./view"

export const ListNumber = ({children, className}) => (
  <View
    as="ol"
    className={cn(
      "block list-none [counter-reset:li]",
      "[&>li]:[counter-increment:li] [&>li]:before:mr-[0.5em] [&>li]:before:ml-[-1.5em] [&>li]:before:inline-block [&>li]:before:w-[1em] [&>li]:before:bg-[image:var(--gradient)] [&>li]:before:bg-clip-text [&>li]:before:text-right [&>li]:before:text-transparent [&>li]:before:[direction:rtl] [&>li]:before:content-[counter(li)]",
      className
    )}
  >
    {children}
  </View>
)
