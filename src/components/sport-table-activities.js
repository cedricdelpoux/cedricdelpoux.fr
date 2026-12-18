"use client"

import {faStrava} from "@fortawesome/free-brands-svg-icons"
import {faBiking, faRunning} from "@fortawesome/pro-light-svg-icons"

import {cn} from "../utils/cn"
import {metersToKilometers} from "../utils/convertors"
import {getStravaActivityUrl} from "../utils/strava"
import {Icon} from "./icon"
import {Link} from "./link"
import {Table, TableButton, TableCell} from "./table"

export const SportTableActivities = ({
  activities,
  onActivityClick,
  selectedIds,
  mutedIds,
}) => (
  <Table>
    <thead>
      <tr>
        <TableCell as="th" align="center">
          Type
        </TableCell>
        <TableCell as="th" align="center">
          Date
        </TableCell>
        <TableCell as="th" align="center">
          Distance
        </TableCell>
        <TableCell as="th" align="center">
          Elevation
        </TableCell>
        <TableCell as="th" align="center">
          Strava
        </TableCell>
      </tr>
    </thead>
    <tbody>
      {activities.map((activity) => (
        <tr
          key={activity.id}
          onClick={
            onActivityClick ? () => onActivityClick(activity.id) : undefined
          }
          className={cn(
            onActivityClick && "cursor-pointer",
            mutedIds?.has(activity.id) && "opacity-50",
            selectedIds?.has(activity.id) && "font-bold"
          )}
        >
          <TableCell align="center">
            <Icon
              icon={activity.type === "Ride" ? faBiking : faRunning}
              className="text-4"
              gradient
            />
          </TableCell>
          <TableCell>{activity.start_date}</TableCell>
          <TableCell align="right">
            {metersToKilometers(activity.distance, 0) + " km"}
          </TableCell>
          <TableCell align="right">
            {activity.total_elevation_gain + " d+"}
          </TableCell>
          <TableCell>
            {activity.visibility === "everyone" && (
              <TableButton
                as={Link}
                to={getStravaActivityUrl(activity.id)}
                // Opens Strava in a new tab without selecting the row
                onClick={(event) => event.stopPropagation()}
                noArrow
              >
                <Icon icon={faStrava} className="text-1" />
              </TableButton>
            )}
          </TableCell>
        </tr>
      ))}
    </tbody>
  </Table>
)
