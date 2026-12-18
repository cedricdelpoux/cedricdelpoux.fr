import {Mdx} from "../components/mdx"
import {StoryLayout} from "../components/story-layout"
import {StoryMap} from "../components/story-map"
import {getCountryMap} from "../sources/mymaps"

export const TravelStory = async ({metadata, markdown}) => {
  const {name, country} = metadata
  const map = await getCountryMap(country)

  return (
    <StoryLayout title={name} body={<Mdx source={markdown} />}>
      {map && <StoryMap route={map.route} points={map.points} />}
    </StoryLayout>
  )
}
