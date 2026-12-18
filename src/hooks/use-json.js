import {useEffect, useState} from "react"

// Loaded once and shared by every component
const files = new Map()

export const loadJson = (url) => {
  if (!files.has(url)) {
    files.set(
      url,
      fetch(url)
        .then((response) => response.json())
        .catch((error) => {
          files.delete(url)
          throw error
        })
    )
  }

  return files.get(url)
}

export const useJson = (url, enabled = true) => {
  const [data, setData] = useState(null)

  useEffect(() => {
    if (!enabled) return

    let isCurrent = true

    loadJson(url)
      .then((loaded) => isCurrent && setData(loaded))
      .catch(() => {})

    return () => {
      isCurrent = false
    }
  }, [url, enabled])

  return data
}
