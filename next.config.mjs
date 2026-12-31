import {withGoogleDocs} from "next-google-docs"
import {withGoogleMymaps} from "next-google-mymaps"
import {withStrava} from "next-strava"
import {withStravaDeclutter} from "next-strava-declutter"
import {withStravaTiles} from "next-strava-tiles"
import {withYoutube} from "next-youtube"

import {stravaOptions} from "./src/config/strava.js"
import {stravaDeclutterOptions} from "./src/config/strava-declutter.js"

const withMymaps = (config) =>
  withGoogleMymaps(config, {
    mapId: [
      "1ulgu9lNgtBR0XeNVETN-dIfR2tRAis8q", // Iceland
      "1DovAsh6Wc5Z_YJzvAJVTP57zuKCtfnNX", // Italy
      "1ivT4zEx-Wh0NMrSFXokUe-DX0CnPrX7E", // New Zealand
      "1bWY-eIw_8zH-ZNfNaxyVNO5rqg9v_9yt", // Pyrenees
    ],
  })

const withDocs = (config) =>
  withGoogleDocs(config, {
    debug: process.env.GOOGLE_DOCS_DEBUG,
    folder: process.env.GOOGLE_DOCS_FOLDER,
    extension: "mdx",
    // The documents deliberately embed live components (<View />, <Avatar />)
    escapeMdxSyntax: false,
    imagesOptions: {width: 1600, height: 800, format: "jpeg"},
  })

// withStrava goes inside: the declutter and the tiles read what it syncs
const withStravaData = (config) =>
  withStravaTiles(
    withStravaDeclutter(
      withStrava(config, stravaOptions),
      stravaDeclutterOptions
    )
  )

// The 404 needs it: the two roots have no layout above them
const config = {
  experimental: {globalNotFound: true},
  // Bundled, it cannot find the optional `sharp` of the project
  serverExternalPackages: ["strava-tiles"],
  // Everything is static at build time: the runtime reads none of the synced data
  outputFileTracingExcludes: {
    "*": [
      ".env*",
      ".activity-images/**",
      ".google-*/**",
      ".strava*/**",
      ".youtube/**",
      ".netlify/**",
      ".git/**",
      "content/**",
      "public/**",
      "static/**",
      "docs/**",
    ],
  },
}

export default withDocs(withMymaps(withYoutube(withStravaData(config))))
