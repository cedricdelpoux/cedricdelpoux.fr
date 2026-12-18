"use client"

import {useEffect, useRef, useState} from "react"

import {countriesData} from "../utils/countries"
import {Link} from "./link"

const scaleFactor = 3

const getSvgPoint = (svg, x, y) => {
  const svgPoint = svg.createSVGPoint()
  svgPoint.x = x
  svgPoint.y = y
  return svgPoint.matrixTransform(svg.getScreenCTM().inverse())
}

const transition = {
  transitionDuration: "500ms",
  transitionProperty: "all",
}

export const WorldMap = ({className, countries = {}, selectedCountry}) => {
  const svgRef = useRef(null)
  const [zoomCoords, setZoomCoords] = useState(null)

  useEffect(() => {
    const country = document.querySelector(
      `[data-country="${selectedCountry}"]`
    )

    if (!country) return

    const countryCoords = country.getBoundingClientRect()
    const svgPoint = getSvgPoint(
      svgRef.current,
      countryCoords.x + countryCoords.width / 2,
      countryCoords.y + countryCoords.height / 2
    )

    setZoomCoords({
      x: svgPoint.x,
      y: svgPoint.y,
      xScaled: svgPoint.x - scaleFactor * svgPoint.x,
      yScaled: svgPoint.y - scaleFactor * svgPoint.y,
    })
  }, [selectedCountry])

  return (
    <svg
      ref={svgRef}
      id="world"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1100 690"
      className={className}
    >
      <g id="countries">
        <rect x="0" y="0" width="1100" height="690" fill="var(--background)" />
        {countriesData.map(({iso, code, name, d}) => {
          // Presentation attributes are cloned by <use> below, a class-based rule would not reach its shadow tree
          const path = (
            <path
              key={code}
              data-iso={iso}
              data-country={code}
              title={name}
              d={d}
              style={{
                fill:
                  code in countries
                    ? "url(#svg-gradient)"
                    : "var(--background-light)",
                stroke: "var(--background)",
                strokeWidth: 1,
                paintOrder: "stroke",
              }}
            />
          )

          return code in countries ? (
            <Link key={code} to={countries[code].slug} className="outline-none">
              {path}
            </Link>
          ) : (
            path
          )
        })}
      </g>
      {zoomCoords && countries[selectedCountry] && (
        <>
          <defs>
            <clipPath id="circleClip">
              <circle
                cx={zoomCoords.x}
                cy={zoomCoords.y}
                r="30"
                style={transition}
              />
            </clipPath>
            <path
              id="circlePath"
              d="M 0, 0 m -100, 0 a 100,100 0 0,1 200,0 a 100,100 0 0,1-200,0"
            />
          </defs>
          <g
            style={{
              transform: `translate(${zoomCoords.xScaled}px,${zoomCoords.yScaled}px) scale(${scaleFactor},${scaleFactor})`,
              ...transition,
            }}
          >
            <circle
              cx={zoomCoords.x}
              cy={zoomCoords.y}
              stroke="url(#svg-gradient)"
              strokeWidth={3}
              style={transition}
              r="30"
            />
            <use href="#countries" clipPath="url(#circleClip)" />
          </g>
          <text
            dy={-5}
            dx={-5}
            fill="url(#svg-gradient)"
            stroke="var(--background)"
            paintOrder="stroke"
            strokeWidth={10}
            fontSize={40}
            style={{
              transform: `translate(${zoomCoords.x}px, ${zoomCoords.y}px)`,
              ...transition,
            }}
          >
            <textPath href="#circlePath">
              {countries[selectedCountry].name}
            </textPath>
          </text>
        </>
      )}
    </svg>
  )
}
