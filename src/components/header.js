"use client"

import {
  faAddressCard,
  faBars,
  faBiking,
  faCode,
  faEnvelope,
  faGlobeEurope,
  faHome,
} from "@fortawesome/pro-light-svg-icons"
import {usePathname} from "next/navigation"
import {useState} from "react"
import {useIntl} from "react-intl"

import {cn} from "../utils/cn"
import {Button} from "./button"
import {Icon} from "./icon"
import {Link} from "./link"
import {useLanguagePaths} from "../utils/use-language-paths"
import {Sidebar} from "./sidebar"
import {Text} from "./text"
import {ThemeToggle} from "./theme"
import {View} from "./view"

const CATEGORIES_ICONS = {
  code: faCode,
  sport: faBiking,
  travel: faGlobeEurope,
}

const IconCed = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 400 450"
    stroke="currentColor"
    {...props}
  >
    <path
      fill="none"
      strokeMiterlimit="16"
      strokeWidth="50"
      d="M225 425a200 200 0 110-400"
    />
    <path
      fill="none"
      strokeWidth="50"
      d="M375 225c0 74.3-54 136-125 148V77a150 150 0 01125 148zM200.5 170v1h-1v-1zM200 279v1h-1v-1z"
    />
  </svg>
)

const SidebarLink = ({to, icon, children}) => (
  <View as={Link} to={to} className="flex-row items-center gap-1">
    <Icon icon={icon} gradient />
    <Text>{children}</Text>
  </View>
)

export const Header = ({menu, locale, translations}) => {
  const intl = useIntl()
  const languagePaths = useLanguagePaths(translations, locale)
  const [menuOpen, setMenuOpen] = useState(false)
  const categories = Object.keys(menu.categories)

  return (
    <View as="header">
      <View
        as="nav"
        className="mx-auto w-full max-w-[1024px] px-2 font-bold uppercase"
      >
        <View className="relative my-1 flex-row items-center justify-between m:my-2">
          <View className="flex-1 flex-row items-center">
            <ThemeToggle />
          </View>
          <View
            as={Link}
            to={menu.items.home.path}
            className="h-[48px] flex-1 flex-row items-center justify-center gap-2 text-3 s:text-4"
          >
            <View className="flex-1 text-right">Cédric</View>
            <IconCed className="h-[30px] [&_path]:stroke-[url(#svg-gradient)]" />
            <View className="flex-1">Delpoux</View>
          </View>
          <View className="flex-1 flex-row items-center justify-end gap-2">
            <button
              type="button"
              aria-label="Menu"
              className="cursor-pointer"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Icon icon={faBars} className="text-5" />
            </button>
          </View>
        </View>
        <View className="relative">
          <View as="ul" className="m-0 flex-row gap-2 p-0">
            {categories.map((category) => (
              <MenuItem
                key={category}
                icon={CATEGORIES_ICONS[category]}
                to={menu.categories[category].root.path}
                label={menu.categories[category].root.name}
                subitems={menu.categories[category].items}
                style={{width: `${100 / categories.length}%`}}
              />
            ))}
          </View>
        </View>
      </View>
      <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)}>
        {locale === "fr" ? (
          <Button
            as={Link}
            to={languagePaths.en}
            flag="united-kingdom"
            text="English"
          />
        ) : (
          <Button
            as={Link}
            to={languagePaths.fr}
            flag="france"
            text="Français"
          />
        )}
        <SidebarLink to={menu.items.home.path} icon={faHome}>
          {intl.formatMessage({id: "header.home"})}
        </SidebarLink>
        {menu.items.about && (
          <SidebarLink to={menu.items.about.path} icon={faAddressCard}>
            {menu.items.about.name}
          </SidebarLink>
        )}
        {menu.items.contact && (
          <SidebarLink to={menu.items.contact.path} icon={faEnvelope}>
            {menu.items.contact.name}
          </SidebarLink>
        )}
      </Sidebar>
    </View>
  )
}

const MenuItem = ({to, icon, label, subitems = [], nested, ...props}) => {
  const pathname = usePathname()
  const hasSubitems = subitems.length > 0
  const active = Boolean(to) && pathname.startsWith(to)
  const exact = pathname.replace(/(.+)\/$/, "$1") === to
  const selected = hasSubitems ? exact : active

  return (
    <View
      as="li"
      className={cn("flex-[1_1_auto]", nested && "flex-none s:flex-[1_1_auto]")}
      {...props}
    >
      <View
        as={to && Link}
        to={to}
        className={cn(
          "relative items-center overflow-hidden rounded-2 p-2 leading-none whitespace-nowrap hover:bg-background-light",
          hasSubitems && "rounded-b-none",
          hasSubitems && active && "mb-[48px]",
          nested && "rounded-none shadow-none",
          active && "bg-background-light shadow-box",
          active &&
            selected &&
            "after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[image:var(--gradient)] after:content-['']"
        )}
      >
        {icon && <Icon icon={icon} className="mb-1 text-5 s:text-6" gradient />}
        {label}
      </View>
      {hasSubitems && active && (
        <View className="absolute inset-x-0 bottom-0 h-[48px] justify-center overflow-x-auto rounded-b-2 bg-background-light shadow-box [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <View as="ul" className="m-0 flex-row p-0">
            {subitems.map((subitem) => (
              <MenuItem
                key={subitem.path}
                to={subitem.path}
                label={subitem.name}
                nested
              />
            ))}
          </View>
        </View>
      )}
    </View>
  )
}
