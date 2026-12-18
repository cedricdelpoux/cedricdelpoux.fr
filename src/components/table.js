import {cn} from "../utils/cn"
import {Button} from "./button"
import {Text} from "./text"
import {View} from "./view"

export const tableClass = cn(
  "block overflow-scroll rounded-3 border-separate bg-background m:self-center",
  "[&>thead]:bg-[linear-gradient(to_right,var(--color-secondary)_0%,var(--color-secondary)_30%,var(--color-primary)_100%)] [&>thead]:text-left [&>thead]:text-white",
  "[&>thead>tr>th]:p-1 [&>thead>tr>th]:font-normal [&>thead>tr>th>*]:block [&>thead>tr>th>*]:text-center",
  "[&>tbody]:transition-[background] [&>tbody]:duration-500 [&>tbody>tr>td]:bg-background-light [&>tbody>tr>td]:p-1"
)

export const Table = ({className, ...props}) => (
  <View as="table" className={cn(tableClass, className)} {...props} />
)

export const TableCell = ({as = "td", className, align = "left", ...props}) => (
  <Text
    as={as}
    className={cn("table-cell whitespace-nowrap", className)}
    style={{textAlign: align}}
    {...props}
  />
)

export const TableButton = ({children, className, ...props}) => (
  <Button
    inset="2px"
    className={cn("inline-flex justify-center text-1", className)}
    {...props}
  >
    {children}
  </Button>
)
