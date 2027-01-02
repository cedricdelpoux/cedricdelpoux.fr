// Temporary: finds which clients use the bandwidth, as the plan has no access logs
export default (request, context) => {
  const url = new URL(request.url)

  console.log(
    JSON.stringify({
      method: request.method,
      path: url.pathname,
      image:
        url.pathname === "/_next/image"
          ? url.searchParams.get("url")
          : undefined,
      userAgent: request.headers.get("user-agent"),
      country: context.geo?.country?.code,
      // The referer's query string could carry personal data
      referer: request.headers.get("referer")?.split("?")[0],
    })
  )
}

export const config = {
  path: "/*",
  excludedPath: "/_next/static/*",
  onError: "bypass",
}
