import {cn} from "../utils/cn"
import {Text} from "./text"

const sizes = {
  h1: "text-[2em] font-bold",
  h2: "text-[1.5em] font-bold",
  h3: "text-[1.17em] font-bold",
  h4: "font-bold",
  h5: "text-[0.83em] font-bold",
}

export const Title = ({as, center = true, className, children, ...props}) => (
  <Text
    as={as}
    gradient
    className={cn(
      "relative mb-0 block self-center pb-2 leading-[1.3]! first:mt-0",
      "after:absolute after:bottom-0 after:left-1/2 after:h-[0.15em] after:w-[2em] after:-translate-x-1/2 after:rounded-full after:bg-[image:inherit] after:content-['']",
      center && "text-center",
      sizes[as],
      className
    )}
    {...props}
  >
    {children}
  </Text>
)
