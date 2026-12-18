import {usePathname} from "next/navigation"

const stripTrailingSlash = (path) => path.replace(/(.)\/$/, "$1")

// Falls back to the home of the other language when no translation exists
export const useLanguagePaths = (translations, locale) => {
  const pathname = stripTrailingSlash(usePathname())
  const translated = translations[pathname]
  const other = locale === "en" ? "fr" : "en"
  const home = {fr: "/", en: "/en"}

  return {[locale]: pathname, [other]: translated || home[other]}
}
