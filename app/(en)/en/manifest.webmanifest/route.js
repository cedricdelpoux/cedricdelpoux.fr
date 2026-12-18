import {getManifest} from "../../../../src/config/manifest"

export const dynamic = "force-static"

export const GET = () =>
  new Response(JSON.stringify(getManifest("en")), {
    headers: {"Content-Type": "application/manifest+json"},
  })
