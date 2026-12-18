import {getAthleteTiles} from "next-strava-tiles/tiles"

import {SportTilesMap} from "../../../src/components/sport-tiles-map"
import {Text} from "../../../src/components/text"
import {View} from "../../../src/components/view"

export const metadata = {title: "Tiles"}

const toKm = (x) => Math.ceil(x * 1.609344)

const Legend = ({color, label}) => (
  <View className="flex-row items-center gap-1">
    {/* 4D is the hexadecimal alpha of 0.3 */}
    <View
      className="size-[16px]"
      style={{background: `${color}4D`, border: `1px solid ${color}`}}
    />
    <Text>{label}</Text>
  </View>
)

export default async () => {
  const {parts} = await getAthleteTiles()
  const {squareSize, cluster, rest, outlines} = parts

  return (
    <View className="relative h-screen w-screen">
      <SportTilesMap
        tiles={{outlines}}
        useOutlines
        showTiles
        className="absolute top-0 left-0 h-screen w-screen"
      />
      <View className="absolute bottom-2 left-2 gap-1 rounded-2 bg-white p-2 text-black">
        <Legend
          color="#ff0000"
          label={`Tiles : ${squareSize * squareSize + cluster.length + rest.length}`}
        />
        <Legend
          color="#2ca57e"
          label={`Cluster : ${cluster.length + squareSize * squareSize}`}
        />
        <Legend
          color="#428cf4"
          label={`Square : ${squareSize}x${squareSize} (${toKm(squareSize)} km²)`}
        />
      </View>
    </View>
  )
}
