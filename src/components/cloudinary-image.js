"use client"

import Image from "next/image"

// Cloudinary resizes the image itself, so Netlify does not proxy it
const loader = ({src, width}) =>
  src.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${width}/`)

export const CloudinaryImage = ({photo, alt, ...props}) => (
  <Image
    loader={loader}
    src={photo.secure_url}
    width={photo.width}
    height={photo.height}
    alt={alt}
    {...props}
  />
)
