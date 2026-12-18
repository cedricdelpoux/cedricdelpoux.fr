import {faCodeBranch, faStar} from "@fortawesome/pro-light-svg-icons"

import {Paper, PaperMetadata} from "./paper"
import {Title} from "./title"
import {View} from "./view"

export const PaperRepository = ({
  repository: {url, name, description, stargazers, forkCount},
  ...props
}) => (
  <Paper to={url} className="gap-2" {...props}>
    <Title as="h2" className="m-0">
      {name}
    </Title>
    <PaperMetadata
      items={[
        {icon: faStar, label: stargazers.totalCount},
        {icon: faCodeBranch, label: forkCount},
      ]}
    />
    <View>{description}</View>
  </Paper>
)
