import Image from "next/image"
import Zoom from "react-medium-image-zoom"
import "react-medium-image-zoom/dist/styles.css"

import {getImageSize} from "../utils/image-size"

export const MdxImage = async ({src, alt, title}) => {
  if (!src.startsWith("/")) {
    return <img src={src} alt={alt} title={title} />
  }

  const {width, height} = await getImageSize(src)

  // The zoomed image is the original file, larger than the 1000px of the page
  return (
    <figure className="m-0 my-2">
      <Zoom zoomImg={{src, alt: alt || ""}}>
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
