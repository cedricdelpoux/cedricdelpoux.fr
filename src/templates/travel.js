import {getDocuments} from "next-google-docs/documents"

import {AnimationTravel} from "../components/animation-travel"
import {Button} from "../components/button"
import {Html} from "../components/html"
import {Link} from "../components/link"
import {Mdx} from "../components/mdx"
import {View} from "../components/view"
import {LayoutPage} from "../layouts/page"
import messagesEn from "../translations/en.json"
import messagesFr from "../translations/fr.json"
import {getMenu} from "../utils/menu"

const messages = {fr: messagesFr, en: messagesEn}

const getMapCountries = async (locale) => {
  const documents = (await getDocuments()).filter(
    (document) =>
      document.index &&
      document.country &&
      (document.locale || "fr") === locale &&
      (!document.region || document.showOnMap)
  )

  return Object.fromEntries(
    documents.map(({slug, name, country, region}) => [
      region || country,
      {slug, name, flag: country},
    ])
  )
}

export const Travel = async ({metadata, markdown}) => {
  const {name, locale = "fr"} = metadata
  const [menu, countries] = await Promise.all([
    getMenu(locale),
    getMapCountries(locale),
  ])

  return (
    <LayoutPage title={name}>
      <View className="w-full max-w-[680px] self-center">
        <AnimationTravel countries={countries} />
      </View>
      <Html body={<Mdx source={markdown} />} />
      <View className="self-center">
        <Button
          as={Link}
          to={menu.categories.travel.items[0].path}
          text={messages[locale]["actions.see-more"]}
        />
      </View>
    </LayoutPage>
  )
}
