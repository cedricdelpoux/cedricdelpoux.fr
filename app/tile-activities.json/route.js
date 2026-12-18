import {getTileActivities} from "strava-tiles"

import {getMapActivities} from "../../src/sources/strava"

export const dynamic = "force-static"

export const GET = async () =>
  Response.json(getTileActivities(await getMapActivities()))
