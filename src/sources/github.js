const query = `
  query {
    viewer {
      resumeGist: gist(name: "fc7bdb427dd574dbebcac85ad5c94792") {
        files {
          name
          text
        }
      }
      climbsGist: gist(name: "4cf7e75c0c74c7af7c0b729650de9326") {
        files {
          name
          text
        }
      }
      repositories(
        first: 30
        privacy: PUBLIC
        ownerAffiliations: OWNER
        orderBy: {field: STARGAZERS, direction: DESC}
      ) {
        nodes {
          id
          url
          name
          description
          stargazers {
            totalCount
          }
          forkCount
        }
      }
    }
  }
`

const fetchViewer = async () => {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${process.env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({query}),
  })
  const {data, errors} = await response.json()

  if (!response.ok || errors) {
    throw new Error(`GitHub request failed: ${JSON.stringify(errors)}`)
  }

  return data.viewer
}

let viewerRequest

const getViewer = () => {
  viewerRequest ??= fetchViewer()

  return viewerRequest
}

export const getResume = async () => (await getViewer()).resumeGist

export const getClimbs = async () => (await getViewer()).climbsGist

export const getRepositories = async () =>
  (await getViewer()).repositories.nodes
