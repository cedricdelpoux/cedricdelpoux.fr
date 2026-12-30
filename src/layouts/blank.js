import "../../app/globals.css"
import {GoatCounter} from "../components/goatcounter"
import {SvgDefs} from "../components/svg-defs"
import {Intl} from "./intl"
import {quicksand} from "./root"

export const BlankLayout = ({children}) => (
  <html lang="fr" className={`${quicksand.variable} bg-white`}>
    <body className="p-0">
      <Intl locale="fr">
        <SvgDefs />
        {children}
      </Intl>
      <GoatCounter />
    </body>
  </html>
)
