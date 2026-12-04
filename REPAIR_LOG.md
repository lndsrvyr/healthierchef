# Public URL Repair Log

Date: 2026-08-05

All changes are additive or defensive. No existing content, uploaded image records, IndexedDB stores, authentication rules, or WebSim integrations were removed.

## Follow-up incident repair — 2026-08-05

The front-end reproduction exposed a fatal bootstrap regression introduced during the previous hardening pass: `.catch()` was chained directly to `document.addEventListener()`, whose return value is `undefined`. The homepage now boots through a named `bootHomepage()` promise and attaches error handling to that promise. A root `sw.js` entrypoint was also added so static hosts can scope the existing worker at `/` without relying on a response header from `/src/sw.js`.

| File | Function or component | Change | Reason | Risk | Rollback |
| --- | --- | --- | --- | --- | --- |
| `scripts/runtime-diagnostics.js` | Runtime diagnostics and recovery UI | Added safe JSON fetch, production-safe logging, global startup error capture, build/reference metadata, retry/home/reset/copy recovery actions, and guarded local preference helpers. | Prevent blank or unexplained startup failures and provide actionable recovery. | Low; new code is only used by startup paths and recovery states. | Remove the file and its imports, or restore the prior revision. |
| `scripts/main.js` | Homepage boot, reveals, journal, newsletter, PWA | Isolated optional startup stages, added `IntersectionObserver` fallback, safe localStorage writes, checked journal JSON, and explicit root-scoped PWA registration. | Keep the static shell usable when a browser API, storage area, data request, or optional integration fails. | Low. Existing interactions and persistence names are unchanged. | Restore the prior file. |
| `scripts/location.js` | Service-area page renderer | Rendered local fallback content before optional WebSim image sync, guarded the dynamic module import, added image fallback handling, and added the fatal recovery screen for true renderer failures. | Prevent all 13 location pages from becoming empty when WebSim/CDN access is unavailable. | Low; custom images still apply when available. | Restore the prior file. |
| `scripts/site-images.js` | WebSim image sync | Avoided unsafe direct access to unavailable `window.websim`, validated custom image protocols, and added fallback behavior for broken images. | Keep public/signed-out pages independent of editor-only runtime state and reduce broken-image/XSS risk. | Low; valid HTTPS custom uploads remain supported. | Restore the prior file. |
| `blog.html` | Journal boot and card rendering | Added guarded initial data loading, visible unavailable state, runtime diagnostics, and card image fallback handlers. | Prevent an initial JSON/CDN failure from leaving an empty journal and unhandled rejection. | Low; Blogger refresh remains available on demand. | Restore the prior file. |
| `blog/tag/recipes.html` | Recipe tag page | Removed duplicate unhandled inline fetch and retained a single module-driven loader. | Avoid duplicate races and blank/error-only failures. | Low. Same recipe data and links are rendered. | Restore the prior file. |
| `scripts/tag-recipes.js` | Recipe tag loader | Added timeout/content validation, visible fallback state, and image fallback handling. | Make direct deep-link loading resilient. | Low. | Restore the prior file. |
| `src/sw.js` | PWA cache and fetch strategy | Bumped cache version, included the 404 page, and return a 503 for unavailable non-document resources instead of serving HTML as an image/script. | Clean stale assets and avoid MIME/content confusion during offline failures. | Medium; users may need one online visit to repopulate the new cache. | Restore prior worker and cache name; old cache is removed on activation. |
| `vercel.json` | Service-worker headers | Added `Service-Worker-Allowed: /` alongside no-cache worker headers. | Permit the existing worker under `/src/` to control the root scope when deployed on Vercel-compatible hosting. | Low; registration still fails closed if the host ignores the header. | Remove the added header. |
| `404.html` | Static not-found route | Added a branded not-found screen with home and journal links. | Avoid a plain/blank route-not-found experience where the host supports custom 404 pages. | Low. | Delete the new file. |
| `styles/globals.css` | Recovery screen styles | Added responsive recovery UI styles matching the existing palette and typography. | Make fatal startup and not-found states usable on desktop and mobile. | Low. | Remove the added rule block. |
| `scripts/verify.mjs` | Static verification | Added checks for recovery UI, new worker version/scope header, 404 page, and syntax coverage for runtime modules. | Catch regressions before publication. | Low; verification-only. | Restore the prior verifier. |
| `shop.html` | Company contact link | Routed the existing Contact link to the working booking section. | Remove a confirmed dead local link without removing the contact workflow. | Low. | Restore `contact.html` link if a dedicated page is later added. |
| `scripts/main.js` | Homepage bootstrap | Replaced the invalid `document.addEventListener(...).catch(...)` chain with `bootHomepage().catch(...)`. | The invalid chain caused `Cannot read properties of undefined (reading 'catch')` during page startup. | Low. | Restore the prior bootstrap only if the bug is intentionally reintroduced. |
| `sw.js` | Root service-worker entrypoint | Added a root-scoped wrapper that imports `src/sw.js`. | Prevent static hosts from rejecting `/` scope for a worker located under `/src/`. | Low. | Remove `sw.js` and revert registration to the prior worker path. |
| `vercel.json` | Root worker headers | Added no-cache headers for `/sw.js`. | Ensure worker updates are not trapped behind a cached wrapper. | Low. | Remove the added header block. |

## Follow-up incident repair — 2026-08-06

The fresh deep-link browser audit found that recipe cards on `/blog/tag/recipes.html` requested `/blog/tag/assets/...` even though the JSON stores image names relative to the published site root. The following additive repairs preserve the existing journal, custom-image integration, and offline behavior.

| File | Function or component | Change | Reason | Risk | Rollback |
|---|---|---|---|---|---|
| `scripts/site-images.js` | `getPlatform`, `imageUrlForPath` | Kept safe descriptor-based WebSim detection while allowing a concrete public runtime, and resolved local JSON asset paths relative to the current page depth. | Preserve optional public image sync and prevent broken assets on nested routes. | Low. | Restore the previous functions. |
| `blog.html` | Journal card rendering | Replaced `CSS.escape` selector lookup with indexed card binding and centralized image fallback binding. | Avoid Safari/older-browser dependency and keep card actions stable with punctuation in titles. | Low. | Restore the previous inline module. |
| `scripts/tag-recipes.js` | Recipe tag startup | Added a missing-grid guard before rendering. | Convert malformed markup into the existing visible fallback path instead of a second null dereference. | Low. | Remove the guard. |
| `src/sw.js` | PWA shell manifest | Added the location/tag HTML pages and their loaders to the precache list. | Make direct deep links recoverable after a successful offline shell install. | Medium. | Remove the added shell entries. |
| `scripts/verify.mjs` | Static regression checks | Added checks for nested asset resolution and removal of `CSS.escape` from journal startup. | Catch the confirmed runtime regression before publication. | Low. | Remove the two checks. |
| `shop.html` | Standalone directory route | Wrapped the existing directory fragment in a valid document with the existing stylesheet, brand header, and booking link. | Direct visits previously returned a bare fragment without a document head or page shell. | Low. | Restore the fragment-only file if it is only used as an include. |

## Follow-up polish repair — 2026-08-06

The deep-link browser audit also reported a non-fatal `/favicon.ico` request on pages that did not declare an icon. Existing logo assets are now declared as page-relative favicons on the 404, journal, author, recipe-tag, and all service-area pages. This removes the browser console noise without adding a new asset or changing the visual system.

## Preview visibility repair — 2026-08-06

The standalone preview emits an expected `window.websim is unavailable` rejection when it is opened outside a WebSim host frame. Global recovery handling now ignores only that optional platform error, so it cannot replace the rendered app with a fatal recovery screen. Real startup and runtime errors remain surfaced normally.

## Blank-page resilience repair — 2026-08-10

The public-facing shell could appear empty when JavaScript was delayed, blocked, or failed before its enhancement layer ran. Homepage `.reveal` elements were hidden by default, and all service-area content was inside `<noscript>`, which is not rendered when scripting is enabled. The shell now keeps content visible by default and opts into reveal motion only after the observer stage starts. Each of the 13 service-area pages also contains a styled, usable fallback with a booking link; the location renderer replaces it with the full page when available. Verification now checks these fallbacks explicitly.
## Image Library hardening — 2026-08-11

The image administration surface was upgraded without changing the public
fallback model or the existing compatibility endpoints.

| Area | Change | Review reason |
|---|---|---|
| `scripts/site-images.js` | Centralized slot metadata, upload constraints, safe HTTPS URL handling, in-flight GET caching, atomic replace/restore clients, and nested-route fallback resolution. | Keeps public rendering simple and prevents every page from implementing its own asset policy. |
| `scripts/admin.js` | Replaced HTML-string card rendering with DOM construction, local previews, file metadata, object-URL cleanup, per-slot busy state, and accessible live status. | Prevents remote URL interpolation and makes the long-running admin workflow clearer and safer. |
| `server.js` | Added normalized `site_image_assets` storage with one-time legacy migration, atomic per-slot PUT/DELETE endpoints, raster signature validation, 5 MB streaming limits, short-lived secure cookies, same-origin mutation checks, and login throttling. | Reduces data races, rejects disguised files, limits abuse, and makes the API scale by asset rather than by full-library rewrites. |
| `styles/globals.css`, `admin.html` | Added responsive admin toolbar/card states, reduced-motion behavior, screen-reader-only heading, status/busy hooks, and a favicon. | Improves keyboard, mobile, and assistive-technology use without adding admin-only complexity. |
| `docs/IMAGE_LIBRARY.md`, `scripts/image-library.test.mjs`, `scripts/verify.mjs` | Documented the data flow and API contract, added unit coverage for the shared catalog/validation contract, and added static security/accessibility assertions. | Makes future asset additions reviewable and catches drift before publication. |

## Native Blogger journal integration — 2026-08-11

The journal now treats Blogger blog `1376240899426213942` as its canonical
source. The server fetches Blogger's public JSON feed, normalizes and
sanitizes the latest 50 posts into private project storage, refreshes the
cache every five minutes, and exposes a live `/api/blogger-rss` feed. The
homepage shows the three latest stories, while `blog.html` renders the full
native archive, filters, modal article view, manual refresh, and background
refresh. `content/blog.json` remains the static/offline fallback. Dynamic API
responses are explicitly excluded from the service-worker cache so a stale
offline shell cannot pin the journal indefinitely.

## Inquiry path and release candidate — 2026-12-01

Base: version 73. Full details, evidence, and rollback: `docs/RELEASE.md`.

| Area | Change | Reason | Rollback |
|---|---|---|---|
| Inquiry path | New `inquire.html` (one form, one handler); every inquiry action links there with `?service=`; `#booking` redirects; booking/experience modals removed | Weekly-meals CTA linked to `#booking`, a section, so the form never opened and the service was lost | Restore v73 |
| `server.js` | `service_inquiries`, `inquiry_events`, `delivery_settings` tables; validated, idempotent intake with references; delivery status + retry; admin delivery settings; `/api/coverage`; testimonial de-duplication on read | Durable intake, delivery proof, recovery | Restore v73 (tables are additive) |
| Content | `content/services.js`, `content/service-areas.js`, `content/contact.js`; service pages; location/FAQ/KML/JSON-LD from shared data | One source of truth; no unverified claims in structured data | Restore v73 |
| Homepage | Hero leads with "Private chef in Troy, NY."; aligned anchors (`#services`, `#meet-telah`, `#testimonials`); area checker; short testimonials; newsletter control removed | Clarity and an honest offer | Restore v73 |
| Accessibility | Copper/muted tokens darkened for AA; dialog focus fix; skip links; target sizes | axe-core: 0 violations on 18 routes | Restore v73 |
| SEO | Staging `noindex` + empty sitemap until `SITE.origin` is approved | Keep staging out of indexes | Restore v73 |
