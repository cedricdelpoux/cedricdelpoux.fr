"use client"

import {useLayoutEffect, useMemo, useState} from "react"
import {FormattedMessage} from "react-intl"

import {useLoadMore} from "../hooks/use-load-more"
import {
  getMaxDistance,
  getMaxSpeed,
  getMinDistance,
  getMinSpeed,
} from "../utils/activities"
import {
  kilometersToMeters,
  kmPerHourToMetersPerSecond,
} from "../utils/convertors"
import {Grid} from "./grid"
import InputRange from "./input-range"
import {PaperActivity} from "./paper-activity"
import {SwitcherSport} from "./switcher-sport"
import {Title} from "./title"
import {View} from "./view"

const COUNT_PER_PAGE = 9

export const SportActivitiesList = ({activities}) => {
  const [activitiesCount, setActivitiesCount] = useState(COUNT_PER_PAGE)
  const [filterSport, setFilterSport] = useState("Run")

  const sportActivities = useMemo(
    () => activities.filter((activity) => activity.type === filterSport),
    [activities, filterSport]
  )

  const minSpeed = useMemo(
    () => getMinSpeed(sportActivities),
    [sportActivities]
  )
  const maxSpeed = useMemo(
    () => getMaxSpeed(sportActivities),
    [sportActivities]
  )
  const minDist = useMemo(
    () => getMinDistance(sportActivities),
    [sportActivities]
  )
  const maxDist = useMemo(
    () => getMaxDistance(sportActivities),
    [sportActivities]
  )

  const [filterDistance, setFilterDistance] = useState({
    min: minDist,
    max: maxDist,
  })
  const [filterSpeed, setFilterSpeed] = useState({
    min: minSpeed,
    max: maxSpeed,
  })

  useLayoutEffect(() => {
    setFilterDistance({min: minDist, max: maxDist})
  }, [minDist, maxDist])

  useLayoutEffect(() => {
    setFilterSpeed({min: minSpeed, max: maxSpeed})
  }, [minSpeed, maxSpeed])

  useLoadMore(() => setActivitiesCount(activitiesCount + COUNT_PER_PAGE))

  const filteredActivities = useMemo(
    () =>
      sportActivities.filter(
        ({distance, average_speed}) =>
          distance >= kilometersToMeters(filterDistance.min) &&
          distance <= kilometersToMeters(filterDistance.max) &&
          average_speed >= kmPerHourToMetersPerSecond(filterSpeed.min) &&
          average_speed <= kmPerHourToMetersPerSecond(filterSpeed.max)
      ),
    [sportActivities, filterDistance, filterSpeed]
  )

  return (
    <>
      <View className="flex-col items-center gap-3 s:flex-row">
        <InputRange
          minValue={minDist}
          maxValue={maxDist}
          onChange={setFilterDistance}
          unit="km"
        />
        <SwitcherSport
          onChange={(sport) => {
            setActivitiesCount(COUNT_PER_PAGE)
            setFilterSport(sport)
          }}
        />
        <InputRange
          minValue={minSpeed}
          maxValue={maxSpeed}
          onChange={setFilterSpeed}
          unit="km/h"
        />
      </View>
      <Title as="h2">
        <FormattedMessage
          id="sport.activities.count"
          values={{count: filteredActivities.length}}
        />
      </Title>
      <Grid>
        {filteredActivities.slice(0, activitiesCount).map((activity) => (
          <PaperActivity key={activity.id} {...activity} />
        ))}
      </Grid>
    </>
  )
}
