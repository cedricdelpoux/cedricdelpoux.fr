import {cn} from "../utils/cn"
import {View} from "./view"

export const Grid = ({children, className, ...props}) => (
  <View
    className={cn(
      "grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-2 [&>*]:w-full",
      className
    )}
    {...props}
  >
    {children}
  </View>
)
