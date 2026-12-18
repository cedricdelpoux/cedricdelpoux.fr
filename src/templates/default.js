import {Mdx} from "../components/mdx"

export const Default = ({metadata, markdown}) => (
  <main>
    <h1>{metadata.name}</h1>
    <Mdx source={markdown} />
  </main>
)
