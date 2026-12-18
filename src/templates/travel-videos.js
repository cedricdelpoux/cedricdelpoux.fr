import {Masonry} from "../components/masonry"
import {Mdx} from "../components/mdx"
import {PaperVideo} from "../components/paper-video"
import {LayoutPage} from "../layouts/page"
import {getAllVideos} from "../sources/youtube"

export const TravelVideos = async ({metadata, markdown}) => {
  const videos = (await getAllVideos()).filter(
    (video) => video.tags?.includes("travel") && !video.region
  )

  return (
    <LayoutPage title={metadata.name} body={<Mdx source={markdown} />}>
      <Masonry>
        {videos.map((video) => (
          <PaperVideo key={video.id} {...video} />
        ))}
      </Masonry>
    </LayoutPage>
  )
}
