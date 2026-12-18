import {getDocuments} from "next-google-docs/documents"

import {siteConfig} from "../src/config/site"
import {getTranslations} from "../src/utils/translations"

// Not documents: they have their own route
const extraPaths = ["/resume", "/tiles"]

export default async () => {
  const documents = await getDocuments()
  const translations = await getTranslations()
  const toUrl = (path) => siteConfig.url + (path || "/")

  const pages = documents.map(({slug, locale = "fr"}) => {
    const translation = translations[slug]
    const otherLocale = locale === "en" ? "fr" : "en"

    return {
      url: toUrl(slug),
      ...(translation && {
        alternates: {
          languages: {
            [locale]: toUrl(slug),
            [otherLocale]: toUrl(translation),
          },
        },
      }),
    }
  })

  return [...pages, ...extraPaths.map((path) => ({url: toUrl(path)}))]
}
