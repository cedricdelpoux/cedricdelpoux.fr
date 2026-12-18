import {getDocuments} from "next-google-docs/documents"

import {Masonry} from "../components/masonry"
import {Mdx} from "../components/mdx"
import {PaperCountry} from "../components/paper-country"
import {getPlaceStats} from "../sources/cloudinary"
import {LayoutPage} from "../layouts/page"

export const TravelCountries = async ({metadata, markdown}) => {
  const {name, locale = "fr"} = metadata
  const countries = (await getDocuments()).filter(
    (document) =>
      document.template === "travel-country" &&
      (document.locale || "fr") === locale
  )
  const stats = await Promise.all(
    countries.map(({country}) => getPlaceStats(country))
  )
  const visited = countries
    .map((document, i) => ({...document, ...stats[i]}))
    .filter(({photosCount}) => photosCount > 0)
    .sort((a, b) => b.lastVisitDate - a.lastVisitDate)

  return (
    <LayoutPage title={name} body={<Mdx source={markdown} />}>
      <Masonry>
        {visited.map((country) => (
          <PaperCountry key={country.id} metadata={country} locale={locale} />
        ))}
      </Masonry>
    </LayoutPage>
  )
}
