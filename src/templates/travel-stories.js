import {getDocuments} from "next-google-docs/documents"

import {Grid} from "../components/grid"
import {Mdx} from "../components/mdx"
import {PaperStory} from "../components/paper-story"
import {LayoutPage} from "../layouts/page"

export const TravelStories = async ({metadata, markdown}) => {
  const {name, locale = "fr"} = metadata
  const stories = (await getDocuments())
    .filter(
      (document) =>
        document.template === "travel-story" &&
        (document.locale || "fr") === locale
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  return (
    <LayoutPage title={name} body={<Mdx source={markdown} />}>
      <Grid>
        {stories.map((story) => (
          <PaperStory key={story.id} metadata={story} flag />
        ))}
      </Grid>
    </LayoutPage>
  )
}
