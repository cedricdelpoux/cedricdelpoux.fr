import chroma from "chroma-js"

const EARTH = "#f1ede3"
// Pale, to stay behind the activities
const toPaleVegetation = (hex) => chroma.mix(EARTH, hex, 0.6).hex()

// The colors of the Stravart basemap
const PALETTE = {
  earth: EARTH,
  water: "#aecfe2",
  forest: toPaleVegetation("#b2c29e"),
  grass: toPaleVegetation("#c0ccac"),
  grassland: toPaleVegetation("#d8e0cc"),
  scrub: toPaleVegetation("#dcdcbc"),
  farmland: "#ecece0",
  sand: "#e2e0d7",
  hospital: "#e4dad9",
  industrial: "#d1dde1",
  school: "#e4ded7",
  aerodrome: "#dadbdf",
  runway: "#e9e9ed",
  building: "#cccccc",
  road: "#ffffff",
  minorRoad: "#ebebeb",
  tunnel: "#d5d5d5",
  roadCasing: "#e0e0e0",
  bridgeCasing: "#6b6b6b",
  railway: "#a7b1b3",
  boundary: "#adadad",
  halo: "#ffffff",
  roadLabel: "#91888b",
  waterLabel: "#728dd4",
  cityLabel: "#5c5c5c",
  placeLabel: "#8f8f8f",
  stateLabel: "#b3b3b3",
  countryLabel: "#a3a3a3",
}

export const MAP_BACKGROUND = PALETTE.earth
// The layers the activities and the tiles are drawn under
export const ROADS_LAYER = "road-casing"
export const LABELS_LAYER = "road-label"

// The main roads would otherwise cross every zoomed out view
const ROADS_MIN_ZOOM = 9
const BRIDGE_MIN_ZOOM = 12

const ROAD_CLASSES = {
  highway: ["motorway", "trunk"],
  major: ["primary", "secondary", "tertiary"],
  link: [
    "motorway_link",
    "trunk_link",
    "primary_link",
    "secondary_link",
    "tertiary_link",
  ],
  minor: ["street", "street_limited"],
  service: ["service", "pedestrian"],
  path: ["track", "path"],
}
const ROAD_ZOOMS = [9, 12, 13.5, 15, 18]
const ROAD_WIDTHS = {
  highway: [1.35, 1.6, 2.9, 5, 15],
  major: [0.5, 1.6, 2.2, 3, 13],
  link: [0, 0, 1, 3, 11],
  minor: [0, 0.3, 1, 2, 11],
  service: [0, 0, 0.4, 1.5, 8],
  path: [0.5, 0.5, 0.5, 1, 6],
}
const CASING_WIDTHS = {
  highway: [3.35, 3.6, 5, 7.5, 19],
  major: [0.5, 3.6, 4.2, 5, 15],
  link: [0, 0, 2.5, 6, 14],
  minor: [0, 0.3, 3, 4, 13],
  service: [0, 0, 2, 3, 10],
  path: [0, 0, 0, 0, 0],
}
const BRIDGE_ZOOMS = [12, 15, 18]
const BRIDGE_BORDERS = [0.5, 1.5, 3]
const BRIDGE_CASING_WIDTHS = Object.fromEntries(
  Object.entries(ROAD_WIDTHS).map(([group, widths]) => [
    group,
    BRIDGE_ZOOMS.map(
      (zoom, index) =>
        widths[ROAD_ZOOMS.indexOf(zoom)] + 2 * BRIDGE_BORDERS[index]
    ),
  ])
)

const matchRoadClass = (values, fallback) => [
  "match",
  ["get", "class"],
  ...Object.entries(ROAD_CLASSES).flatMap(([group, classes]) => [
    classes,
    values[group],
  ]),
  fallback,
]

const getRoadWidth = (widths, zooms = ROAD_ZOOMS) => [
  "interpolate",
  ["exponential", 1.6],
  ["zoom"],
  ...zooms.flatMap((zoom, index) => [
    zoom,
    matchRoadClass(
      Object.fromEntries(
        Object.entries(widths).map(([group, steps]) => [group, steps[index]])
      ),
      0
    ),
  ]),
]

const ROAD_FILTER = [
  "match",
  ["get", "class"],
  Object.values(ROAD_CLASSES).flat(),
  true,
  false,
]
const BRIDGE_FILTER = ["==", ["get", "structure"], "bridge"]

const withTunnelColor = (color) => [
  "case",
  ["==", ["get", "structure"], "tunnel"],
  PALETTE.tunnel,
  color,
]

const ROAD_COLOR = withTunnelColor(
  matchRoadClass(
    {
      highway: PALETTE.road,
      major: PALETTE.road,
      link: PALETTE.road,
      minor: PALETTE.road,
      service: PALETTE.minorRoad,
      path: PALETTE.minorRoad,
    },
    PALETTE.minorRoad
  )
)

const buildRoadLayer = (id, filter, paint, minzoom = ROADS_MIN_ZOOM) => ({
  id,
  type: "line",
  source: "composite",
  "source-layer": "road",
  minzoom,
  filter: [
    "all",
    ["==", ["geometry-type"], "LineString"],
    ...(filter ? [filter] : []),
  ],
  layout: {"line-join": "round"},
  paint,
})

const buildFillLayer = (id, sourceLayer, classes, color, paint) => ({
  id,
  type: "fill",
  source: "composite",
  "source-layer": sourceLayer,
  ...(classes && {
    filter: ["match", ["get", "class"], classes, true, false],
  }),
  paint: {"fill-color": color, ...paint},
})

const buildBoundaryLayer = (id, level, width) => ({
  id,
  type: "line",
  source: "composite",
  "source-layer": "admin",
  filter: [
    "all",
    ["==", ["get", "admin_level"], level],
    ["==", ["get", "maritime"], "false"],
    ["match", ["get", "worldview"], ["all", "US"], true, false],
  ],
  paint: {
    "line-color": PALETTE.boundary,
    "line-width": width,
    "line-dasharray": [2, 1],
  },
})

const buildLabelLayer = (
  id,
  sourceLayer,
  {layout, color, halo = PALETTE.halo, ...layer}
) => ({
  id,
  type: "symbol",
  source: "composite",
  "source-layer": sourceLayer,
  ...layer,
  layout: {
    "text-field": ["get", "name"],
    "text-font": ["DIN Pro Regular", "Arial Unicode MS Regular"],
    "text-size": 12,
    ...layout,
  },
  paint: {"text-color": color, "text-halo-color": halo, "text-halo-width": 1},
})

const getPlaceFilter = (placeClass, maxFilterRank) => [
  "all",
  ["==", ["get", "class"], placeClass],
  ["<=", ["get", "filterrank"], maxFilterRank],
]

export const MAP_STYLE = {
  version: 8,
  glyphs: "mapbox://fonts/mapbox/{fontstack}/{range}.pbf",
  sources: {
    composite: {
      type: "vector",
      url: "mapbox://mapbox.mapbox-streets-v8,mapbox.mapbox-terrain-v2",
    },
  },
  layers: [
    {
      id: "background",
      type: "background",
      paint: {"background-color": PALETTE.earth},
    },
    // The forests of the far zooms, before `landuse` gets detailed
    buildFillLayer(
      "landcover",
      "landcover",
      ["wood", "scrub", "grass", "crop"],
      [
        "match",
        ["get", "class"],
        "wood",
        PALETTE.forest,
        "scrub",
        PALETTE.scrub,
        "grass",
        PALETTE.grassland,
        PALETTE.farmland,
      ],
      {
        "fill-opacity": ["interpolate", ["linear"], ["zoom"], 10, 1, 12, 0],
        "fill-antialias": false,
      }
    ),
    buildFillLayer(
      "landuse",
      "landuse",
      [
        "wood",
        "scrub",
        "grass",
        "park",
        "cemetery",
        "pitch",
        "agriculture",
        "sand",
        "hospital",
        "industrial",
        "school",
        "airport",
      ],
      [
        "match",
        ["get", "class"],
        "wood",
        PALETTE.forest,
        "scrub",
        PALETTE.scrub,
        "agriculture",
        PALETTE.farmland,
        "sand",
        PALETTE.sand,
        "hospital",
        PALETTE.hospital,
        "industrial",
        PALETTE.industrial,
        "school",
        PALETTE.school,
        "airport",
        PALETTE.aerodrome,
        PALETTE.grass,
      ]
    ),
    {
      id: "waterway",
      type: "line",
      source: "composite",
      "source-layer": "waterway",
      minzoom: 9,
      paint: {
        "line-color": PALETTE.water,
        "line-width": [
          "interpolate",
          ["exponential", 1.6],
          ["zoom"],
          9,
          0.5,
          18,
          12,
        ],
      },
    },
    buildFillLayer("water", "water", null, PALETTE.water),
    {
      id: "runway",
      type: "line",
      source: "composite",
      "source-layer": "aeroway",
      filter: ["==", ["geometry-type"], "LineString"],
      paint: {
        "line-color": PALETTE.runway,
        "line-width": [
          "interpolate",
          ["exponential", 1.6],
          ["zoom"],
          10,
          0,
          12,
          4,
          18,
          30,
        ],
      },
    },
    buildFillLayer("building", "building", null, PALETTE.building, {
      "fill-opacity": 0.5,
    }),
    buildRoadLayer("road-casing", ROAD_FILTER, {
      "line-color": PALETTE.roadCasing,
      "line-width": getRoadWidth(CASING_WIDTHS),
    }),
    buildRoadLayer("road", ROAD_FILTER, {
      "line-color": ROAD_COLOR,
      "line-width": getRoadWidth(ROAD_WIDTHS),
    }),
    buildRoadLayer(
      "railway",
      ["match", ["get", "class"], ["major_rail", "minor_rail"], true, false],
      {
        "line-color": PALETTE.railway,
        "line-opacity": 0.5,
        "line-dasharray": [0.3, 0.75],
        "line-width": [
          "interpolate",
          ["exponential", 1.6],
          ["zoom"],
          9,
          1,
          18,
          9,
        ],
      }
    ),
    buildRoadLayer(
      "bridge-casing",
      ["all", BRIDGE_FILTER, ROAD_FILTER],
      {
        "line-color": PALETTE.bridgeCasing,
        "line-width": getRoadWidth(BRIDGE_CASING_WIDTHS, BRIDGE_ZOOMS),
      },
      BRIDGE_MIN_ZOOM
    ),
    buildRoadLayer(
      "bridge",
      ["all", BRIDGE_FILTER, ROAD_FILTER],
      {"line-color": ROAD_COLOR, "line-width": getRoadWidth(ROAD_WIDTHS)},
      BRIDGE_MIN_ZOOM
    ),
    buildBoundaryLayer("boundary-country", 0, 0.7),
    buildBoundaryLayer("boundary-state", 1, 0.4),
    buildLabelLayer("road-label", "road", {
      minzoom: 11,
      filter: ROAD_FILTER,
      color: PALETTE.roadLabel,
      layout: {"symbol-placement": "line"},
    }),
    buildLabelLayer("road-number", "road", {
      minzoom: 12,
      filter: ["has", "ref"],
      color: PALETTE.cityLabel,
      layout: {
        "symbol-placement": "line",
        "text-field": ["get", "ref"],
        "text-rotation-alignment": "viewport",
        "text-size": 10,
      },
    }),
    buildLabelLayer("water-label", "natural_label", {
      filter: [
        "match",
        ["get", "class"],
        ["ocean", "sea", "bay", "water", "reservoir", "river"],
        true,
        false,
      ],
      color: PALETTE.waterLabel,
      halo: PALETTE.water,
      layout: {"text-font": ["DIN Pro Italic", "Arial Unicode MS Regular"]},
    }),
    buildLabelLayer("subplace-label", "place_label", {
      minzoom: 11,
      filter: getPlaceFilter("settlement_subdivision", 3),
      color: PALETTE.placeLabel,
      layout: {
        "text-size": ["interpolate", ["linear"], ["zoom"], 11, 9, 16, 15],
      },
    }),
    buildLabelLayer("state-label", "place_label", {
      maxzoom: 9,
      filter: ["==", ["get", "class"], "state"],
      color: PALETTE.stateLabel,
      layout: {
        "text-size": ["interpolate", ["linear"], ["zoom"], 3, 11, 7, 16],
      },
    }),
    buildLabelLayer("city-label", "place_label", {
      filter: getPlaceFilter("settlement", 2),
      color: PALETTE.cityLabel,
      layout: {
        "symbol-sort-key": ["get", "symbolrank"],
        "text-size": [
          "interpolate",
          ["linear"],
          ["zoom"],
          6,
          ["case", ["<", ["get", "symbolrank"], 11], 14, 11],
          14,
          ["case", ["<", ["get", "symbolrank"], 11], 20, 15],
        ],
      },
    }),
    buildLabelLayer("country-label", "place_label", {
      maxzoom: 7,
      filter: ["==", ["get", "class"], "country"],
      color: PALETTE.countryLabel,
      layout: {"text-font": ["DIN Pro Medium", "Arial Unicode MS Regular"]},
    }),
  ],
}
