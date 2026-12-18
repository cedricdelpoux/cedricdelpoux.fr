import {
  faAddressCard,
  faBriefcase,
  faCode,
  faEarthEurope,
  faFilm,
  faMountains,
  faNewspaper,
  faPersonRunning,
  faPhotoFilm,
  faRoute,
} from "@fortawesome/pro-light-svg-icons"
import {getDocuments} from "next-google-docs/documents"

import {AnimationCode} from "../components/animation-code"
import {AnimationSport} from "../components/animation-sport"
import {AnimationTravel} from "../components/animation-travel"
import {Avatar} from "../components/avatar"
import {Button} from "../components/button"
import {FormattedMessage} from "../components/formatted-message"
import {Html} from "../components/html"
import {HomeTiles} from "../components/home-tiles"
import {Link} from "../components/link"
import {ListNumber} from "../components/list-number"
import {Mdx} from "../components/mdx"
import {PaperActivityCompact} from "../components/paper-activity"
import {PaperCountryCompact} from "../components/paper-country"
import {PaperPhoto} from "../components/paper-photo"
import {PaperStoryCompact} from "../components/paper-story"
import {PaperVideoCompact} from "../components/paper-video"
import {Slideshow} from "../components/slideshow"
import {Text} from "../components/text"
import {Title} from "../components/title"
import {View} from "../components/view"
import {LayoutPage} from "../layouts/page"
import {getClimbs} from "../sources/climbs"
import {getPhotos, getPlaceStats} from "../sources/cloudinary"
import {
  getStravaActivities,
  getTilesYearMonths,
  toActivityCard,
} from "../sources/strava"
import {getAllVideos} from "../sources/youtube"
import {cn} from "../utils/cn"
import {getMenu} from "../utils/menu"
import {getStravaActivityUrl} from "../utils/strava"

const SPORT_VIDEO_ID = "eWLtXALpskQ"
const TRAVEL_VIDEO_ID = "7QH5Cih_BBU"

const HomeTitle = ({className, children, ...props}) => (
  <Title className={cn("mt-4 text-4 s:text-6 m:text-7", className)} {...props}>
    {children}
  </Title>
)

const toVideoProps = ({id, title, cover}) => ({id, title, cover})

const getMapCountries = (documents) =>
  Object.fromEntries(
    documents
      .filter(
        (document) =>
          document.locale === "fr" &&
          document.index &&
          document.country &&
          (document.region ? document.showOnMap : true)
      )
      .map(({slug, name, country, region}) => [
        region || country,
        {slug, name, flag: country},
      ])
  )

export const Home = async ({metadata, markdown}) => {
  const {text1, text2, text3} = metadata
  const locale = metadata.locale || "fr"
  const [
    menu,
    documents,
    activities,
    tilesYearMonths,
    climbs,
    videos,
    sportPhotos,
  ] = await Promise.all([
    getMenu(locale),
    getDocuments(),
    getStravaActivities(
      (activity) =>
        activity.map?.summary_polyline && activity.visibility === "everyone"
    ),
    getTilesYearMonths(),
    getClimbs(),
    getAllVideos(),
    getPhotos({category: "sport"}),
  ])
  const lastActivities = activities
    .sort((a, b) => b.distance - a.distance)
    .slice(0, 3)
    .map(toActivityCard)
  const stories = documents
    .filter(
      (document) =>
        document.template === "travel-story" &&
        (document.locale || "fr") === locale
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3)
  const countryDocuments = documents.filter(
    (document) =>
      document.template === "travel-country" &&
      (document.locale || "fr") === locale
  )
  const stats = await Promise.all(
    countryDocuments.map(({country}) => getPlaceStats(country))
  )
  const countries = countryDocuments
    .map((document, i) => ({...document, ...stats[i]}))
    .filter(({photosCount}) => photosCount > 0)
    .sort((a, b) => b.lastVisitDate - a.lastVisitDate)
    .slice(0, 3)
  const sportVideo = videos.find(({id}) => id === SPORT_VIDEO_ID)
  const travelVideo = videos.find(({id}) => id === TRAVEL_VIDEO_ID)
  const {code, sport, travel} = menu.categories

  return (
    <LayoutPage title="Cédric Delpoux" className="items-center">
      <View className="items-center gap-3 m:flex-row">
        {locale === "fr" ? (
          <Button as={Link} to="/en" flag="united-kingdom" text="English" />
        ) : (
          <Button as={Link} to="/" flag="france" text="Français" />
        )}
        <Avatar />
        <Button
          as={Link}
          to={menu.items.about.path}
          icon={faAddressCard}
          text={menu.items.about.name}
        />
      </View>
      <Html body={<Mdx source={markdown} />} className="text-center" />

      <HomeTitle as="h2">
        <FormattedMessage id="home.developer" />
      </HomeTitle>
      <View className="items-center gap-3 m:flex-row">
        <View className="flex-1 items-center gap-3">
          <Text className="text-justify">{text1}</Text>
          <View className="mt-0 flex-row flex-wrap justify-center s:mt-2">
            <Button
              as={Link}
              to={code.items[0].path}
              icon={faCode}
              text={code.items[0].name}
              className="mt-2 mr-2 s:mt-0"
            />
            <Button
              as={Link}
              to={code.items[1].path}
              icon={faBriefcase}
              text={code.items[1].name}
              className="mt-2 s:mt-0"
            />
          </View>
        </View>
        <View className="h-[300px]">
          <AnimationCode />
        </View>
      </View>

      <HomeTitle as="h2">
        <FormattedMessage id="home.sporty" />
      </HomeTitle>
      <View className="items-center m:flex-row">
        <View className="order-2 mt-3 h-[330px] w-[200px] m:order-1 m:mt-0">
          <AnimationSport />
        </View>
        <View className="order-1 flex-1 items-center m:order-2">
          <Text className="text-justify">{text2}</Text>
          <View className="mt-3 max-w-[335px] gap-2 overflow-hidden s:max-w-[975px] m:max-w-[780px] m:flex-row">
            <PaperVideoCompact
              {...toVideoProps(sportVideo)}
              className="aspect-video w-[335px] s:w-[350px] m:h-[140px] m:w-auto"
            />
            {sportPhotos.length > 0 && (
              <Slideshow
                spaceBetween={16}
                breakpoints={{
                  512: {slidesPerView: 1},
                  1024: {slidesPerView: 2},
                }}
                className="w-[335px] flex-1 overflow-hidden rounded-2 s:w-[350px] m:w-auto"
              >
                {sportPhotos.map((photo) => (
                  <PaperPhoto
                    key={photo.public_id}
                    photo={photo}
                    alt={`Sport photo ${photo.public_id}`}
                    className="aspect-video w-[335px] s:w-[350px] m:h-[140px] m:w-auto [&_img]:h-full [&_img]:object-cover"
                  />
                ))}
              </Slideshow>
            )}
          </View>
          <View className="mt-2 flex-row flex-wrap justify-center s:mt-3">
            <Button
              as={Link}
              to={sport.items[0].path}
              icon={faNewspaper}
              text={sport.items[0].name}
              className="mt-2 mr-2 s:mt-0"
            />
            <Button
              as={Link}
              to={sport.items[3].path}
              icon={faPhotoFilm}
              text={sport.items[3].name}
              className="mt-2 mr-2 s:mt-0"
            />
            <Button
              as={Link}
              to={sport.items[4].path}
              icon={faRoute}
              text={sport.items[4].name}
              className="mt-2 s:mt-0"
            />
          </View>
        </View>
      </View>

      <HomeTiles
        allYearMonths={tilesYearMonths}
        moreHref={sport.items[4].path}
      />

      <View className="gap-3 self-stretch m:flex-row">
        <View className="flex-1 gap-2">
          <Title as="h3">
            <FormattedMessage id="home.last-adventures" />
          </Title>
          {lastActivities.map((activity) => (
            <PaperActivityCompact key={activity.id} {...activity} />
          ))}
        </View>
        <View className="flex-1 gap-2">
          <Title as="h3">
            <FormattedMessage id="home.best-climbs" />
          </Title>
          <View className="items-center gap-2">
            <ListNumber className="columns-1 s:columns-2">
              {climbs.map((climb) => (
                <li key={climb.name}>
                  <Link to={getStravaActivityUrl(climb.strava_id)}>
                    {climb.name}
                  </Link>
                </li>
              ))}
            </ListNumber>
            <View className="flex-row gap-2">
              <Button
                as={Link}
                to={sport.items[1].path}
                icon={faPersonRunning}
                text={sport.items[1].name}
              />
              <Button
                as={Link}
                to={sport.items[2].path}
                icon={faMountains}
                text={sport.items[2].name}
              />
            </View>
          </View>
        </View>
      </View>

      <HomeTitle as="h2">
        <FormattedMessage id="home.traveler" />
      </HomeTitle>
      <View className="items-center gap-3 m:flex-row">
        <View className="flex-2 items-center gap-3">
          <Text className="text-justify">{text3}</Text>
          <PaperVideoCompact {...toVideoProps(travelVideo)} />
          <View className="flex-row justify-center gap-2">
            <Button
              as={Link}
              to={travel.items[0].path}
              icon={faEarthEurope}
              text={travel.items[0].name}
            />
            <Button
              as={Link}
              to={travel.items[2].path}
              icon={faFilm}
              text={travel.items[2].name}
            />
          </View>
        </View>
        <View className="w-full flex-3">
          <AnimationTravel countries={getMapCountries(documents)} />
        </View>
      </View>
      <View className="gap-3 self-stretch m:flex-row">
        <View className="flex-1 gap-2">
          <Title as="h3">
            <FormattedMessage id="home.last-travel-stories" />
          </Title>
          {stories.map((story) => (
            <PaperStoryCompact key={story.id} metadata={story} />
          ))}
        </View>
        <View className="flex-1 gap-2">
          <Title as="h3">
            <FormattedMessage id="home.last-visited-countries" />
          </Title>
          {countries.map((country) => (
            <PaperCountryCompact
              key={country.id}
              metadata={country}
              locale={locale}
            />
          ))}
        </View>
      </View>
    </LayoutPage>
  )
}
