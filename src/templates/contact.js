import {ContactForm} from "../components/contact-form"
import {Mdx} from "../components/mdx"
import {LayoutPage} from "../layouts/page"
import {getMenu} from "../utils/menu"

export const Contact = async ({metadata, markdown}) => {
  const locale = metadata.locale || "fr"
  const menu = await getMenu(locale)

  return (
    <LayoutPage title={metadata.name} body={<Mdx source={markdown} />}>
      <ContactForm successPath={menu.items["contact-success"].path} />
    </LayoutPage>
  )
}
