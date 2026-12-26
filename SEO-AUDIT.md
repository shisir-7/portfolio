# Portfolio SEO audit and rollout

Audit date 26 December 2026. The preferred origin is
`https://shisiracharya7.com.np`, as configured in CNAME and existing metadata.
Changes are local until the GitHub Pages deployment runs.

## Findings

- The homepage used Shisir consistently but lacked the requested Shishir spelling
  and explicit profile and website entities.
- Project case studies existed in a JavaScript drawer. Their text and URLs were
  not independently available as HTML pages.
- Three apps had canonical short URLs, while the build also published their
  `/apps/` versions. The existing canonical tags pointed to the short URLs.
- Legal pages had descriptions and titles but lacked canonical tags. The
  sitemap omitted the project pages and used old fixed modification dates.
- SpeedPulse lacked application structured data. The homepage used continuous
  animation loops for cursor effects even when the pointer was stationary.
- Live checks found the homepage, robots.txt and sitemap responding. The three
  short app URLs returned 404 while `/apps/typing/` responded. The live sitemap
  listed the short URLs, so the deployed output needs to be checked against the
  repository build. The HTTPS www host redirected to the preferred host.
  The HTTP homepage returned 200 in the observed request. Verify the HTTPS
  enforcement setting and redirects after deployment.
- A public search did not establish which URLs Google has indexed. Search
  Console access is required for authoritative indexing and query data.
  PageSpeed Insights returned 429 during the attempted mobile measurement, so
  no field or lab performance scores are claimed.

## Implemented

- Added Shishir and Shisir name signals in homepage metadata, introduction and
  Person, WebSite and ProfilePage JSON-LD. The existing GitHub profile is the
  only external identity included. No unverified LinkedIn or Hex affiliation
  was added.
- Updated the visible homepage heading to Shishir, aligned social titles,
  and added breadcrumbs and descriptive links between tools and case studies.
- Added three static case studies under `/projects/`, with individual titles,
  descriptions, canonicals, CreativeWork data, project links and cross-links.
  The original project drawer remains available and links to each full page.
- Added application data to SpeedPulse and author references to existing app
  schema. Added legal canonicals and noindex on the 404 page.
- Generated a sitemap of canonical URLs without speculative lastmod dates.
  The existing robots.txt allows crawling and points to that sitemap.
- Kept existing app aliases and their canonical tags. GitHub Pages does not
  provide arbitrary server redirects through this static build.
- Made cursor and glow animation frames run while movement settles. Existing
  SVG previews retain dimensions and below-the-fold images remain lazy-loaded.
  The production build minifies HTML, CSS and JavaScript.

## Canonical, indexable pages

The sitemap contains the homepage, `/typing/`, `/gpa-calculator/`,
`/speed-test/`, the three corresponding
`/projects/{project-id}/` case studies and the four legal pages. These are
indexable in the built HTML. Actual indexing depends on Google and deployment.
The `/apps/` aliases remain accessible with canonical tags targeting the
short routes and are excluded from the sitemap.

## Search Console and ongoing work

1. Deploy the production build and confirm every sitemap URL responds with 200.
   Confirm HTTPS is enforced and HTTP and www requests redirect to the
   preferred HTTPS origin.
2. Verify the domain property in Search Console using DNS, or verify the
   HTTPS URL-prefix property. Submit `https://shisiracharya7.com.np/sitemap.xml`.
3. Inspect the homepage and project URLs. Compare Google-selected and declared
   canonicals, request indexing where appropriate, and review Page Indexing
   for excluded URLs and crawl errors.
4. Monitor Performance for both spellings, Nepal and project names. Use Core
   Web Vitals and PageSpeed Insights on mobile and desktop. Aim for LCP within
   2.5 s, INP within 200 ms and CLS within 0.1 at the 75th percentile.
5. Link the portfolio from your real GitHub profile and any verified
   professional profiles. Add genuine project README links, write useful
   project notes and share work with relevant communities. Add LinkedIn or
   other sameAs links only once you confirm ownership. Avoid paid link schemes.

Google decides whether to index and rank pages. Structured data and sitemap
submission do not guarantee ranking or rich results.

## References

- https://developers.google.com/search/docs/appearance/structured-data/profile-page
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview
- https://developers.google.com/search/docs/appearance/core-web-vitals
