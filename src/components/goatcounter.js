"use client"

import {usePathname} from "next/navigation"
import Script from "next/script"
import {useEffect, useRef} from "react"

export const GoatCounter = () => {
  const pathname = usePathname()
  const countedPathname = useRef(pathname)

  useEffect(() => {
    if (countedPathname.current === pathname) return
    countedPathname.current = pathname
    // Not loaded yet: count.js will count the current page itself on load
    window.goatcounter?.count?.({path: pathname + window.location.search})
  }, [pathname])

  return (
    <Script
      data-goatcounter="https://cedricdelpoux.goatcounter.com/count"
      src="//gc.zgo.at/count.js"
    />
  )
}
