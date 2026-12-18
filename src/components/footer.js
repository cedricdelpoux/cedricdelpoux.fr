"use client"

import {
  faGithub,
  faInstagram,
  faStrava,
  faTwitter,
  faYoutube,
} from "@fortawesome/free-brands-svg-icons"
import {faRss} from "@fortawesome/pro-light-svg-icons"
import {useRouter} from "next/navigation"
import {useIntl} from "react-intl"

import {stravaAthleteUrl} from "../utils/strava"
import {useLanguagePaths} from "../utils/use-language-paths"
import {Icon} from "./icon"
import {Link} from "./link"
import {Select} from "./select"
import {Text} from "./text"
import {ThemeSelect} from "./theme"
import {View} from "./view"

const socials = [
  {title: "Strava", icon: faStrava, to: stravaAthleteUrl},
  {title: "Github", icon: faGithub, to: "https://github.com/cedricdelpoux"},
  {title: "Twitter", icon: faTwitter, to: "https://twitter.com/cedricdelpoux"},
  {
    title: "Youtube",
    icon: faYoutube,
    to: "https://www.youtube.com/channel/UCuyZxPyDBbPYeGneo_7jY4g",
  },
  {
    title: "Instagram",
    icon: faInstagram,
    to: "https://www.instagram.com/cedricdelpoux",
  },
  {title: "RSS", icon: faRss, to: "/rss.xml"},
]

export const Footer = ({menu, locale, translations}) => {
  const intl = useIntl()
  const router = useRouter()
  const languagePaths = useLanguagePaths(translations, locale)
  const categories = Object.keys(menu.categories)

  return (
    <View
      as="footer"
      className="mx-auto w-full max-w-[1024px] gap-3 p-2 text-white [&_a]:hover:underline"
    >
      <View className="items-center gap-2 s:flex-row s:items-stretch s:justify-between">
        <View className="flex-row items-center justify-center gap-2">
          <Text as="label">
            {intl.formatMessage({id: "footer.theme"})}
            <ThemeSelect>
              <option value="dark">
                {intl.formatMessage({id: "footer.theme.dark"})}
              </option>
              <option value="light">
                {intl.formatMessage({id: "footer.theme.light"})}
              </option>
            </ThemeSelect>
          </Text>
          <Text as="label">
            {intl.formatMessage({id: "footer.language"})}
            <Select
              value={locale}
              onChange={(e) => router.push(languagePaths[e.target.value])}
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </Select>
          </Text>
        </View>
        <View className="flex-row items-center justify-end gap-2">
          {socials.map(({title, icon, to}) => (
            <Link key={title} to={to} title={title}>
              <Icon icon={icon} />
            </Link>
          ))}
        </View>
      </View>
      <View className="mt-0 flex-row flex-wrap">
        {categories.map((category) => (
          <Links
            key={category}
            root={menu.categories[category].root}
            items={menu.categories[category].items}
          />
        ))}
        <Links
          root={{name: intl.formatMessage({id: "footer.links"})}}
          items={[
            menu.items.about,
            menu.items.contact,
            {name: "RSS", path: "/rss.xml"},
            {
              name: intl.formatMessage({id: "footer.sitemap"}),
              path: "/sitemap.xml",
            },
          ].filter(Boolean)}
        />
      </View>
      <View className="items-center text-center">
        {intl.formatMessage({id: "footer.copyright"})}
      </View>
    </View>
  )
}

const Links = ({root, items}) => (
  <View className="mt-2 basis-full gap-1 px-1 s:basis-1/2 m:basis-1/4">
    <View className="font-bold">
      {root.path ? <Link to={root.path}>{root.name}</Link> : root.name}
    </View>
    <View as="ul" className="my-0 border-l pl-2">
      {items.map((item) => (
        <View as="li" key={item.path}>
          <Link to={item.path}>{item.name}</Link>
        </View>
      ))}
    </View>
  </View>
)
