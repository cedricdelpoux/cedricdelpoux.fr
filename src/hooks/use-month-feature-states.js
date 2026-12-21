import {useEffect, useRef} from "react"
import {useMap} from "react-map-gl/maplibre"

// A feature state is only a paint change, the map worker doesn't rebuild its
// tiles. Only the months between the previous one and the new one change.
export const useMonthFeatureStates = (source, idsByMonth, month, getState) => {
  const map = useMap().current?.getMap()
  const applied = useRef(null)

  useEffect(() => {
    if (!map || !idsByMonth) return

    const apply = () => {
      const mapSource = map.getSource(source)

      if (!mapSource) return false

      // A source created again (Strict Mode) has lost the states
      const isUpdate =
        applied.current?.idsByMonth === idsByMonth &&
        applied.current.mapSource === mapSource
      const from = isUpdate ? Math.min(applied.current.month, month) : 0
      const to = isUpdate
        ? Math.max(applied.current.month, month)
        : idsByMonth.length - 1

      for (let index = from; index <= to; index++) {
        idsByMonth[index].forEach((id) =>
          map.setFeatureState({source, id}, getState(id, month))
        )
      }

      applied.current = {idsByMonth, month, mapSource}
      return true
    }

    if (apply()) return

    // At load the source is added after this effect, nothing else retries
    const onSourceData = (event) => {
      if (event.sourceId === source && apply())
        map.off("sourcedata", onSourceData)
    }
    map.on("sourcedata", onSourceData)

    return () => map.off("sourcedata", onSourceData)
  }, [map, source, idsByMonth, month, getState])
}
