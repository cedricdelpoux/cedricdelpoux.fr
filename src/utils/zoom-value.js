// Interpolated between zoom 6, 9 and 12, constant beyond
export const getZoomValue = ([low, middle, high]) => [
  "interpolate",
  ["linear"],
  ["zoom"],
  6,
  low,
  9,
  middle,
  12,
  high,
]
