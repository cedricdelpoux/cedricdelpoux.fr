import {layers, namedFlavor} from "@protomaps/basemaps"
import chroma from "chroma-js"
import {addProtocol, getVersion, setWorkerUrl} from "maplibre-gl"
import {PMTiles} from "pmtiles"

const WHITE = "#ffffff"
const LIGHT_FLAVOR = namedFlavor("light")
const EARTH_COLOR = "#f1ede3"
// Paler than in the humanitarian style, to stay behind the activities
const toPaleVegetation = (hex) => chroma.mix(EARTH_COLOR, hex, 0.6).hex()
const FOREST_COLOR = toPaleVegetation("#b2c29e")
const GRASS_COLOR = toPaleVegetation("#c0ccac")
const SCRUB_COLOR = toPaleVegetation("#dcdcbc")
const FARMLAND_COLOR = "#ecece0"

// Glaciers take the earth color, since their white would read as missing data
export const BASEMAP_FLAVOR = {
  ...LIGHT_FLAVOR,
  water: "#aecfe2",
  background: EARTH_COLOR,
  earth: EARTH_COLOR,
  glacier: EARTH_COLOR,
  wood_a: FOREST_COLOR,
  wood_b: FOREST_COLOR,
  park_a: GRASS_COLOR,
  park_b: GRASS_COLOR,
  // Protomaps fills military areas with it, in a blue that reads as water
  zoo: EARTH_COLOR,
  scrub_a: SCRUB_COLOR,
  scrub_b: SCRUB_COLOR,
  landcover: {
    ...LIGHT_FLAVOR.landcover,
    forest: FOREST_COLOR,
    grassland: toPaleVegetation("#d8e0cc"),
    glacier: EARTH_COLOR,
    scrub: SCRUB_COLOR,
    farmland: FARMLAND_COLOR,
    barren: FARMLAND_COLOR,
  },
}

const BASEMAP_SOURCE = "protomaps"
const BASEMAP_MAX_ZOOM = 15
const LABEL_HALO_COLOR = WHITE
const COASTLINE_COLOR = chroma.mix(BASEMAP_FLAVOR.water, "#000000", 0.25).hex()

const getWidthByZoom = (width12, width14, width20) => [
  "interpolate",
  ["exponential", 1.6],
  ["zoom"],
  12,
  width12,
  14,
  width14,
  20,
  width20,
]

// The road numbers clutter the zoomed out views
const MIN_ZOOM_BY_LAYER_ID = {roads_shields: 12}
// The main roads would otherwise cross every zoomed out view
const ROADS_MIN_ZOOM = 9

// Protomaps draws bridges grayer and narrower than their road, like a gap
const ROAD_LAYER_ID_BY_BRIDGE_LAYER_ID = {
  roads_bridges_link_casing: "roads_link_casing",
  roads_bridges_minor_casing: "roads_minor_casing",
  roads_bridges_major_casing: "roads_major_casing_late",
  roads_bridges_minor: "roads_minor",
  roads_bridges_link: "roads_link",
  roads_bridges_major: "roads_major",
  roads_bridges_highway_casing: "roads_highway_casing_late",
  roads_bridges_highway: "roads_highway",
}
const BRIDGE_BORDER_COLOR = "#6b6b6b"
const BRIDGE_BORDER_WIDTH = [
  "interpolate",
  ["exponential", 1.6],
  ["zoom"],
  12,
  0.5,
  15,
  1.5,
  18,
  3,
]

const isBridgeBorder = ({id}) =>
  id.startsWith("roads_bridges_") && id.endsWith("_casing")

const getBridgePaint = (layer, styleLayers) => {
  const roadLayerId = ROAD_LAYER_ID_BY_BRIDGE_LAYER_ID[layer.id]
  const roadLayer = styleLayers.find(({id}) => id === roadLayerId)
  const paint = roadLayer ? roadLayer.paint : layer.paint
  if (!isBridgeBorder(layer)) return paint

  return {
    ...paint,
    "line-color": BRIDGE_BORDER_COLOR,
    "line-width": BRIDGE_BORDER_WIDTH,
  }
}

const buildCoastlineLayer = (id, color, width) => ({
  id: `coastline_${id}`,
  type: "line",
  source: BASEMAP_SOURCE,
  "source-layer": "water",
  filter: ["==", ["get", "kind"], "ocean"],
  layout: {"line-join": "round"},
  paint: {"line-color": color, "line-width": width},
})

// The water hides the inner half of the white edge, the blue one straddles the shore
const withCoastline = (waterLayer) => [
  buildCoastlineLayer("white", WHITE, getWidthByZoom(6, 7.5, 16)),
  waterLayer,
  buildCoastlineLayer("blue", COASTLINE_COLOR, getWidthByZoom(2, 2.5, 7)),
]

// Protomaps fades the parks in up to zoom 11, leaving middle zooms almost white
const FILL_OPACITY_BY_LAYER_ID = {landuse_park: 1}

const adjustLayers = (styleLayers) =>
  styleLayers.flatMap((layer) => {
    if (layer.id === "water") return withCoastline(layer)
    if (layer.id in FILL_OPACITY_BY_LAYER_ID) {
      return [
        {
          ...layer,
          paint: {
            ...layer.paint,
            "fill-opacity": FILL_OPACITY_BY_LAYER_ID[layer.id],
          },
        },
      ]
    }
    if (layer.id.startsWith("places_")) {
      return [
        {
          ...layer,
          paint: {...layer.paint, "text-halo-color": LABEL_HALO_COLOR},
        },
      ]
    }
    if (MIN_ZOOM_BY_LAYER_ID[layer.id]) {
      return [{...layer, minzoom: MIN_ZOOM_BY_LAYER_ID[layer.id]}]
    }
    if (layer.id.startsWith("roads_bridges_")) {
      return [{...layer, paint: getBridgePaint(layer, styleLayers)}]
    }

    return [layer]
  })

const hideRoadsZoomedOut = (layer) =>
  layer.id.startsWith("roads_")
    ? {...layer, minzoom: Math.max(layer.minzoom || 0, ROADS_MIN_ZOOM)}
    : layer

const basemapLayers = adjustLayers(
  layers(BASEMAP_SOURCE, BASEMAP_FLAVOR, {lang: "fr"}),
).map(hideRoadsZoomedOut)

export const ROADS_LAYER = "roads_minor_service_casing"

export const LABELS_LAYER = basemapLayers.find(
  (layer) => layer.type === "symbol",
).id

const LOCAL_BASEMAP_URL = "/basemap.pmtiles"
const EMPTY_TILE = {data: new Uint8Array()}

const getOnlineTileUrl = (z, x, y) =>
  `https://api.protomaps.com/tiles/v4/${z}/${x}/${y}.mvt?key=${process.env.NEXT_PUBLIC_PROTOMAPS_KEY}`

// The local file only covers far zooms, the API serves the rest
const getTileFromFileOrApi = async (archive, {url}, {signal}) => {
  const [z, x, y] = url.replace("basemap://", "").split("/").map(Number)
  const tile = await archive.getZxy(z, x, y, signal)

  if (tile) return {data: new Uint8Array(tile.data)}

  try {
    const response = await fetch(getOnlineTileUrl(z, x, y), {signal})

    return response.ok ? {data: await response.arrayBuffer()} : EMPTY_TILE
  } catch (error) {
    if (error.name === "AbortError") throw error

    return EMPTY_TILE
  }
}

let isWorkerUrlSet = false
let isProtocolSet = false

// The bundler breaks the worker path MapLibre computes, so use the copied file
const setupWorker = () => {
  if (!isWorkerUrlSet) {
    setWorkerUrl(
      `${window.location.origin}/maplibre-gl-worker-${getVersion()}.mjs`,
    )
    isWorkerUrlSet = true
  }
}

const setupProtocol = () => {
  if (isProtocolSet) return

  const archive = new PMTiles(`${window.location.origin}${LOCAL_BASEMAP_URL}`)
  addProtocol("basemap", (params, abortController) =>
    getTileFromFileOrApi(archive, params, abortController),
  )
  isProtocolSet = true
}

// MapLibre needs absolute URLs for fonts and icons
export const getBasemapStyle = () => {
  // Maps are also prerendered on the server
  if (typeof window === "undefined") return

  setupWorker()
  setupProtocol()
  const assets = `${window.location.origin}/basemap-assets`

  return {
    version: 8,
    glyphs: `${assets}/fonts/{fontstack}/{range}.pbf`,
    sprite: `${assets}/sprites/light`,
    sources: {
      [BASEMAP_SOURCE]: {
        type: "vector",
        // Not `pmtiles://`, whose bounds would hide the online tiles
        tiles: ["basemap://{z}/{x}/{y}"],
        maxzoom: BASEMAP_MAX_ZOOM,
        attribution:
          '<a href="https://protomaps.com">Protomaps</a> © <a href="https://openstreetmap.org">OpenStreetMap</a>',
      },
    },
    layers: basemapLayers,
  }
}
