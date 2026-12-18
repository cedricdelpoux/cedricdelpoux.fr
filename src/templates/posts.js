import {getDocument, getDocuments} from "next-google-docs/documents"
import readingTime from "reading-time"

import {Grid} from "../components/grid"
import {Mdx} from "../components/mdx"
import {PaperPost} from "../components/paper-post"
import {LayoutPage} from "../layouts/page"
import {getExcerpt} from "../utils/excerpt"

export const Posts = async ({metadata, markdown}) => {
  const locale = metadata.locale || "fr"
  const posts = (await getDocuments())
    .filter(
      (item) =>
        item.template === "post" &&
        item.category === metadata.category &&
        (item.locale || "fr") === locale
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const papers = await Promise.all(
    posts.map(async (post) => {
      const {markdown: body} = await getDocument(post.slug)

      return {
        ...post,
        locale,
        excerpt: getExcerpt(body),
        minutes: Math.ceil(readingTime(body).minutes),
      }
    })
  )

  return (
    <LayoutPage title={metadata.name} body={<Mdx source={markdown} />}>
      {papers.length > 0 && (
        <Grid>
          {papers.map((post) => (
            <PaperPost key={post.slug} post={post} />
          ))}
        </Grid>
      )}
    </LayoutPage>
  )
}
