import {useIntl} from "react-intl"

import {mapColors} from "../config/map-colors"
import {Text} from "./text"
import {View} from "./view"

const LEGEND_STYLE = {left: 12, top: 60}

const SWATCH_SIZE = 10
const SWATCH_RADIUS = 2

const HATCH = `repeating-linear-gradient(135deg, ${mapColors.squareGain} 0 1.5px, transparent 1.5px 4px)`

const LegendLine = ({label, text, swatchStyle}) => (
  <View
    title={label}
    aria-label={label}
    className="flex-row items-center gap-[6px]"
  >
    <View
      aria-hidden
      className="shrink-0"
      style={{
        width: SWATCH_SIZE,
        height: SWATCH_SIZE,
        borderRadius: SWATCH_RADIUS,
        ...swatchStyle,
      }}
    />
    <Text className="text-1 leading-[1.2] font-bold">{text}</Text>
  </View>
)

export const MapLegend = ({newCount, squareSide, previousSquareSide}) => {
  const intl = useIntl()
  const sideGrowth = (squareSide ?? 0) - (previousSquareSide ?? squareSide ?? 0)

  if (!newCount && !sideGrowth) return null

  return (
    <View
      className="pointer-events-none absolute z-2 gap-[4px] rounded-1 bg-background px-[8px] py-[6px] text-text shadow-box"
      style={LEGEND_STYLE}
    >
      {newCount > 0 && (
        <LegendLine
          label={intl.formatMessage(
            {id: "sport.year.legend.tiles"},
            {count: newCount}
          )}
          text={`+${newCount}`}
          swatchStyle={{background: mapColors.yearAdded}}
        />
      )}
      {sideGrowth > 0 && (
        <LegendLine
          label={intl.formatMessage(
            {id: "sport.year.legend.square"},
            {from: previousSquareSide, to: squareSide}
          )}
          text={`+${sideGrowth}×${sideGrowth}`}
          swatchStyle={{
            background: HATCH,
            border: `1px solid ${mapColors.squareGain}`,
          }}
        />
      )}
    </View>
  )
}
