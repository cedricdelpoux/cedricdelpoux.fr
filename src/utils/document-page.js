import {notFound} from "next/navigation"
import {getDocument, getDocuments} from "next-google-docs/documents"

import {siteConfig} from "../config/site"
import {getTemplate} from "../templates"
import {getExcerpt} from "./excerpt"
import {getTranslation} from "./translations"

const toSegments = (slug) => slug.split("/").filter(Boolean)

export const createDocumentPage = (locale) => {
  // English slugs start with /en, which the English route already holds
  const prefix = locale === "en" ? ["en"] : []

  const generateStaticParams = async () =>
    (await getDocuments())
      .filter((metadata) => (metadata.locale || "fr") === locale)
      .map(({slug}) => ({path: toSegments(slug).slice(prefix.length)}))

  const generateMetadata = async ({params}) => {
    const {path = []} = await params
    const document = await getDocument([...prefix, ...path])

    if (!document) {
      return {}
    }

    const {metadata, markdown} = document
    const {name, cover, slug, template} = metadata
    const description = getExcerpt(markdown)
    const image = siteConfig.url + (cover?.image || "/meta-image.png")
    const url = siteConfig.url + (slug || "/")
    const translation = await getTranslation(metadata)
    const languages = translation && {
      [locale]: url,
      [locale === "en" ? "fr" : "en"]: siteConfig.url + translation,
    }

    return {
      metadataBase: new URL(siteConfig.url),
      // app/manifest.js is the French one
      ...(locale === "en" && {manifest: "/en/manifest.webmanifest"}),
      title: name,
      description: description || undefined,
      icons: {icon: {url: "/favicon.svg", type: "image/svg+xml"}},
      alternates: {
        canonical: url,
        types: {"application/rss+xml": "/rss.xml"},
        ...(languages && {
          languages: {...languages, "x-default": languages.fr},
        }),
      },
      openGraph: {
        siteName: siteConfig.title,
        locale: locale === "en" ? "en_US" : "fr_FR",
        type: template === "post" ? "article" : "website",
        title: name,
        description: description || undefined,
        url,
        images: [image],
      },
      twitter: {card: "summary_large_image", images: [image]},
    }
  }

  const Page = async ({params}) => {
    const {path = []} = await params
    const document = await getDocument([...prefix, ...path])

    if (!document) {
      notFound()
    }

    const Template = getTemplate(document.metadata)

    return <Template {...document} />
  }

  return {generateStaticParams, generateMetadata, Page}
}
