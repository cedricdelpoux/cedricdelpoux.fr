import {getYearReview} from "../utils/year-review"
import {Code} from "./code"
import {CodeCareer} from "./code-career"
import {CodeOpenSource} from "./code-open-source"
import {Contact} from "./contact"
import {Default} from "./default"
import {Home} from "./home"
import {Page} from "./page"
import {Posts} from "./posts"
import {Post} from "./post"
import {Sport} from "./sport"
import {SportActivities} from "./sport-activities"
import {SportClimbs} from "./sport-climbs"
import {SportMap} from "./sport-map"
import {SportMedias} from "./sport-medias"
import {SportYear} from "./sport-year"
import {Travel} from "./travel"
import {TravelCountries} from "./travel-countries"
import {TravelCountry} from "./travel-country"
import {TravelRegion} from "./travel-region"
import {TravelStories} from "./travel-stories"
import {TravelStory} from "./travel-story"
import {TravelVideos} from "./travel-videos"

export const templates = {
  page: Page,
  posts: Posts,
  code: Code,
  "code-career": CodeCareer,
  "code-open-source": CodeOpenSource,
  contact: Contact,
  home: Home,
  post: Post,
  sport: Sport,
  "sport-activities": SportActivities,
  "sport-climbs": SportClimbs,
  "sport-map": SportMap,
  "sport-medias": SportMedias,
  travel: Travel,
  "travel-countries": TravelCountries,
  "travel-country": TravelCountry,
  "travel-region": TravelRegion,
  "travel-stories": TravelStories,
  "travel-story": TravelStory,
  "travel-videos": TravelVideos,
}

export const getTemplate = ({template, slug}) =>
  getYearReview(slug) ? SportYear : templates[template] || Default
