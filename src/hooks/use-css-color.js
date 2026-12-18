import {useEffect, useState} from "react"

// Read again when the theme switches, `fallback` until the browser can read it
export const useCssColor = (name, fallback) => {
  const [color, setColor] = useState(fallback)

  useEffect(() => {
    const root = document.documentElement
    const read = () =>
      setColor(getComputedStyle(root).getPropertyValue(name).trim() || fallback)
    const observer = new MutationObserver(read)

    read()
    observer.observe(root, {attributes: true, attributeFilter: ["data-theme"]})

    return () => observer.disconnect()
  }, [name, fallback])

  return color
}
