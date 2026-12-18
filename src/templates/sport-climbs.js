import {faStrava} from "@fortawesome/free-brands-svg-icons"
import {faRoute} from "@fortawesome/pro-light-svg-icons"

import {Flag} from "../components/flag"
import {Icon} from "../components/icon"
import {Link} from "../components/link"
import {Mdx} from "../components/mdx"
import {Table, TableButton, TableCell} from "../components/table"
import {Text} from "../components/text"
import {LayoutPage} from "../layouts/page"
import {getClimbs} from "../sources/climbs"
import {getClimbFinderUrl} from "../utils/climbfinder"
import {getStravaActivityUrl} from "../utils/strava"

const HEADERS = [
  "#",
  "Nom",
  "Category",
  "Longueur",
  "Pente moy",
  "Pente max",
  "Difficulté",
  "Actions",
]

export const SportClimbs = async ({metadata, markdown}) => {
  const locale = metadata.locale || "fr"
  const climbs = await getClimbs()

  return (
    <LayoutPage title={metadata.name} body={<Mdx source={markdown} />}>
      <Table>
        <thead>
          <tr>
            {HEADERS.map((header) => (
              <TableCell key={header} as="th" align="center">
                {header}
              </TableCell>
            ))}
          </tr>
        </thead>
        <tbody>
          {climbs.map((climb, i) => (
            <tr key={climb.name}>
              <TableCell>{i + 1}</TableCell>
              <TableCell className="flex flex-row gap-1">
                <Flag country={climb.country} className="w-[25px]" />
                <Text>{climb.name}</Text>
              </TableCell>
              <TableCell align="center">
                {climb.category === 0 ? "HC" : climb.category}
              </TableCell>
              <TableCell align="right">{`${climb.distance} km`}</TableCell>
              <TableCell align="right">{`${climb.avg_gradient} %`}</TableCell>
              <TableCell align="right">{`${climb.max_gradient} %`}</TableCell>
              <TableCell align="right">{climb.difficulty}</TableCell>
              <TableCell>
                <TableButton
                  as={Link}
                  to={getStravaActivityUrl(climb.strava_id)}
                  noArrow
                >
                  <Icon icon={faStrava} className="text-1" />
                </TableButton>
                <TableButton
                  as={Link}
                  to={getClimbFinderUrl({id: climb.climbfinder_id, locale})}
                  className="ml-1"
                  noArrow
                >
                  <Icon icon={faRoute} className="text-1" />
                </TableButton>
              </TableCell>
            </tr>
          ))}
        </tbody>
      </Table>
    </LayoutPage>
  )
}
