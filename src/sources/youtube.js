import {getVideos} from "next-youtube/videos"

const tagValue = (tags = [], key) =>
  tags.find((tag) => tag.startsWith(`${key}:`))?.split(":")[1]

export const getAllVideos = async () => {
  const videos = await getVideos()

  return videos
    .map((video) => ({
      ...video,
      country: tagValue(video.tags, "country"),
      region: tagValue(video.tags, "region"),
    }))
    .sort((a, b) => b.statistics.viewCount - a.statistics.viewCount)
}

// Without region, every video of the country (regions included), as Gatsby did
export const getVideosByPlace = async ({country, region}) => {
  const videos = await getAllVideos()

  return videos.filter((video) =>
    region ? video.region === region : video.country === country
  )
}
