import {Mdx} from "../components/mdx"
import {PostFooter} from "../components/post-footer"
import {SportYearMap} from "../components/sport-year-map"
import {StoryLayout} from "../components/story-layout"
import {getTilesYearMonths} from "../sources/strava"
import {getYearReview} from "../utils/year-review"
import {getPostMetadata} from "./post"

export const SportYear = async ({metadata, markdown}) => (
  <StoryLayout
    title={metadata.name}
    metadata={getPostMetadata(metadata, markdown)}
    cover={metadata.cover}
    body={
      <>
        <Mdx source={markdown} />
        <PostFooter title={metadata.name} />
      </>
    }
  >
    <SportYearMap
      year={getYearReview(metadata.slug)}
      yearMonths={await getTilesYearMonths()}
    />
  </StoryLayout>
)
