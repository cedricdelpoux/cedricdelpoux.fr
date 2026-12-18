import {getDocument} from "next-google-docs/documents"
import readingTime from "reading-time"

import {getExcerpt} from "../utils/excerpt"
import {Masonry} from "./masonry"
import {PaperCountry} from "./paper-country"
import {PaperPhoto} from "./paper-photo"
import {PaperPost} from "./paper-post"
import {PaperStory} from "./paper-story"
import {PaperVideo} from "./paper-video"

export const PlaceMasonry = async ({
  story,
  regions = [],
  videos,
  photos,
  posts,
  locale,
  alt,
}) => {
  const papers = await Promise.all(
    posts.map(async (metadata) => {
      const {markdown} = await getDocument(metadata.slug)

      return {
        ...metadata,
        locale,
        excerpt: getExcerpt(markdown),
        minutes: Math.ceil(readingTime(markdown).minutes),
      }
    })
  )

  return (
    <Masonry>
      {story && <PaperStory key={story.id} metadata={story} />}
      {regions.map((metadata) => (
        <PaperCountry key={metadata.id} metadata={metadata} locale={locale} />
      ))}
      {videos.map((video) => (
        <PaperVideo key={video.id} {...video} />
      ))}
      {photos.map((photo) => (
        <PaperPhoto
          key={photo.public_id}
          photo={photo}
          alt={`${alt} photo ${photo.public_id}`}
        />
      ))}
      {papers.map((post) => (
        <PaperPost key={post.id} post={post} />
      ))}
    </Masonry>
  )
}
