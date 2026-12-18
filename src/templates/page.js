import {Mdx} from "../components/mdx"
import {LayoutPage} from "../layouts/page"

export const Page = ({metadata, markdown}) => (
  <LayoutPage title={metadata.name} body={<Mdx source={markdown} />} />
)
