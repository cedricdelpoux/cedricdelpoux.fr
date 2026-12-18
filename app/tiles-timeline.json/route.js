import {getTilesTimeline} from "../../src/sources/strava"

export const dynamic = "force-static"

// Out of the page props, which would carry every new tile
export const GET = async () => Response.json(await getTilesTimeline())
