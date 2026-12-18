import NextLink from "next/link"

import {cn} from "../utils/cn"

// Served by files, not by pages
const fileRoutes = ["/rss.xml", "/sitemap.xml"]

export const Link = ({to, className, ...props}) => {
  const classes = cn("link", className)

  if (to?.startsWith("/") && !fileRoutes.includes(to)) {
    return <NextLink href={to} className={classes} {...props} />
  }

  return (
    <a
      href={to}
      rel="noopener noreferrer nofollow"
      target="_blank"
      className={classes}
      {...props}
    />
  )
}
