import {cn} from "../utils/cn"

export const Text = ({
  as: Tag = "span",
  className,
  gradient,
  ellipsis,
  ...props
}) => (
  <Tag
    className={cn(
      "text",
      gradient && "bg-[image:var(--gradient)] bg-clip-text text-transparent",
      ellipsis && "flex-1 truncate",
      className
    )}
    {...props}
  />
)
