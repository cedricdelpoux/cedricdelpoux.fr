import {getDocuments} from "next-google-docs/documents"

import {Grid} from "../components/grid"
import {Mdx} from "../components/mdx"
import {PaperProject} from "../components/paper-project"
import {LayoutPage} from "../layouts/page"

export const Code = async ({metadata, markdown}) => {
  const locale = metadata.locale || "fr"
  const projects = (await getDocuments())
    .filter(
      (item) => item.type === "project" && (item.locale || "fr") === locale
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  return (
    <LayoutPage title={metadata.name} body={<Mdx source={markdown} />}>
      {projects.length > 0 && (
        <Grid>
          {projects.map((project) => (
            <PaperProject key={project.slug} project={project} />
          ))}
        </Grid>
      )}
    </LayoutPage>
  )
}
