import {tileToCoords} from "strava-tiles/tiles"

const nextYearMonth = (yearMonth) => {
  const [year, month] = yearMonth.split("-").map(Number)

  return month === 12
    ? `${year + 1}-01`
    : `${year}-${String(month + 1).padStart(2, "0")}`
}

export const getMonthlyTiles = (timeline) => {
  if (timeline.length === 0) return []

  const monthly = []
  let count = 0
  let index = 0
  let yearMonth = timeline[0].yearMonth
  const last = timeline[timeline.length - 1].yearMonth

  while (yearMonth <= last) {
    const month =
      timeline[index].yearMonth === yearMonth
        ? timeline[index++]
        : {
            yearMonth,
            square: monthly[monthly.length - 1].square,
            new: [],
            squareGain: [],
          }

    count += month.new.length
    monthly.push({...month, count})

    yearMonth = nextYearMonth(yearMonth)
  }

  return monthly
}

export const statusAt = (featureMonth, month) =>
  featureMonth < month ? "old" : featureMonth === month ? "new" : null

const edgeStatus = (a, b) =>
  a === b ? null : a === "new" || b === "new" ? "new" : "old"

const tileKey = ({x, y}) => `${x}-${y}`

// One segment per side of a tile draws the borders without computing the
// outline at each month, which takes a third of a second
export const getTimelineTiles = (monthly) => {
  const tileMonths = new Map()
  const tiles = []
  const tileIdsByMonth = monthly.map((month, monthIndex) =>
    month.new.map((tile) => {
      tileMonths.set(tileKey(tile), monthIndex)
      tiles.push(tile)

      return tiles.length - 1
    })
  )

  const edges = []
  const edgeIdsByMonth = monthly.map(() => [])
  const edgeKeys = new Set()
  const monthOf = (tile) => tileMonths.get(tileKey(tile)) ?? Infinity
  const addEdge = (key, from, to, a, b) => {
    if (edgeKeys.has(key)) return

    const months = [monthOf(a), monthOf(b)]
    const id = edges.length

    edgeKeys.add(key)
    edges.push({months, coordinates: [from, to]})
    new Set(months).forEach(
      (month) => month !== Infinity && edgeIdsByMonth[month].push(id)
    )
  }

  tiles.forEach(({x, y}) => {
    const [bottomRight, topRight, topLeft, bottomLeft] = tileToCoords({x, y})

    addEdge(`h${x}-${y}`, topLeft, topRight, {x, y: y - 1}, {x, y})
    addEdge(`h${x}-${y + 1}`, bottomLeft, bottomRight, {x, y}, {x, y: y + 1})
    addEdge(`v${x}-${y}`, topLeft, bottomLeft, {x: x - 1, y}, {x, y})
    addEdge(`v${x + 1}-${y}`, topRight, bottomRight, {x, y}, {x: x + 1, y})
  })

  return {
    tilesData: {
      type: "FeatureCollection",
      features: tiles.map((tile, id) => ({
        type: "Feature",
        id,
        geometry: {type: "Polygon", coordinates: [tileToCoords(tile)]},
      })),
    },
    tileIdsByMonth,
    getTileState: (id, month) => {
      const {x, y} = tiles[id]

      return {status: statusAt(tileMonths.get(tileKey({x, y})), month)}
    },
    edgesData: {
      type: "FeatureCollection",
      features: edges.map(({coordinates}, id) => ({
        type: "Feature",
        id,
        geometry: {type: "LineString", coordinates},
      })),
    },
    edgeIdsByMonth,
    getEdgeState: (id, month) => {
      const [a, b] = edges[id].months

      return {status: edgeStatus(statusAt(a, month), statusAt(b, month))}
    },
  }
}

const getDeclutterCoordinates = ({parts, stubs}) => [
  ...parts.flat(),
  ...stubs.flatMap(({coordinates}) => coordinates),
]

const KM_PER_DEGREE = 111
// Items further apart than this belong to different zones
const ZONE_DISTANCE_KM = 150

const getBounds = (coordinates) =>
  coordinates.reduce(
    ([[west, south], [east, north]], [lng, lat]) => [
      [Math.min(west, lng), Math.min(south, lat)],
      [Math.max(east, lng), Math.max(north, lat)],
    ],
    [coordinates[0], coordinates[0]]
  )

export const mergeBounds = (a, b) => getBounds([...a, ...b])

const getDistanceKm = (a, b) => {
  const latGap = Math.max(0, a[0][1] - b[1][1], b[0][1] - a[1][1])
  const lngGap = Math.max(0, a[0][0] - b[1][0], b[0][0] - a[1][0])
  const meanLat = (a[0][1] + a[1][1] + b[0][1] + b[1][1]) / 4

  return (
    Math.hypot(latGap, lngGap * Math.cos((meanLat * Math.PI) / 180)) *
    KM_PER_DEGREE
  )
}

export const getCenter = ([[west, south], [east, north]]) => [
  (west + east) / 2,
  (south + north) / 2,
]

const getMonthItems = ({yearMonth, new: newTiles}, activities) => [
  ...activities
    .filter(
      ({date_year_month: month, declutter}) =>
        month === yearMonth && declutter && !declutter.hidden
    )
    .map(({declutter}) => getDeclutterCoordinates(declutter))
    .filter((coordinates) => coordinates.length > 0)
    .map((coordinates) => ({
      bounds: getBounds(coordinates),
      activitiesCount: 1,
      tilesCount: 0,
    })),
  ...newTiles.map((tile) => ({
    bounds: getBounds(tileToCoords(tile)),
    activitiesCount: 0,
    tilesCount: 1,
  })),
]

const addToZones = (zones, item) => {
  const near = zones.filter(
    (zone) => getDistanceKm(zone.bounds, item.bounds) <= ZONE_DISTANCE_KM
  )
  const merged = [item, ...near].reduce((zone, other) => ({
    bounds: mergeBounds(zone.bounds, other.bounds),
    activitiesCount: zone.activitiesCount + other.activitiesCount,
    tilesCount: zone.tilesCount + other.tilesCount,
  }))

  return [...zones.filter((zone) => !near.includes(zone)), merged]
}

export const getSquareBounds = ({square}) =>
  square?.size > 0 ? getBounds(tileToCoords(square)) : null

// Busiest zone first (activities, then tiles)
export const getMonthZones = (month, activities) =>
  getMonthItems(month, activities)
    .reduce(addToZones, [])
    .sort(
      (a, b) =>
        b.activitiesCount - a.activitiesCount || b.tilesCount - a.tilesCount
    )
    .map((zone) => ({...zone, center: getCenter(zone.bounds)}))
