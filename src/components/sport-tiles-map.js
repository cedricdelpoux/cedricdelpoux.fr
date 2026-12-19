"use client"

import "mapbox-gl/dist/mapbox-gl.css"

import polyline from "@mapbox/polyline"
import chroma from "chroma-js"
import {useCallback, useEffect, useMemo, useRef, useState} from "react"
import {FormattedMessage, useIntl} from "react-intl"
import MapGL, {
  FullscreenControl,
  NavigationControl,
  Popup,
  ScaleControl,
} from "react-map-gl/mapbox"
import {latToY, lngToX} from "strava-tiles/map"

import {mapColors} from "../config/map-colors"
import {colors, defaultTheme, themes} from "../config/theme"
import {useCssColor} from "../hooks/use-css-color"
import {useJson} from "../hooks/use-json"
import {useSsrLayoutEffect} from "../hooks/use-ssr-layout-effect"
import {cn} from "../utils/cn"
import {
  getCenter,
  getMonthZones,
  getSquareBounds,
  mergeBounds,
} from "../utils/tiles-timeline"
import {Button} from "./button"
import {MapBoundsVisibility, MapFitBounds} from "./map-fit-bounds"
import {MapLegend} from "./map-legend"
import {MapSquareToggle} from "./map-square-toggle"
import {MapZoneBubbles} from "./map-zone-bubbles"
import Modal from "./modal"
import {
  getActivityMonths,
  SportActivitiesMapLayer,
  SportMonthTracksMapLayer,
  SportNewTracksMapLayer,
  SportTracksMapLayer,
} from "./sport-activities-map-layer"
import {SportActivityPopup} from "./sport-activity-popup"
import {SportTableActivities} from "./sport-table-activities"
import {
  SportCoverShadowMapLayer,
  SportGainsMapLayer,
  SportTilesMapLayer,
  SportTimelineTilesMapLayer,
} from "./sport-tiles-map-layer"
import {Text} from "./text"
import {View} from "./view"

const EMPTY = []

const decodedTracks = new Map()
const decodeTrack = (encodedTracks, id) => {
  if (!decodedTracks.has(id)) {
    decodedTracks.set(
      id,
      encodedTracks[id] && {
        id,
        coordinates: polyline
          .decode(encodedTracks[id])
          .map(([lat, lng]) => [lng, lat]),
      }
    )
  }

  return decodedTracks.get(id)
}

const useTracks = (encodedTracks, ids) =>
  useMemo(
    () =>
      encodedTracks
        ? ids.map((id) => decodeTrack(encodedTracks, id)).filter(Boolean)
        : EMPTY,
    [encodedTracks, ids]
  )

// Hidden activities included, loaded on the first right click (see `tile-activities.json`)
const useTileActivityIds = (tile) => {
  const index = useRef(null)
  const [ids, setIds] = useState(null)

  useEffect(() => {
    if (!tile) return

    const key = `${tile.x}-${tile.y}`

    if (index.current) {
      setIds(index.current[key] || EMPTY)
      return
    }

    let isCurrent = true
    setIds(null)
    fetch("/tile-activities.json")
      .then((response) => response.json())
      .then((loaded) => {
        index.current = loaded
        if (isCurrent) setIds(loaded[key] || EMPTY)
      })
      .catch(() => isCurrent && setIds(EMPTY))

    return () => {
      isCurrent = false
    }
  }, [tile])

  return ids
}

const TILES_COLORS = {old: colors.secondary, new: colors.primary}
const DEFAULT_COVERED_COLOR = themes[defaultTheme].colors.backgroundLight
// Under the `s` breakpoint, the map is too small for the popup of an activity
const NARROW_QUERY = "(max-width: 511px)"

const getEdgeColor = (color) =>
  chroma(color).luminance() < 0.4
    ? chroma(color).brighten(0.8).hex()
    : chroma(color).darken(0.6).hex()
const INTERACTIVE_LAYER_IDS = ["activities_hit", "new-tracks_hit"]

export const SportTilesMap = ({
  className,
  activities,
  tiles,
  useOutlines = false,
  // From `getMonthlyTiles`, in place of `tiles`
  monthly,
  monthIndex,
  showActivities = false,
  showTiles = false,
  showGains = false,
  showMonthTracks = false,
  fitMonth = false,
  withControls = false,
  // Debug only, to remove
  withNavigation = false,
  initialZoom = 7.3,
  // A narrower map zooms out to show the same area as at this width
  initialZoomWidth,
  controls,
  fullscreenContainer,
}) => {
  const intl = useIntl()
  const mapRef = useRef(null)
  const [loadedMap, setLoadedMap] = useState(null)
  // A map removed by a remount (Strict Mode) can still report its load
  const mapLoaded = !!loadedMap?.style && loadedMap === mapRef.current?.getMap()
  // A left click on a track lists the activities under it, a right click
  // anywhere lists the ones going through that tile, hidden ones included.
  // Either way, the whole tracks of the listed activities are drawn.
  const [results, setResults] = useState(null)
  const [selectedTile, setSelectedTile] = useState(null)
  const [tileSelectedIds, setTileSelectedIds] = useState(EMPTY)
  const [isShowingAll, setIsShowingAll] = useState(false)
  const coveredColor = useCssColor("--background-light", DEFAULT_COVERED_COLOR)

  const yearMonth = monthly?.[monthIndex]?.yearMonth
  const yearMonths = useMemo(
    () => monthly?.map((month) => month.yearMonth),
    [monthly]
  )
  const activityMonths = useMemo(
    () => getActivityMonths(activities || EMPTY, yearMonths),
    [activities, yearMonths]
  )
  // Without a timeline, every activity is an old one
  const activitiesMonthIndex = monthly ? monthIndex : 1

  const activitiesById = useMemo(
    () =>
      new Map((activities || []).map((activity) => [activity.id, activity])),
    [activities]
  )

  const tileActivityIds = useTileActivityIds(selectedTile)
  const tileActivities = useMemo(() => {
    if (!tileActivityIds) return null

    const ids = new Set(tileActivityIds)

    return (activities || []).filter(
      (activity) =>
        ids.has(activity.id) &&
        (!yearMonth || activity.date_year_month <= yearMonth)
    )
  }, [tileActivityIds, activities, yearMonth])
  const hiddenIds = useMemo(
    () =>
      new Set(
        (tileActivities || EMPTY)
          .filter((activity) => activity.declutter?.hidden)
          .map((activity) => activity.id)
      ),
    [tileActivities]
  )

  const trackIds = useMemo(() => {
    if (selectedTile) {
      return isShowingAll
        ? (tileActivities || EMPTY).map((activity) => activity.id)
        : tileSelectedIds
    }

    return results ? results.activities.map((activity) => activity.id) : EMPTY
  }, [selectedTile, isShowingAll, tileActivities, tileSelectedIds, results])
  const encodedTracks = useJson("/tracks.json", showActivities)
  const tracks = useTracks(encodedTracks, trackIds)

  // The declutter may have cut them down to nothing, and the month's new
  // tiles would then show no track
  const newIds = useMemo(
    () =>
      monthly
        ? (activities || [])
            .filter((activity) => activity.declutter && activity.hasTiles)
            .map((activity) => activity.id)
        : EMPTY,
    [activities, monthly]
  )
  const newTracks = useTracks(encodedTracks, newIds)
  // Until they are loaded, the decluttered ones stay drawn
  const newTrackIds = useMemo(
    () => newTracks.map((track) => track.id),
    [newTracks]
  )

  const [openedTrack, setOpenedTrack] = useState(null)
  const closeTrack = useCallback(() => setOpenedTrack(null), [])
  const openTrack = useCallback(
    (id, lngLat) => setOpenedTrack({id, lngLat}),
    []
  )
  const openedActivity = openedTrack && activitiesById.get(openedTrack.id)
  const [isNarrow, setIsNarrow] = useState(false)

  useEffect(() => {
    const query = window.matchMedia(NARROW_QUERY)
    const update = () => setIsNarrow(query.matches)

    update()
    query.addEventListener("change", update)

    return () => query.removeEventListener("change", update)
  }, [])

  useEffect(closeTrack, [yearMonth, closeTrack])
  useEffect(() => {
    const handleKeyDown = ({key}) => key === "Escape" && closeTrack()

    window.addEventListener("keydown", handleKeyDown)

    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [closeTrack])

  const monthActivities = useMemo(
    () =>
      (activities || EMPTY).filter(
        (activity) => activity.date_year_month === yearMonth
      ),
    [activities, yearMonth]
  )
  const zones = useMemo(
    () =>
      fitMonth && monthly?.[monthIndex]
        ? getMonthZones(monthly[monthIndex], activities || EMPTY)
        : EMPTY,
    [fitMonth, monthly, monthIndex, activities]
  )
  const squareBounds = useMemo(
    () =>
      fitMonth && monthly?.[monthIndex]
        ? getSquareBounds(monthly[monthIndex])
        : null,
    [fitMonth, monthly, monthIndex]
  )
  // A month change goes back to its main zone
  const [selectedView, setSelectedView] = useState({
    monthIndex,
    zoneIndex: 0,
    isSquareShown: false,
  })
  const isCurrentMonth = selectedView.monthIndex === monthIndex
  const activeZoneIndex = isCurrentMonth ? selectedView.zoneIndex : 0
  const isSquareShown =
    zones.length === 0 || (isCurrentMonth && selectedView.isSquareShown)
  const activeZoneBounds = zones[activeZoneIndex]?.bounds
  const activeBounds = useMemo(() => {
    if (!isSquareShown) return activeZoneBounds

    return activeZoneBounds && squareBounds
      ? mergeBounds(activeZoneBounds, squareBounds)
      : squareBounds
  }, [isSquareShown, activeZoneBounds, squareBounds])
  const [isSquareInView, setIsSquareInView] = useState(true)

  // The click handler of a layer is the one it was added with
  const yearMonthRef = useRef(yearMonth)
  yearMonthRef.current = yearMonth

  const handleActivitiesClick = useCallback(
    (e) => {
      // The map reports every click, not only the ones on a track
      if (!e.features?.length) return

      setSelectedTile(null)
      setResults({
        coordinates: {
          latitude: e.lngLat.lat,
          longitude: e.lngLat.lng,
        },
        activities: [
          ...new Set(e.features.map(({properties}) => properties.id)),
        ]
          .map((id) => activitiesById.get(id))
          .filter(
            (activity) =>
              activity &&
              (!yearMonthRef.current ||
                activity.date_year_month <= yearMonthRef.current)
          )
          .sort((a, b) => b.distance - a.distance)
          .slice(0, 10),
      })
    },
    [activitiesById]
  )
  const handleContextMenu = useCallback((e) => {
    e.originalEvent.preventDefault()
    setResults(null)
    setTileSelectedIds(EMPTY)
    setIsShowingAll(false)
    setSelectedTile({
      x: lngToX(e.lngLat.lng),
      y: latToY(e.lngLat.lat),
      lngLat: e.lngLat,
    })
  }, [])
  const toggleTileActivity = useCallback((id) => {
    setIsShowingAll(false)
    setTileSelectedIds((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]
    )
  }, [])
  const tilesColors = useMemo(
    () =>
      showGains
        ? {
            old: coveredColor,
            oldEdge: getEdgeColor(coveredColor),
            new: mapColors.yearAdded,
            newEdge: getEdgeColor(mapColors.yearAdded),
            square: mapColors.squareGain,
          }
        : TILES_COLORS,
    [showGains, coveredColor]
  )
  const selectedTileTiles = useMemo(
    () => (selectedTile ? [selectedTile] : EMPTY),
    [selectedTile]
  )

  const [viewState, setViewState] = useState({
    zoom: initialZoom,
    longitude: 1.343,
    latitude: 43.711,
  })

  const containerRef = useRef(null)
  useSsrLayoutEffect(() => {
    const width = containerRef.current?.offsetWidth
    if (!initialZoomWidth || !width || width >= initialZoomWidth) return

    setViewState((state) => ({
      ...state,
      zoom: initialZoom + Math.log2(width / initialZoomWidth),
    }))
  }, [initialZoom, initialZoomWidth])

  return (
    <View
      ref={containerRef}
      className={cn(
        "relative h-full w-full overflow-hidden rounded-2 [&_.mapboxgl-ctrl-bottom-left]:hidden",
        withNavigation &&
          "[&_.mapboxgl-ctrl-group]:bg-background-light [&_.mapboxgl-ctrl-group_button]:hover:bg-primary [&_.mapboxgl-ctrl-group_button+button]:border-t [&_.mapboxgl-ctrl-group_button+button]:border-text [&_.mapboxgl-ctrl-icon]:invert light:[&_.mapboxgl-ctrl-icon]:invert-0",
        className
      )}
    >
      <MapGL
        ref={mapRef}
        style={{width: "100%", height: "100%"}}
        mapStyle="mapbox://styles/xuopled/cmlopmwg2009x01skbjqg7urz"
        projection="mercator"
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        language={intl.locale}
        // The camera of the year story is driven by `fitBounds`
        {...(fitMonth ? {initialViewState: viewState} : {viewState})}
        onMove={
          withControls ? (event) => setViewState(event.viewState) : undefined
        }
        attributionControl={false}
        onLoad={(event) => setLoadedMap(event.target)}
        interactiveLayerIds={showActivities ? INTERACTIVE_LAYER_IDS : undefined}
        onClick={showActivities ? handleActivitiesClick : undefined}
        onContextMenu={showActivities ? handleContextMenu : undefined}
      >
        {withControls && (
          <>
            <ScaleControl unit="metric" position="bottom-right" />
            <NavigationControl showCompass showZoom position="top-right" />
            {/* The container is only read when the control is created */}
            <FullscreenControl
              key={fullscreenContainer ? "container" : "map"}
              container={fullscreenContainer}
              position="top-right"
            />
          </>
        )}
        {withNavigation && (
          <NavigationControl showCompass showZoom position="bottom-right" />
        )}
        {mapLoaded && controls}
        {mapLoaded && fitMonth && <MapFitBounds bounds={activeBounds} />}
        {mapLoaded && fitMonth && (
          <MapBoundsVisibility
            bounds={squareBounds}
            onChange={setIsSquareInView}
          />
        )}

        {showTiles && mapLoaded && monthly && (
          <SportTimelineTilesMapLayer
            monthly={monthly}
            monthIndex={monthIndex}
            colors={tilesColors}
            withActivities={showActivities}
            isSubtle={showGains}
          />
        )}
        {showTiles && mapLoaded && !monthly && (
          <>
            <SportTilesMapLayer
              id="square"
              tiles={tiles.square}
              outline={useOutlines ? tiles.outlines?.square : undefined}
              color="#428cf4"
            />
            <SportTilesMapLayer
              id="cluster"
              tiles={tiles.cluster}
              outline={useOutlines ? tiles.outlines?.cluster : undefined}
              color="#2ca57e"
            />
            <SportTilesMapLayer
              id="tiles"
              tiles={tiles.rest}
              outline={useOutlines ? tiles.outlines?.rest : undefined}
              color="#ff0000"
            />
            {tiles.new && (
              <SportTilesMapLayer id="new" tiles={tiles.new} color="#ffc107" />
            )}
          </>
        )}
        {showGains && mapLoaded && monthly && (
          <SportCoverShadowMapLayer monthly={monthly} monthIndex={monthIndex} />
        )}
        {showGains && mapLoaded && monthly?.[monthIndex] && (
          <SportGainsMapLayer month={monthly[monthIndex]} />
        )}
        {showMonthTracks && mapLoaded && (
          <SportMonthTracksMapLayer
            id="month-tracks"
            activities={monthActivities}
            selectedId={openedTrack?.id}
            onTrackClick={openTrack}
            onBlankClick={closeTrack}
          />
        )}
        {openedActivity && !isNarrow && (
          <MapPopup
            longitude={openedTrack.lngLat.lng}
            latitude={openedTrack.lngLat.lat}
            onClose={closeTrack}
          >
            <SportActivityPopup activity={openedActivity} />
          </MapPopup>
        )}
        {showActivities && mapLoaded && (
          <>
            <SportActivitiesMapLayer
              id="activities"
              activities={activities}
              activityMonths={activityMonths}
              monthIndex={activitiesMonthIndex}
              replacedIds={newTrackIds}
            />
            <SportNewTracksMapLayer
              id="new-tracks"
              tracks={newTracks}
              activityMonths={activityMonths}
              monthIndex={activitiesMonthIndex}
            />
            <SportTilesMapLayer
              id="selected-tile"
              tiles={selectedTileTiles}
              color={colors.primary}
              fillOpacity={0.15}
              lineOpacity={1}
              lineWidth={2}
            />
            <SportTracksMapLayer id="tracks" tracks={tracks} />
            {results && (
              <MapPopup
                longitude={results.coordinates.longitude}
                latitude={results.coordinates.latitude}
                onClose={() => setResults(null)}
              >
                <SportTableActivities activities={results.activities} />
              </MapPopup>
            )}
            {selectedTile && (
              <MapPopup
                longitude={selectedTile.lngLat.lng}
                latitude={selectedTile.lngLat.lat}
                onClose={() => setSelectedTile(null)}
              >
                <TileActivities
                  activities={tileActivities}
                  hiddenIds={hiddenIds}
                  selectedIds={trackIds}
                  isShowingAll={isShowingAll}
                  onShowAllClick={() => setIsShowingAll((all) => !all)}
                  onActivityClick={toggleTileActivity}
                />
              </MapPopup>
            )}
          </>
        )}
      </MapGL>
      {openedActivity && isNarrow && (
        <Modal isOpen onClose={closeTrack}>
          <SportActivityPopup activity={openedActivity} />
        </Modal>
      )}
      {showGains && monthly?.[monthIndex] && (
        <MapLegend
          newCount={monthly[monthIndex].new.length}
          squareSide={monthly[monthIndex].square?.size}
          previousSquareSide={monthly[monthIndex - 1]?.square?.size}
        />
      )}
      {zones.length > 1 && (
        <MapZoneBubbles
          zones={zones}
          activeIndex={activeZoneIndex}
          fromCenter={getCenter(activeBounds)}
          onSelect={(zoneIndex) =>
            setSelectedView({monthIndex, zoneIndex, isSquareShown: false})
          }
        />
      )}
      {squareBounds &&
        zones.length > 0 &&
        (isSquareShown || !isSquareInView) && (
          <MapSquareToggle
            isSquareShown={isSquareShown}
            onClick={() =>
              setSelectedView({
                monthIndex,
                zoneIndex: activeZoneIndex,
                isSquareShown: !isSquareShown,
              })
            }
          />
        )}
    </View>
  )
}

const MapPopup = ({longitude, latitude, onClose, children}) => (
  <Popup
    longitude={longitude}
    latitude={latitude}
    closeButton={true}
    closeOnClick={false}
    maxWidth="none"
    onClose={onClose}
  >
    <View className="max-w-[calc(100vw-48px)]">{children}</View>
  </Popup>
)

const TileActivities = ({
  activities,
  hiddenIds,
  selectedIds,
  isShowingAll,
  onShowAllClick,
  onActivityClick,
}) => {
  const selected = useMemo(() => new Set(selectedIds), [selectedIds])

  if (!activities) {
    return (
      <Text>
        <FormattedMessage id="sport.map.tile.loading" />
      </Text>
    )
  }

  return (
    <View className="gap-1">
      <View className="mr-3 flex-row items-center justify-between gap-2">
        <Text>
          <FormattedMessage
            id="sport.map.tile.count"
            values={{count: activities.length, hidden: hiddenIds.size}}
          />
        </Text>
        {activities.length > 0 && (
          <Button
            noArrow
            onClick={onShowAllClick}
            text={
              <FormattedMessage
                id={
                  isShowingAll
                    ? "sport.map.tile.hide-all"
                    : "sport.map.tile.show-all"
                }
              />
            }
          />
        )}
      </View>
      {activities.length > 0 && (
        <View className="max-h-[300px] overflow-y-auto">
          <SportTableActivities
            activities={activities}
            onActivityClick={onActivityClick}
            selectedIds={selected}
            mutedIds={hiddenIds}
          />
        </View>
      )}
    </View>
  )
}
