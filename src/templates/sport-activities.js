import {Mdx} from "../components/mdx"
import {SportActivitiesList} from "../components/sport-activities-list"
import {LayoutPage} from "../layouts/page"
import {getPublicActivities, toActivityCard} from "../sources/strava"

export const SportActivities = async ({metadata, markdown}) => {
  const activities = (await getPublicActivities()).map(toActivityCard)

  return (
    <LayoutPage title={metadata.name} body={<Mdx source={markdown} />}>
      <SportActivitiesList activities={activities} />
    </LayoutPage>
  )
}
