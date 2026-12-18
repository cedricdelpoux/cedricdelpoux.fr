import {FormattedMessage} from "react-intl"

import {CORNER_STYLE, MapBubble} from "./map-bubble"

export const MapSquareToggle = ({isSquareShown, onClick}) => (
  <MapBubble style={CORNER_STYLE} onClick={onClick}>
    <FormattedMessage
      id={isSquareShown ? "sport.year.square.hide" : "sport.year.square.show"}
    />
  </MapBubble>
)
