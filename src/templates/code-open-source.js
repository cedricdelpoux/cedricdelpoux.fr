import {faGithub} from "@fortawesome/free-brands-svg-icons"
import {faStar} from "@fortawesome/pro-light-svg-icons"

import {Grid} from "../components/grid"
import {Mdx} from "../components/mdx"
import {PaperRepository} from "../components/paper-repository"
import {LayoutPage} from "../layouts/page"
import {getRepositories} from "../sources/github"

const GITHUB_URL = "https://github.com/cedricdelpoux"

export const CodeOpenSource = async ({metadata, markdown}) => {
  const repositories = await getRepositories()
  const starred = repositories.filter(
    (repository) => repository.stargazers.totalCount > 0
  )
  const starsCount = repositories.reduce(
    (count, repository) => count + repository.stargazers.totalCount,
    0
  )

  return (
    <LayoutPage
      title={metadata.name}
      body={<Mdx source={markdown} />}
      metadata={[
        {icon: faGithub, label: "cedricdelpoux", to: GITHUB_URL},
        {icon: faStar, label: starsCount, to: GITHUB_URL},
      ]}
    >
      <Grid>
        {starred.map((repository) => (
          <PaperRepository key={repository.id} repository={repository} />
        ))}
      </Grid>
    </LayoutPage>
  )
}
