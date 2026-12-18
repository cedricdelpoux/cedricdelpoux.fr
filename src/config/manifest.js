import {siteConfig} from "./site"
import {colors} from "./theme"

const descriptions = {
  fr: "Site de Cédric Delpoux: sport, programmation, voyages et bien plus...",
  en: "Cédric Delpoux website: sport, programming, travels and more...",
}

export const getManifest = (locale) => ({
  name: siteConfig.title,
  short_name: siteConfig.title,
  description: descriptions[locale],
  start_url: locale === "en" ? "/en" : "/",
  lang: locale,
  display: "standalone",
  background_color: "#fff",
  theme_color: colors.secondary,
  icons: [
    {
      src: "/favicon.svg",
      sizes: "any",
      type: "image/svg+xml",
      purpose: "any maskable",
    },
  ],
})
