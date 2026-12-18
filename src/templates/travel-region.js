import {Flag} from "../components/flag"
import {Mdx} from "../components/mdx"
import {PlaceMasonry} from "../components/place-masonry"
import {LayoutPage} from "../layouts/page"
import {getPlaceData, getPosts, getStory} from "../sources/travel"

export const TravelRegion = async ({metadata, markdown}) => {
  const {name, country, region, locale = "fr"} = metadata
  const [place, story, posts] = await Promise.all([
    getPlaceData({country, region}),
    // A region story is a document whose country is the region name
    getStory(region, locale),
    getPosts(country, locale, region),
  ])

  return (
    <LayoutPage title={name} body={<Mdx source={markdown} />}>
      <Flag country={country} className="self-center" />
      <PlaceMasonry
        story={story}
        videos={place.videos}
        photos={place.photos.filter((photo) => photo.category === "travel")}
        posts={posts}
        locale={locale}
        alt={region}
      />
    </LayoutPage>
  )
}
