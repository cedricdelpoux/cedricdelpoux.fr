"use client"

import {useState} from "react"
import {FormattedMessage} from "react-intl"

import {Grid} from "./grid"
import {PaperActivity} from "./paper-activity"
import {SwitcherSport} from "./switcher-sport"
import {Title} from "./title"
import {View} from "./view"

const KINDS = ["latest", "fastest", "longest"]

export const SportHighlights = ({highlights}) => {
  const [sport, setSport] = useState("Run")

  return (
    <>
      <SwitcherSport onChange={setSport} className="self-center" />
      <Title as="h2">
        <FormattedMessage id={`sport.types.${sport.toLowerCase()}`} />
      </Title>
      <Grid>
        {KINDS.map((kind) => (
          <View key={kind} className="gap-2">
            <Title as="h3">
              <FormattedMessage id={`sport.index.${kind}-activity`} />
            </Title>
            <PaperActivity {...highlights[sport][kind]} />
          </View>
        ))}
      </Grid>
    </>
  )
}
