import {useCallback, useEffect, useMemo, useRef} from "react"

const TAKEOVER_EVENTS = ["scrollend", "wheel", "touchstart", "keydown"]

export const useScrollGuard = (durationMs) => {
  const isActive = useRef(false)
  const release = useRef(null)

  const stop = useCallback(() => release.current?.(), [])

  const start = useCallback(() => {
    stop()

    const timer = setTimeout(stop, durationMs)

    release.current = () => {
      clearTimeout(timer)
      TAKEOVER_EVENTS.forEach((event) =>
        window.removeEventListener(event, stop)
      )
      isActive.current = false
      release.current = null
    }
    TAKEOVER_EVENTS.forEach((event) => window.addEventListener(event, stop))
    isActive.current = true
  }, [stop, durationMs])

  useEffect(() => stop, [stop])

  return useMemo(() => ({isActive, start, stop}), [start, stop])
}
