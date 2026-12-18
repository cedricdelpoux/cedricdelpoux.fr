"use client"

import {useEffect, useMemo, useState} from "react"
import {Range} from "react-range"

import {View} from "./view"

const SECONDARY = "var(--color-secondary)"
const PRIMARY = "var(--color-primary)"
const LIGHT = "var(--background-light)"

export default ({minValue, maxValue, onChange, unit}) => {
  const [value, setValue] = useState({min: minValue, max: maxValue})

  useEffect(() => {
    setValue({min: minValue, max: maxValue})
  }, [minValue, maxValue])

  const trackBackground = useMemo(() => {
    const progressMin = ((value.min - minValue) / (maxValue - minValue)) * 100
    const progressMax = ((value.max - minValue) / (maxValue - minValue)) * 100

    return `linear-gradient(to right,
      ${LIGHT} 0%,
      ${LIGHT} ${progressMin}%,
      ${SECONDARY} ${progressMin}%,
      ${PRIMARY} ${progressMax}%,
      ${LIGHT} ${progressMax}%,
      ${LIGHT} 100%)`
  }, [value, minValue, maxValue])

  return (
    <View className="flex-1 self-stretch px-3 py-2">
      <Range
        values={[value.min, value.max]}
        step={1}
        min={minValue}
        max={maxValue}
        allowOverlap={true}
        onChange={([min, max]) => setValue({min, max})}
        onFinalChange={([min, max]) => onChange({min, max})}
        renderTrack={({props, children}) => (
          <View
            ref={props.ref}
            onMouseDown={props.onMouseDown}
            onTouchStart={props.onTouchStart}
            style={{...props.style, background: trackBackground}}
            className="h-1 rounded-2 shadow-box transition-[background] duration-500"
          >
            {children}
          </View>
        )}
        renderThumb={({props: {key, ...props}, index}) => (
          <View
            key={key}
            {...props}
            className="h-[40px] items-center justify-center rounded-2 px-1 whitespace-nowrap text-white shadow-box outline-none"
            style={{
              ...props.style,
              backgroundColor: index === 0 ? SECONDARY : PRIMARY,
            }}
          >
            {`${props["aria-valuenow"]} ${unit}`}
          </View>
        )}
      />
    </View>
  )
}
