import {getTilesGains} from "../../src/sources/strava"

export const dynamic = "force-static"

// What each month added to the big square, only read by the year stories
export const GET = async () => Response.json(await getTilesGains())
