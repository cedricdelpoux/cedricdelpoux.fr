import {faStrava} from "@fortawesome/free-brands-svg-icons"

import {Masonry} from "../components/masonry"
import {Mdx} from "../components/mdx"
import {PaperPhoto} from "../components/paper-photo"
import {PaperVideo} from "../components/paper-video"
import {LayoutPage} from "../layouts/page"
import {getPhotos} from "../sources/cloudinary"
import {getActivityAt} from "../sources/strava"
import {getAllVideos} from "../sources/youtube"
import {getStravaActivityUrl} from "../utils/strava"

export const SportMedias = async ({metadata, markdown}) => {
  const [photos, videos] = await Promise.all([
    getPhotos({category: "sport"}),
    getAllVideos(),
  ])
  const activities = await Promise.all(
    photos.map((photo) => getActivityAt(photo.date))
  )
  const items = [
    ...photos.map((photo, i) => ({
      type: "photo",
      date: photo.date,
      photo,
      activityId: activities[i]?.id,
    })),
    ...videos
      .filter((video) => video.tags?.includes("sport"))
      .map((video) => ({
        type: "video",
        date: new Date(video.recordingDetails.recordingDate),
        video,
      })),
  ].sort((a, b) => b.date - a.date)

  return (
    <LayoutPage
      title={metadata.name}
      body={<Mdx source={markdown} />}
      className="max-w-full"
    >
      <Masonry maxColumnsCount={4}>
        {items.map(({type, photo, video, activityId}) =>
          type === "photo" ? (
            <PaperPhoto
              key={photo.public_id}
              photo={photo}
              alt={`Sport photo ${photo.public_id}`}
              to={activityId && getStravaActivityUrl(activityId)}
              icon={activityId && faStrava}
            />
          ) : (
            <PaperVideo key={video.id} {...video} />
          )
        )}
      </Masonry>
    </LayoutPage>
  )
}
