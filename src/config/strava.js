exports.stravaOptions = {
  debug: process.env.STRAVA_DEBUG,
  stravaClientId: process.env.STRAVA_CLIENT_ID,
  stravaClientSecret: process.env.STRAVA_CLIENT_SECRET,
  stravaToken: process.env.STRAVA_TOKEN,
  activities: {
    // The full GPS line, as the Strava export gives it to stravart, which
    // shares the store
    streamsTypes: ["latlng", "distance"],
    withStreams: (activity) => Boolean(activity.map?.summary_polyline),
    // Large enough for the full-screen photo modal
    withPhotos: 2048,
  },
}
