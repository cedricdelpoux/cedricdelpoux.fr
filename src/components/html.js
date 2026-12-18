import {cn} from "../utils/cn"
import {View} from "./view"

const gradientLinks =
  "[&_a]:relative [&_a]:bg-[image:var(--gradient)] [&_a]:bg-[length:100%_2px] [&_a]:bg-[position:0_100%] [&_a]:bg-no-repeat [&_a]:text-inherit [&_a]:no-underline [&_a]:transition-[background-size] [&_a]:duration-500 [&_a]:hover:bg-[length:100%_100%]"

const lists =
  "[&>ol]:list-decimal [&>ol]:pl-[40px] [&>ul]:pl-[40px] [&>ul_li]:list-none [&>ul_li]:before:mr-1 [&>ul_li]:before:mb-[2px] [&>ul_li]:before:inline-block [&>ul_li]:before:size-[8px] [&>ul_li]:before:rounded-full [&>ul_li]:before:bg-[image:var(--gradient)] [&>ul_li]:before:content-['']"

export const Html = ({body, className, ...props}) => {
  if (!body) return null

  return (
    <View
      className={cn(
        "mx-auto w-full flex-1 items-center text-3 s:text-4",
        "[&>*+*]:mt-2 [&>h1]:mt-3 [&>h2]:mt-3 [&>h3]:mt-3 [&>h4]:mt-3 [&>h5]:mt-3 [&>h6]:mt-3",
        "[&>div]:w-full [&>p]:w-full [&>p]:max-w-[680px] [&>figure]:w-full [&>figure]:max-w-[680px] [&>p>iframe]:w-full [&>p>iframe]:max-w-full [&>table]:max-w-full",
        "[&_img]:rounded-2 [&_iframe]:rounded-2 [&_video]:rounded-2",
        gradientLinks,
        lists,
        className
      )}
      {...props}
    >
      {body}
    </View>
  )
}
