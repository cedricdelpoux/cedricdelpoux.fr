import {join} from "node:path"

import {imageSizeFromFile} from "image-size/fromFile"

export const getImageSize = (src) =>
  imageSizeFromFile(join(process.cwd(), "public", decodeURI(src)))
