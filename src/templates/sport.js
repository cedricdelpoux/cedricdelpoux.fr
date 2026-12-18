import {Button} from "../components/button"
import {FormattedMessage} from "../components/formatted-message"
import {Link} from "../components/link"
import {Mdx} from "../components/mdx"
import {SportHighlights} from "../components/sport-highlights"
import {View} from "../components/view"
import {LayoutPage} from "../layouts/page"
import {getPublicActivities, toActivityCard} from "../sources/strava"
import {getMenu} from "../utils/menu"

const byDesc = (key) => (a, b) => b[key] - a[key]

const getHighlights = (activities) => ({
  latest: toActivityCard(activities[0]),
  fastest: toActivityCard([...activities].sort(byDesc("average_speed"))[0]),
  longest: toActivityCard([...activities].sort(byDesc("distance"))[0]),
})

export const Sport = async ({metadata, markdown}) => {
  const locale = metadata.locale || "fr"
  const [menu, activities] = await Promise.all([
    getMenu(locale),
    getPublicActivities(),
  ])
  const highlights = {
    Run: getHighlights(activities.filter(({type}) => type === "Run")),
    Ride: getHighlights(activities.filter(({type}) => type === "Ride")),
  }

  return (
    <LayoutPage title={metadata.name} body={<Mdx source={markdown} />}>
      <SportHighlights highlights={highlights} />
      <View className="self-center">
        <Button
          as={Link}
          to={menu.categories.sport.items[1].path}
          text={<FormattedMessage id="actions.see-more" />}
        />
      </View>
    </LayoutPage>
  )
}
