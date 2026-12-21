import {useEffect, useState} from "react"

// Downloaded as soon as asked, parsed once enabled
const texts = new Map()
const files = new Map()

const fetchText = (url) => {
  if (!texts.has(url)) {
    texts.set(
      url,
      fetch(url)
        .then((response) => response.text())
        .catch((error) => {
          texts.delete(url)
          throw error
        })
    )
  }

  return texts.get(url)
}

// Loaded once and shared by every component
export const loadJson = (url) => {
  if (!files.has(url)) {
    files.set(
      url,
      fetchText(url)
        .then((text) => JSON.parse(text))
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
    fetchText(url).catch(() => {})
  }, [url])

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
