import {getMapActivities} from "../../src/sources/strava"

export const dynamic = "force-static"

// Out of the page props, which they would double in size
export const GET = async () => {
  const tracks = {}

  ;(await getMapActivities()).forEach(({id, map}) => {
    const encoded = map?.polyline || map?.summary_polyline

    if (encoded) tracks[id] = encoded
  })

  return Response.json(tracks)
}
