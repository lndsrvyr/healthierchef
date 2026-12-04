Telah — Food Heals

This workspace is served directly as a static site (the repository does not
contain a Next.js runtime, app router, TypeScript toolchain, or valid package
manifest). The experience therefore keeps the existing deployable architecture
and adds the requested product language at the browser layer.

Release candidate (2026-12-01): see `docs/RELEASE.md` (routes, integrations,
hosting, monitoring, rollback, test evidence) and `docs/OWNER_APPROVALS.md`
(claims and settings waiting for the owner).

Key surfaces:
- `inquire.html` + `scripts/inquire.js` — the one inquiry page (`?service=<id>&area=<slug>`); legacy `index.html#booking` redirects here (`scripts/legacy-hash.js`)
- `/api/inquiries` — validates, de-duplicates, stores in `service_inquiries`, returns a reference, then delivers (websim notification + optional Resend email) with recorded status and retries
- `content/services.js` and `content/service-areas.js` — the single sources for services and service areas (service pages, homepage, location pages, FAQ, inquiry, KML, JSON-LD)
- `services/*.html` — generated service pages (`node scripts/build-seo.mjs`)
- Admin access is websim identity only: the project owner, collaborators, and the pinned usernames in `server.js`
- `scripts/seo-config.mjs` + `scripts/build-seo.mjs` — one source for titles, descriptions, Open Graph, structured data (business, FAQ, recipe, profile, blog posts), FAQ copy, `robots.txt`, `llms.txt`, and (once `SITE.origin` is set) `sitemap.xml`. It also pre-renders the location pages, homepage testimonials/FAQ, journal lists, and one `journal/*.html` page per Blogger post. Re-run `node scripts/build-seo.mjs` after editing copy or when new Blogger posts are published.
- `index.html` — immersive 10-chapter homepage
- `admin.html` — authenticated image library and editable legal-policy dashboard
- `blog.html` — native journal with search and modal reading experience
- `privacy.html` and `terms.html` — editable public policy pages
- `sitemap.xml` — standard page sitemap
- `geositemap.xml` and `locations.kml` — geo sitemap envelope and 13-point service-area dataset
- `/api/blogger-posts` — cached native post feed from Blogger blog `1376240899426213942`
- `/api/blogger-rss` — live RSS proxy for the journal
- `locations/*.html` — existing service-area destinations, preserved
- `author/telah.html` and `blog/tag/recipes.html` — native discovery pages
- `scripts/main.js` — homepage motion, service cards, area checker, geolocation, journal
- `lib/blogger-sync.js` — backwards-compatible IndexedDB mirror for the native Blogger feed
- `src/sw.js` — offline shell and runtime cache
- Google Sheets image sync — downloadable catalog CSV, validated sheet preview/sync, synced titles and alt text, and live frontend refresh
- `scripts/verify.mjs` — dependency-free static, SEO, syntax, and asset-budget checks
- `.github/workflows/verify.yml` — GitHub Actions verification on push and pull request
- `docs/IMAGE_LIBRARY.md` — image-library architecture, API contract, and operating notes
- `docs/changingimages.md` — step-by-step manual and Google Sheets image-change guide for Telah
- `docs/BLOGGER_INTEGRATION.md` — Blogger source, cache behavior, sanitization, and RSS contract
- `docs/LOCATION_IMAGES.md` — generated aerial hero assets, prompt catalog, and admin replacement workflow
- `docs/POLICIES.md` — policy page rendering, admin editing, and backend contract
- `docs/GEOSITEMAP.md` — KML coordinates, geo sitemap envelope, and crawler registration

Image library architecture:
- Asset slots are defined once in `scripts/site-images.js`; public pages keep a
  checked-in fallback for every slot, so the site remains useful if the API is
  unavailable.
- `GET /api/site-images` is a public, cacheable read. Authenticated `PUT` and
  `DELETE` requests operate on one slot at a time, making replacement and
  restore atomic instead of rewriting an unrelated JSON document.
- The backend keeps normalized rows in `site_image_assets` and migrates the
  legacy `site_images` JSON record on first schema initialization. Uploads are
  limited to 5 MB and validated by file signature as well as declared MIME
  type; SVG is intentionally excluded from this raster-only surface.
- The admin renderer uses DOM construction rather than interpolating remote
  URLs into HTML. Local object-URL previews are revoked after publish, reset,
  or sign-out to avoid leaking browser memory during long editing sessions.
- Sheet overrides are stored separately from manual image uploads, so
  disconnecting the sheet restores the prior backend-managed image state.
- Chapter 03 has a synced `journey_background` slot and Chapter 06 has a
  `telah_portrait` photo of Telah (assets/telah/telah-portrait.jpg), replaceable in the image library.

Preserved behavior:
- Booking inquiries and offline queue persist in IndexedDB (`bookings`,
  `offlineQueue`); the existing localStorage conventions remain compatible.
- Journal posts are normalized into `blogPosts` for offline search and reading.
- Blogger is the canonical journal source; the homepage and dedicated journal
  refresh from the public feed automatically, with `content/blog.json` as the
  offline/static fallback.
- Service-area pages, RSS, XML/HTML sitemaps, manifest, and deployment files remain.
- Modals trap focus, close on Escape, return focus, and respect reduced motion.

Validation:
- Browser module syntax validated with `node --input-type=module --check`.
- Mobile preview sanity-checked at 390×844 with the provided screenshot runner.
- Root and nested production-like browser smoke tests pass, including all 13
  service-area deep links and the recipe-tag asset path.
- `npm run verify` passes: 18 HTML surfaces, 39.4 KB CSS, 52.7 KB JS, and 811 KB
  of texture assets within the current static budgets.
- `npm test` exercises the image-library slot and upload validation contract
  without requiring a browser or a live database.
- Lighthouse/Next.js build automation is not present because this repository is
  served directly as static files; GitHub Actions now runs the dependency-free
  regression checks on every push and pull request.
