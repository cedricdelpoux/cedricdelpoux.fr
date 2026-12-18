import {Children} from "react"

import {cn} from "../utils/cn"
import {View} from "./view"

const getColumns = (items, count) => {
  const columns = Array.from({length: count}, () => [])
  items.forEach((item, i) => columns[i % count].push(item))
  return columns
}

// One layout per breakpoint, switched in CSS so the server HTML never jumps
const Layout = ({items, count, className}) => (
  <View className={cn("flex-row items-start gap-2", className)}>
    {getColumns(items, count).map((column, i) => (
      <View key={i} className="flex-1 gap-2">
        {column}
      </View>
    ))}
  </View>
)

export const Masonry = ({children, maxColumnsCount = 3}) => {
  if (!children) return null

  const items = Children.toArray(children)
  const twoColumns = items.length < 10 && items.length % 2 === 0
  const largeCount = twoColumns ? 2 : maxColumnsCount

  return (
    <>
      <Layout items={items} count={1} className="s:hidden" />
      <Layout items={items} count={2} className="hidden s:flex m:hidden" />
      <Layout items={items} count={largeCount} className="hidden m:flex" />
    </>
  )
}
