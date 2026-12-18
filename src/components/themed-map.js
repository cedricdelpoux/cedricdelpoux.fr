import Image from "next/image"

import {getMapboxUrl} from "../utils/mapbox"

export const ThemedMap = ({polyline, width, height, alt, className}) =>
  ["dark", "light"].map((theme) => (
    <Image
      key={theme}
      unoptimized
      src={getMapboxUrl({polyline, width, height, theme})}
      width={width}
      height={height}
      alt={alt}
      className={`${theme === "dark" ? "light:hidden" : "hidden light:block"} ${className}`}
    />
  ))
