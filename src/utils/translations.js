import {getDocuments} from "next-google-docs/documents"

const getLocale = ({locale}) => locale || "fr"

// Documents sharing these fields are the same page in another language
const getPairingKey = ({template, type, category, country, region}) =>
  [template, type, category, country, region].join("|")

const groupBy = (items, getKey) =>
  items.reduce((groups, item) => {
    const key = getKey(item)
    return {...groups, [key]: [...(groups[key] || []), item]}
  }, {})

const findAutomaticPairs = (documents) => {
  const groups = groupBy(documents, getPairingKey)

  return Object.values(groups).flatMap((group) => {
    const fr = group.filter((doc) => getLocale(doc) === "fr")
    const en = group.filter((doc) => getLocale(doc) === "en")

    return fr.length === 1 && en.length === 1 ? [[fr[0].slug, en[0].slug]] : []
  })
}

const computeTranslations = async () => {
  const documents = await getDocuments()
  const translations = {}
  const link = (from, to) => {
    translations[from] = to
    translations[to] = from
  }

  findAutomaticPairs(documents).forEach(([fr, en]) => link(fr, en))

  return translations
}

let cache

export const getTranslations = () => {
  cache ||= computeTranslations()
  return cache
}

export const getTranslation = async ({slug}) =>
  (await getTranslations())[slug] || null
