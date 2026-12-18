import {Flag} from "../components/flag"
import {Mdx} from "../components/mdx"
import {PlaceMasonry} from "../components/place-masonry"
import {LayoutPage} from "../layouts/page"
import {getPlaceData, getPosts, getRegions, getStory} from "../sources/travel"

export const TravelCountry = async ({metadata, markdown}) => {
  const {name, country, locale = "fr"} = metadata
  const [place, regions, story, posts] = await Promise.all([
    getPlaceData({country}),
    getRegions(country, locale),
    getStory(country, locale),
    getPosts(country, locale),
  ])

  return (
    <LayoutPage title={name} body={<Mdx source={markdown} />}>
      <Flag country={country} className="self-center" />
      <PlaceMasonry
        story={story}
        regions={regions}
        videos={place.videos.filter((video) => !video.region)}
        photos={place.photos.filter(
          (photo) => photo.category === "travel" && !photo.region
        )}
        posts={posts}
        locale={locale}
        alt={country}
      />
    </LayoutPage>
  )
}
