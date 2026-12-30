import {Quicksand} from "next/font/google"

import "../../app/globals.css"
import {Footer} from "../components/footer"
import {GoatCounter} from "../components/goatcounter"
import {Header} from "../components/header"
import {SvgDefs} from "../components/svg-defs"
import {getMenu} from "../utils/menu"
import {getTranslations} from "../utils/translations"
import {Intl} from "./intl"

export const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-quicksand",
})

// Runs before the first paint so a saved light theme does not flash
const themeScript = `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`

export const RootLayout = async ({locale, children}) => {
  const menu = await getMenu(locale)
  const translations = await getTranslations()

  return (
    <html lang={locale} className={quicksand.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html: themeScript}} />
      </head>
      <body>
        <Intl locale={locale}>
          <SvgDefs />
          <div className="view min-h-screen rounded-3 bg-background text-text transition-[background,color] duration-500">
            <Header menu={menu} locale={locale} translations={translations} />
            {children}
          </div>
          <Footer menu={menu} locale={locale} translations={translations} />
        </Intl>
        <GoatCounter />
      </body>
    </html>
  )
}
