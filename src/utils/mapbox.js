const THEME_LIGHT = "ckhj9ux1x2w7x19odqmtxccea"
const THEME_DARK = "ckhjauub03fyd19otcjzj5qnw"
const PATH_COLOR = "5ddb95"

// A function, not a hook: the theme switch is handled by CSS, one image per theme
export const getMapboxUrl = ({polyline, style, width, height, theme}) => {
  const themeStyle =
    style || `xuopled/${theme === "light" ? THEME_LIGHT : THEME_DARK}`

  return `https://api.mapbox.com/styles/v1/${themeStyle}/static/path+${PATH_COLOR}(${encodeURIComponent(polyline)})/auto/${width}x${height}@2x?access_token=${process.env.NEXT_PUBLIC_MAPBOX_TOKEN}&logo=false&attribution=false`
}
