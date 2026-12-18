import {Mdx} from "../components/mdx"
import {SportMapTimeline} from "../components/sport-map-timeline"
import {LayoutPage} from "../layouts/page"
import {getTilesYearMonths} from "../sources/strava"

export const SportMap = async ({metadata, markdown}) => (
  <LayoutPage
    title={metadata.name}
    // An empty body would stretch between the title and the map
    body={markdown.trim() ? <Mdx source={markdown} /> : null}
    className="mb-2 max-w-full"
  >
    <SportMapTimeline yearMonths={await getTilesYearMonths()} />
  </LayoutPage>
)
