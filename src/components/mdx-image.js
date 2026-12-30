import Image, {getImageProps} from "next/image"
import Zoom from "react-medium-image-zoom"
import "react-medium-image-zoom/dist/styles.css"

import {getImageSize} from "../utils/image-size"

export const MdxImage = async ({src, alt, title}) => {
  if (!src.startsWith("/")) {
    return <img src={src} alt={alt} title={title} />
  }

  const {width, height} = await getImageSize(src)

  const {props} = getImageProps({
    src,
    alt: alt || "",
    width,
    height,
    sizes: "100vw",
  })
  const zoomImg = {
    src: props.src,
    srcSet: props.srcSet,
    sizes: props.sizes,
    alt: props.alt,
  }

  return (
    <figure className="m-0 my-2">
      <Zoom zoomImg={zoomImg}>
        <Image
          src={src}
          alt={alt || ""}
          width={width}
          height={height}
          sizes="(min-width: 1024px) 1000px, 100vw"
          className="h-auto w-full"
        />
      </Zoom>
      {title && (
        <figcaption className="text-2 text-center opacity-70">
          {title}
        </figcaption>
      )}
    </figure>
  )
}
