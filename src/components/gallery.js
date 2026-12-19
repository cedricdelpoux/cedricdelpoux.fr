import {Children, cloneElement, isValidElement} from "react"

import {getImageSize} from "../utils/image-size"
import {GalleryPhotos} from "./gallery-photos"
import {Masonry} from "./masonry"

const getPhoto = async ({src, alt, title}) => {
  if (!src.startsWith("/")) return {src, alt: alt || "", title}
  const {width, height} = await getImageSize(src)
  return {src, alt: alt || "", title, width, height}
}

// MDX wraps each image of a spaced list in a <p>
const collectImages = (children) =>
  Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) return []
    if (child.props.src) return [child]
    return collectImages(child.props.children)
  })

const isBlank = (child) =>
  typeof child === "string" && !child.replace(/[\s\u200B-\u200D\uFEFF]/g, "")

// Drop the images, and the wrappers or text they leave empty
const removeImages = (children) =>
  Children.toArray(children).flatMap((child) => {
    if (isBlank(child)) return []
    if (!isValidElement(child)) return [child]
    if (child.props.src) return []
    if (!collectImages(child.props.children).length) return [child]
    const rest = removeImages(child.props.children)
    return rest.length ? [cloneElement(child, {children: rest})] : []
  })

export const Gallery = async ({children}) => {
  const images = collectImages(children)
  if (!images.length) return <Masonry>{children}</Masonry>

  const photos = await Promise.all(images.map((image) => getPhoto(image.props)))

  return (
    <>
      <GalleryPhotos photos={photos} />
      {removeImages(children)}
    </>
  )
}
