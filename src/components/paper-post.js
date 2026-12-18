import {faCalendarDay, faHourglassHalf} from "@fortawesome/pro-light-svg-icons"
import Image from "next/image"

import {cn} from "../utils/cn"
import {Paper, PaperMetadata} from "./paper"
import {Title} from "./title"
import {View} from "./view"

export const PaperPost = ({post, className, ...props}) => {
  const {slug, name, date, locale = "fr", cover, excerpt, minutes} = post
  const day = new Intl.DateTimeFormat(locale, {dateStyle: "medium"}).format(
    new Date(date)
  )

  return (
    <Paper to={slug} className={cn("px-0", className)} {...props}>
      <Title as="h2" className="mx-3 my-3">
        {name}
      </Title>
      <PaperMetadata
        items={[
          {icon: faCalendarDay, label: day},
          minutes && {icon: faHourglassHalf, label: `${minutes} min`},
        ]}
      />
      {cover?.image && (
        <View className="relative mt-2 h-[200px] bg-black/20">
          <Image
            src={cover.image}
            alt={name}
            fill
            sizes="(min-width: 512px) 500px, 100vw"
            className="object-cover"
          />
        </View>
      )}
      <View className="mx-3 mt-2">{excerpt}</View>
    </Paper>
  )
}
