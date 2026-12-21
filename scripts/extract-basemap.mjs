import {execFileSync} from "node:child_process"

// Requires the `pmtiles` CLI (brew install pmtiles)
const BBOX = "-2.0,42.3,4.0,45.0"
// Closer zooms come from the online API
const MAXZOOM = 9
const OUTPUT = new URL("../public/basemap.pmtiles", import.meta.url).pathname

const response = await fetch("https://build-metadata.protomaps.dev/builds.json")
const builds = await response.json()
const {key} = builds[builds.length - 1]

console.log(`Extracting ${key}, bbox ${BBOX}, up to zoom ${MAXZOOM}`)

execFileSync(
  "pmtiles",
  [
    "extract",
    `https://build.protomaps.com/${key}`,
    OUTPUT,
    `--bbox=${BBOX}`,
    `--maxzoom=${MAXZOOM}`,
  ],
  {stdio: "inherit"},
)
