"use client"

import {faBiking, faRunning} from "@fortawesome/pro-light-svg-icons"
import {
  faHourglassEnd,
  faMountains,
  faRoad,
} from "@fortawesome/pro-light-svg-icons"
import {secondsToHours} from "date-fns"
import {useCallback, useMemo, useState} from "react"
import {useIntl} from "react-intl"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import useModal from "../hooks/use-modal"
import {metersToKilometers} from "../utils/convertors"
import {Icon} from "./icon"
import Modal from "./modal"
import {Paper} from "./paper"
import {SportTableActivities} from "./sport-table-activities"
import {Text} from "./text"
import {View} from "./view"

const COLOR_RUN = "#5ddb95"
const COLOR_RIDE = "#4794e6"

const capitalize = (text) => text.replace(/(^|\s)\S/g, (c) => c.toUpperCase())

const units = {distance: "km", time: "h", elevation: "d+"}

export const SportStatsChart = ({data, xDateOptions, tooltipDateOptions}) => {
  const {locale} = useIntl()
  const [activities, setActivities] = useState([])
  const [stat, setStat] = useState("distance")
  const {isModalOpen, openModal, closeModal} = useModal()
  const unit = units[stat]

  const getValue = useCallback(
    (data) => {
      if (!data) return 0

      switch (stat) {
        case "distance":
          return metersToKilometers(data.distance, 0)
        case "time":
          return secondsToHours(data.time)
        case "elevation":
          return data.elevation
      }
    },
    [stat]
  )

  const chartData = useMemo(
    () =>
      data.map(({date, data}) => {
        const rideData = data?.group.find((group) => group.sport === "Ride")
        const runData = data?.group.find((group) => group.sport === "Run")

        return {
          date,
          ride: getValue(rideData),
          run: getValue(runData),
          rideActivities: rideData?.activities || [],
          runActivities: runData?.activities || [],
        }
      }),
    [data, getValue]
  )

  const openActivities = (nextActivities) => {
    setActivities(nextActivities)
    openModal()
  }

  const xAxisFormatter = (value) =>
    capitalize(
      new Intl.DateTimeFormat(locale, xDateOptions).format(new Date(value))
    )

  const yAxisFormatter = (value) =>
    `${new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 1,
      notation: "compact",
      compactDisplay: "short",
    }).format(value)} ${unit}`

  const renderTooltip = ({active, payload, label}) => {
    if (!active || !payload?.length) return null

    return (
      <View className="gap-1 border border-background-light bg-background p-1">
        <Text>
          {capitalize(
            new Intl.DateTimeFormat(locale, tooltipDateOptions).format(
              new Date(label)
            )
          )}
        </Text>
        <View>
          {payload.map((sport) => (
            <View key={sport.name} style={{color: sport.color}}>
              <Text>
                <Icon
                  icon={sport.name === "ride" ? faBiking : faRunning}
                  className="mr-1 w-[20px] text-center"
                />
                {`${sport.value} ${unit}`}
              </Text>
            </View>
          ))}
        </View>
      </View>
    )
  }

  return (
    <View className="relative text-3">
      <Paper className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickFormatter={xAxisFormatter}
              tick={{fill: "var(--text)"}}
              tickLine={{stroke: "#ccc"}}
              tickMargin={5}
            />
            <YAxis
              yAxisId="left"
              orientation="left"
              stroke={COLOR_RUN}
              tickFormatter={yAxisFormatter}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke={COLOR_RIDE}
              tickFormatter={yAxisFormatter}
            />
            <Tooltip
              content={renderTooltip}
              cursor={{fill: "var(--background)"}}
              wrapperStyle={{outline: "none"}}
            />
            <Bar
              yAxisId="left"
              dataKey="run"
              fill={COLOR_RUN}
              minPointSize={2}
              cursor="pointer"
              onClick={({payload}) => openActivities(payload.runActivities)}
            />
            <Bar
              yAxisId="right"
              dataKey="ride"
              fill={COLOR_RIDE}
              minPointSize={2}
              cursor="pointer"
              onClick={({payload}) => openActivities(payload.rideActivities)}
            />
          </BarChart>
        </ResponsiveContainer>
      </Paper>
      <View className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 flex-row gap-2">
        {[
          ["distance", faRoad],
          ["time", faHourglassEnd],
          ["elevation", faMountains],
        ].map(([name, icon]) => (
          <Stat
            key={name}
            icon={icon}
            selected={stat === name}
            onClick={() => setStat(name)}
          />
        ))}
      </View>
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        className="max-w-[300px] p-0"
      >
        <SportTableActivities activities={activities} />
      </Modal>
    </View>
  )
}

const Stat = ({icon, selected, ...props}) => (
  <View
    className="size-[50px] cursor-pointer items-center justify-center rounded-full bg-background-light"
    {...props}
  >
    <Icon icon={icon} className="text-5" gradient={selected} />
  </View>
)
