import {Avatar} from "./avatar"
import {Button} from "./button"
import {Gallery} from "./gallery"
import {Link} from "./link"
import {MdxImage} from "./mdx-image"
import {SportHeatmap} from "./sport-heatmap"
import {SportStatsMonth} from "./sport-stats-month"
import {SportStatsYear} from "./sport-stats-year"
import {StravaEmbed} from "./strava-embed"
import {Table} from "./table"
import {Technologies} from "./technologies"
import {Title} from "./title"
import {View} from "./view"

// The Google Docs content still passes the Gatsby `css` prop to View
const MdxView = ({css, className, ...props}) => (
  <View
    className={
      css?.alignItems === "center"
        ? `items-center ${className ?? ""}`
        : className
    }
    {...props}
  />
)

const heading = (as) => (props) => <Title as={as} {...props} />

export const mdxComponents = {
  img: MdxImage,
  table: Table,
  Grid: Gallery,
  Gallery,
  View: MdxView,
  Avatar,
  Button,
  Link,
  Technologies,
  SportHeatmap,
  SportStatsMonth,
  SportStatsYear,
  strava: StravaEmbed,
  h1: heading("h1"),
  h2: heading("h2"),
  h3: heading("h3"),
  h4: heading("h4"),
  h5: heading("h5"),
}
