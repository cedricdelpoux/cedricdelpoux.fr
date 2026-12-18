# Migration from Gatsby to Next.js

The site moves from Gatsby 5 to Next.js (App Router) with Tailwind CSS. This
branch (`feat/next-migration`) replaces Gatsby, while `master` keeps deploying
the Gatsby site until the switch.

## Principles

- Each data source has a Next.js adapter that syncs when `next dev` or
  `next build` starts, with its own incremental cache. API calls happen at
  build time only, never at runtime. Pages are static (`generateStaticParams`,
  `dynamicParams = false`).
- Use the adapters and do not reimplement them: `next-google-docs`,
  `next-youtube`, `next-google-mymaps`, and soon `next-strava`,
  `next-strava-tiles`, `next-strava-declutter` and `remark-strava` (in
  `~/Code/strava-sync`, published). Their READMEs are in
  `~/Code/google-docs-sync`, `~/Code/youtube-videos-sync`,
  `~/Code/google-mymaps` and `~/Code/strava-sync`.
- Caches: one source cache per source, owned by its sync package (`.strava`,
  `.google-docs`, `.youtube`). Derived caches (`.strava-tiles`,
  `.strava-declutter`) detect changes of their inputs. GitHub Actions keeps
  them between builds, except the Strava store.
- Strava store: `.strava` is a checkout of the private repository
  `cedricdelpoux/strava-store`, because a cache expires and refetching the
  whole history takes days under the API rate limits. The deploy workflow
  checks it out with the `STRAVA_STORE_TOKEN` secret and pushes it back when
  activities changed, even when the deploy fails, but not for a change of
  `state.json` alone. It is the only automatic writer. Locally, `.strava` is
  a symlink to `~/.strava`, a clone of the same repository shared with
  stravart: pull it before working, and commit by hand what you add there.
- Styling: Tailwind CSS v4, classes in the JSX, no CSS-in-JS. The css-system
  theme (`src/config/theme.js`) becomes Tailwind tokens: breakpoints `s`
  (512px) and `m` (1024px), spacing scale 0/8/16/32/64px, font sizes
  10/12/14/16/20/24/32/48px, radii 0/5/10/20px, the colors, and the dark
  theme as default with a light variant.
- Images: `next/image`, served by the Netlify Image CDN in production. No
  sharp at build time.
- MDX: `@mdx-js/mdx` (`evaluate`) in a server component, with `remark-gfm`.
- i18n: the react-intl setup moves as is. French at the root, English under
  `/en`, the locale coming from the document metadata.
- Dev server: `next dev -p 8102`.
- React 19 replacements, done when the component using them is ported:
  `@urbica/react-map-gl` → `react-map-gl` 8, `react-disqus-comments` →
  `disqus-react`, `react-aria-offcanvas` → `react-aria-components` (`Modal`).
  `react-range` and `scrollama` stay. Major upgrades to adapt to: recharts 3,
  swiper 14, @react-spring/web 10, react-share 6, react-intl 12,
  @fortawesome/react-fontawesome 3.

## Steps

1. **Foundation**: Next.js, Tailwind, Google Docs adapter, root layouts per
   locale, catch-all route dispatching on the `template` metadata, MDX
   pipeline with images, `post` template. Unported templates render the title
   and the body.
2. **Chrome and data**, in parallel:
   - shared components (View, Text, Title, Paper, Button, Link, Icon,
     Masonry, Flag, Avatar...), header, footer, menu, SEO through
     `generateMetadata`;
   - data modules: YouTube (country and region from the tags), My Maps (route,
     polyline, points), Cloudinary (Admin API at build, date and
     category/country/region from `asset_folder`), GitHub (GraphQL), and the
     joins of `gatsby-node.js` (country to photos, videos, map, polyline,
     photos count, last visit date).
3. **Templates**, by section in parallel: code and pages (home, page, posts,
   code, code-career, code-open-source, contact), travel (travel,
   travel-countries, travel-country, travel-region, travel-stories,
   travel-story, travel-videos), sport once the Strava packages are published
   (sport, sport-activities, sport-climbs, sport-map, sport-medias, the
   `tiles` and `resume` pages, `tracks.json` and `tile-activities.json` as
   static route handlers).
4. **Site features**: RSS feed, sitemap, manifest, Netlify contact form,
   404, Strava and YouTube embeds in the documents.
5. **Switch**: GitHub Actions deploy with the Next.js runtime on Netlify, the
   Strava webhook unchanged, Gatsby removed.

## Status

Steps 1 to 3 are done: every page is ported and `npm run build` takes about
a minute with the caches. Left before the switch:

- Retest by hand: the sport map (flat projection, layers under the labels,
  themed popups), the travel country cards, the sport medias Strava links,
  the language switch and hreflang.
- Step 4: Netlify contact form, 404, Strava and YouTube embeds: check them
  by hand.
- Step 5: `.github/workflows/deploy.yml` now runs
  `netlify deploy --build --prod` in one step: the build uses the Netlify
  Next.js runtime (auto-detected, no plugin entry in `netlify.toml`), and the
  deploy ships `netlify/functions`. The Netlify site no longer holds the build
  secrets, so the CLI has nothing to mask. The first real deploy checks the
  image CDN, the 404, the contact form and the caches.

## Open questions

- Blurred placeholders for the images.
