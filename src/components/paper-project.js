import Image from "next/image"

import {Paper} from "./paper"
import {Title} from "./title"
import {View} from "./view"

export const PaperProject = ({project: {name, cover, slug}, ...props}) => (
  <Paper to={slug} className="gap-2 px-0" {...props}>
    <Title as="h2" className="mx-3">
      {name}
    </Title>
    {cover?.image && (
      <View className="relative -mb-3 mt-2 h-[200px] bg-black/20">
        <Image
          src={cover.image}
          alt={name}
          fill
          sizes="(min-width: 512px) 500px, 100vw"
          className="object-cover"
        />
      </View>
    )}
  </Paper>
)
