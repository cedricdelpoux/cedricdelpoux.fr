import chroma from "chroma-js"

import {colors, defaultTheme, themes} from "./theme"

// The tiles and tracks of the maps and of the activity images
export const mapColors = {
  covered: colors.secondary,
  added: colors.primary,
  // The year maps take the light background of the theme for the covered
  // tiles, read at runtime, the images are drawn once from the default theme
  yearAdded: colors.primary,
  imageCovered: themes[defaultTheme].colors.backgroundLight,
  track: colors.primary,
  trackHalo: "#ffffff",
  trackHighlight: chroma(colors.primary).darken(1.5).hex(),
  // The green of the theme reads on the blue tiles and on both backgrounds
  squareGain: colors.secondary,
  clusterGain: "#15803d",
  coverShadow: "#0f172a",
}

// The stripes of what the month added to the big square and to the clusters,
// the latter only drawn on the images. A period of 8 pixels gives a pattern
// image of 16 pixels at the ratio of 2, which repeats without a seam on the
// power of two grid of the map
export const mapHatches = {
  squareGain: {stripeWidth: 1, stripeGap: 7, opacity: 0.85},
  clusterGain: {stripeWidth: 5, stripeGap: 11, opacity: 0.4},
}
