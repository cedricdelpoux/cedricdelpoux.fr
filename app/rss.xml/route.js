import {Feed} from "feed"
import {getDocument, getDocuments} from "next-google-docs/documents"

import {siteConfig} from "../../src/config/site"
import {getExcerpt} from "../../src/utils/excerpt"

export const dynamic = "force-static"

const getPosts = async () => {
  const posts = (await getDocuments())
    .filter(({template}) => template === "post")
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  return Promise.all(
    posts.map(({slug}) => getDocument(slug.split("/").filter(Boolean)))
  )
}

export const GET = async () => {
  const feed = new Feed({
    title: siteConfig.title,
    description:
      "Site de Cédric Delpoux: sport, programmation, voyages et bien plus...",
    id: siteConfig.url,
    link: siteConfig.url,
    image: `${siteConfig.url}/favicon.svg`,
    language: "fr",
    feedLinks: {rss: `${siteConfig.url}/rss.xml`},
  })

  ;(await getPosts()).forEach(({metadata, markdown}) => {
    const excerpt = getExcerpt(markdown, 1000)
    const url = siteConfig.url + metadata.slug

    feed.addItem({
      title: metadata.name,
      id: url,
      link: url,
      date: new Date(metadata.date),
      description: excerpt,
      content: excerpt,
    })
  })

  return new Response(feed.rss2(), {
    headers: {"Content-Type": "application/rss+xml; charset=utf-8"},
  })
}
