import {getDocuments} from "next-google-docs/documents"

export const getMenu = async (locale) => {
  const items = (await getDocuments())
    .filter((item) => item.menu && (item.locale || "fr") === locale)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const home = {name: "Home", path: locale === "en" ? "/en" : "/"}

  const menu = {items: {home}, categories: {}}

  for (const item of items) {
    if (!item.category) {
      menu.items[item.type || item.template] = {
        name: item.name,
        path: item.slug,
      }
      continue
    }

    const category = (menu.categories[item.category] ||= {root: {}, items: []})

    if (item.index) {
      category.root = {name: item.name, path: item.slug}
    } else {
      category.items.push({name: item.name, path: item.slug})
    }
  }

  return menu
}
