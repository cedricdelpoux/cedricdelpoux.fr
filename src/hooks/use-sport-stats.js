const groupBy = (items, getKey) =>
  items.reduce((groups, item) => {
    const key = getKey(item)

    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(item)

    return groups
  }, new Map())

const sumOf = (activities, field) =>
  activities.reduce((sum, activity) => sum + (activity[field] || 0), 0)

export const groupBySport = (activities) =>
  [...groupBy(activities, (activity) => activity.type)].map(
    ([sport, sportActivities]) => ({
      sport,
      distance: sumOf(sportActivities, "distance"),
      time: sumOf(sportActivities, "elapsed_time"),
      elevation: sumOf(sportActivities, "total_elevation_gain"),
      activities: sportActivities,
    })
  )
