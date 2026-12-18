"use client"

import {useEffect, useMemo, useState} from "react"

import {Button} from "./button"
import {Link} from "./link"
import {View} from "./view"
import {WorldMap} from "./world-map"

const pickRandom = (codes) => codes[Math.floor(Math.random() * codes.length)]

export const AnimationTravel = ({countries, className}) => {
  const codes = useMemo(() => Object.keys(countries), [countries])
  const [code, setCode] = useState(codes[0])

  // Random picks run after hydration so the server markup stays stable
  useEffect(() => {
    setCode(pickRandom(codes))
    const id = setInterval(() => setCode(pickRandom(codes)), 2000)

    return () => clearInterval(id)
  }, [codes])

  return (
    <View className="relative flex-1">
      <WorldMap
        countries={countries}
        selectedCountry={code}
        className={className}
      />
      <Button
        as={Link}
        to={countries[code].slug}
        className="self-center"
        flag={countries[code].flag}
        text={countries[code].name}
      />
    </View>
  )
}
