"use client"

import {useEffect, useState} from "react"
import Zoom from "react-medium-image-zoom"
import {RowsPhotoAlbum} from "react-photo-album"
import "react-photo-album/rows.css"
import "react-medium-image-zoom/dist/styles.css"

const SMALL_SCREEN = 512

// Remote images have no known size on the server
const measure = (src) =>
  new Promise((resolve) => {
    const image = new window.Image()
    image.onload = () =>
      resolve({width: image.naturalWidth, height: image.naturalHeight})
    image.onerror = () => resolve(null)
    image.src = src
  })

const useSizedPhotos = (photos) => {
  const [sized, setSized] = useState(photos)

  useEffect(() => {
    let cancelled = false
    Promise.all(
      photos.map(async (photo) => {
        if (photo.width) return photo
        const size = await measure(photo.src)
        return size && {...photo, ...size}
      })
    ).then((result) => {
      if (!cancelled) setSized(result.filter(Boolean))
    })
    return () => {
      cancelled = true
    }
  }, [photos])

  return sized.filter((photo) => photo.width)
}

export const GalleryPhotos = ({photos, targetRowHeight = 250}) => {
  const sizedPhotos = useSizedPhotos(photos)

  if (!sizedPhotos.length) return null

  return (
    <RowsPhotoAlbum
      photos={sizedPhotos}
      spacing={16}
      rowConstraints={{singleRowMaxHeight: 320}}
      targetRowHeight={(containerWidth) =>
        containerWidth < SMALL_SCREEN ? 150 : targetRowHeight
      }
      defaultContainerWidth={800}
      render={{
        image: ({alt, title, sizes, className, style}, {photo}) => (
          <Zoom zoomImg={{src: photo.src, alt}}>
            <img
              className={className}
              style={style}
              src={photo.src}
              sizes={sizes}
              alt={alt}
              title={title}
              loading="lazy"
            />
          </Zoom>
        ),
      }}
    />
  )
}
