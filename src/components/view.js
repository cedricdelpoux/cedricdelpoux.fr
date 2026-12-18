import {cn} from "../utils/cn"

export const View = ({as: Tag = "div", className, ...props}) => (
  <Tag className={cn("view", className)} {...props} />
)
