"use client"

import {faYoutube} from "@fortawesome/free-brands-svg-icons"
import {faEye, faThumbsUp} from "@fortawesome/pro-light-svg-icons"
import Image from "next/image"
import {useState} from "react"

import {cn} from "../utils/cn"
import {Icon} from "./icon"
import {Link} from "./link"
import {Paper, PaperMetadata} from "./paper"
import {Title} from "./title"
import {View} from "./view"

const youtubeUrl = (id) => `https://www.youtube.com/watch?v=${id}`

const PlayIcon = ({className}) => (
  <Icon
    icon={faYoutube}
    className={cn(
      "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
      "[&>path]:[fill:var(--background)] [&>path]:[stroke-width:16px] [&>path]:[stroke:url(#svg-gradient)]",
      className
    )}
  />
)

export const PaperVideo = ({id, title, cover, statistics}) => {
  const [showYoutube, setShowYoutube] = useState(!cover)
  const props = showYoutube
    ? {to: youtubeUrl(id)}
    : {onClick: () => setShowYoutube(true)}

  return (
    <Paper
      className="gap-2 px-0 pt-3 pb-0 hover:[&_svg>path]:[fill:url(#svg-gradient)] hover:[&_svg>path]:[stroke:#fff]"
      {...props}
    >
      <Title as="h2" className="m-0 px-3">
        {title}
      </Title>
      <PaperMetadata
        items={[
          {icon: faEye, label: statistics.viewCount},
          {icon: faThumbsUp, label: statistics.likeCount},
        ]}
      />
      <View className="relative aspect-video w-full">
        {showYoutube ? (
          <iframe
            src={`https://www.youtube.com/embed/${id}?autoplay=${cover ? 1 : 0}`}
            allowFullScreen
            title={title}
            className="absolute inset-0 size-full border-0"
          />
        ) : (
          <>
            <Image
              src={cover}
              alt={title}
              fill
              sizes="(min-width: 1024px) 330px, (min-width: 512px) 50vw, 100vw"
              className="object-cover"
            />
            <PlayIcon className="text-[64px]" />
          </>
        )}
      </View>
    </Paper>
  )
}

export const PaperVideoCompact = ({id, title, cover, className}) => (
  <View
    as={Link}
    to={youtubeUrl(id)}
    className={cn(
      "relative aspect-video w-full justify-center overflow-hidden rounded-2 hover:[&_svg>path]:[fill:url(#svg-gradient)]",
      className
    )}
  >
    <Image
      src={cover}
      alt={title}
      fill
      sizes="(min-width: 512px) 330px, 100vw"
      className="object-cover"
    />
    <PlayIcon className="text-[3em]" />
  </View>
)
