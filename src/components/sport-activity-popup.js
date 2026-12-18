"use client"

import {useState} from "react"

import Modal from "./modal"
import {PaperActivityCompact} from "./paper-activity"
import {View} from "./view"

const THUMBNAIL_SIZE = 72

const Photo = ({url, isLarge}) => (
  <img
    src={url}
    alt=""
    loading="lazy"
    className={isLarge ? "w-full" : "object-cover"}
    style={
      isLarge ? undefined : {width: THUMBNAIL_SIZE, height: THUMBNAIL_SIZE}
    }
  />
)

export const SportActivityPopup = ({activity}) => {
  const [openedPhoto, setOpenedPhoto] = useState(null)

  return (
    <View
      className="mx-auto w-[min(320px,calc(100vw-64px))] gap-1"
      onClick={(event) => event.stopPropagation()}
    >
      <PaperActivityCompact {...activity} cardUrl={activity.card} isDetailed />
      {activity.photos?.length > 0 && (
        <View className="flex-row flex-wrap gap-1">
          {activity.photos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setOpenedPhoto(photo)}
              className="cursor-pointer overflow-hidden rounded-1 border-0 p-0"
            >
              <Photo url={photo.url} />
            </button>
          ))}
        </View>
      )}
      <Modal isOpen={Boolean(openedPhoto)} onClose={() => setOpenedPhoto(null)}>
        {openedPhoto && <Photo url={openedPhoto.url} isLarge />}
      </Modal>
    </View>
  )
}
