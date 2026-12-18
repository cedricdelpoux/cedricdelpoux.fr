import {faCalendarDay, faHourglassHalf} from "@fortawesome/pro-light-svg-icons"
import readingTime from "reading-time"

import {Mdx} from "../components/mdx"
import {PostFooter} from "../components/post-footer"
import {LayoutPage} from "../layouts/page"

export const getPostMetadata = ({date, locale = "fr"}, markdown) => {
  const minutes = Math.ceil(readingTime(markdown).minutes)
  const day = new Intl.DateTimeFormat(locale, {dateStyle: "long"}).format(
    new Date(date)
  )

  return [
    {icon: faCalendarDay, label: day},
    {icon: faHourglassHalf, label: `${minutes} min`},
  ]
}

export const Post = ({metadata, markdown}) => (
  <LayoutPage
    title={metadata.name}
    metadata={getPostMetadata(metadata, markdown)}
    cover={metadata.cover}
    body={<Mdx source={markdown} />}
  >
    <PostFooter title={metadata.name} />
  </LayoutPage>
)
