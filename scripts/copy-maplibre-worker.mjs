import {copyFileSync} from "node:fs"
import {createRequire} from "node:module"

const require = createRequire(import.meta.url)
const {version} = require("maplibre-gl/package.json")
const dist = new URL("../node_modules/maplibre-gl/dist/", import.meta.url)

// The version in the name avoids a cached worker of another version
copyFileSync(
  new URL("maplibre-gl-worker.mjs", dist),
  new URL(`../public/maplibre-gl-worker-${version}.mjs`, import.meta.url),
)
