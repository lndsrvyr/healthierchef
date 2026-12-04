# Public URL Failure Diagnosis

Date: 2026-08-05
Scope: static publication path for the existing Telah multi-page site.

## Evidence and limits

The repository contains a static multi-page site, not a compiled SPA. The configured local server returned the expected HTML, JavaScript, CSS, JSON, service worker, and image resources for the root and representative nested pages. A concrete public hostname was not supplied, so signed-out/incognito/public-origin requests, OAuth origin configuration, and cross-browser remote testing cannot be directly verified from this workspace.

## Concise diagnosis

| Category | Finding | Status |
| --- | --- | --- |
| Application mount | No framework mount target; HTML pages render directly. Service-area pages depend on a client-side renderer. | Confirmed |
| Nested-page startup | `locations/*.html` hides its only useful content behind `<noscript>` and `scripts/location.js` has no outer catch. A failed optional WebSim module/import can leave `#locationPage` empty. | Confirmed code path |
| Optional WebSim dependency | `scripts/site-images.js` dynamically imports `https://esm.websim.com/@websim/websim-socket`. It is enhancement-only, but location rendering treated it as required. | Confirmed |
| Homepage fatal startup | `scripts/main.js` assumes `IntersectionObserver` and every index control exists; one unsupported API or unexpected markup difference aborts the remaining startup sequence. | Confirmed code risk |
| Storage | Newsletter persistence calls `localStorage.setItem` without protection. Private browsing or denied storage can throw during a user action. | Confirmed code risk |
| Journal data | `blog.html` has no catch for its initial JSON fetch chain; a non-JSON response or unavailable resource leaves the journal grid empty with an unhandled rejection. | Confirmed code risk |
| Asset resilience | Custom image URLs are inserted into generated markup without URL validation; broken/stale custom image URLs have no fallback handler. | Confirmed code risk |
| Service worker | The worker is registered from `/src/sw.js`, so its default scope is `/src/`, not the site root. The current `vercel.json` does not declare `Service-Worker-Allowed: /`. | Confirmed deployment risk; not proven as the blank-screen cause |
| Routing | The site intentionally uses real `.html` pages and relative links. Existing direct HTML paths resolve under the local static server. Unknown extensionless routes return 404, which is expected for this architecture. | No confirmed regression |
| Auth/API | No app authentication or startup API dependency was found. WebSim image admin/sync is optional; booking/newsletter are local persistence only. | Not applicable to startup |

## Likely editor/public difference

The editor preview can provide the WebSim runtime and permit the external WebSim socket module while a public visitor can be signed out, offline, privacy-restricted, CSP-restricted, or on a slower connection. The location page currently has no recovery path for that difference. The homepage and journal have similar but less severe optional-dependency and data-error gaps.

## Affected routes

- All 13 `locations/*.html` pages: client-rendered content can be blank if the optional image integration fails before rendering.
- `/`: static content is present, but startup interactions can be partially initialized after an unsupported browser API or unexpected runtime exception.
- `/blog.html`: initial journal content can remain empty after a failed JSON request.
- `/blog/tag/recipes.html`: duplicate initial fetches have no visible error state.

## Proposed repair sequence

1. Add a small privacy-conscious runtime diagnostics module with a recovery screen and safe storage reset.
2. Make location rendering render the full page from local fallbacks first; load custom WebSim images opportunistically.
3. Harden homepage startup with guarded stage execution and feature detection, without delaying the static shell.
4. Harden journal/tag data loading and important image fallbacks.
5. Make service-worker scope/versioning explicit and safe for root navigation where hosting headers support it.
6. Extend the dependency-free verification script to validate critical module paths, fallback markup, and asset references.
7. Re-run syntax/static checks and probe root, every nested route, assets, and direct deep-link behavior on a production-like static server.

## Files likely to change

- `scripts/main.js`
- `scripts/location.js`
- `scripts/site-images.js`
- `blog.html`
- `blog/tag/recipes.html`
- `src/sw.js`
- `vercel.json`
- `styles/globals.css`
- `scripts/verify.mjs`
- New `scripts/runtime-diagnostics.js`
- New `REPAIR_LOG.md`

## Risks and rollback

The repairs are additive and preserve the existing page markup, branding, WebSim image sync, IndexedDB stores, and service-worker behavior. Roll back by reverting the files listed above (or restoring the pre-change revision) and republishing; no user database records or uploaded images are modified.

## Post-repair evidence

- `npm run verify`: PASS. Static checks cover 17 existing HTML surfaces, the recovery UI, service-worker version/scope configuration, and all runtime module syntax.
- Production-like local static server: PASS. All 21 HTML files returned HTTP 200, including every location page, the root, journal, tag page, admin page, and `404.html`.
- Local referenced-resource probe: PASS. 35 local linked resources returned HTTP 200.
- Mobile visual sanity check: PASS for `/locations/albany-ny.html` at 390×844; the location page rendered its hero and content rather than an empty main.
- Direct preview console caveat: the screenshot runner reported that `window.websim` is unavailable outside a WebSim host frame. The repaired location path now treats that runtime as optional and renders local assets; the WebSim image enhancement logs a warning and falls back.
- Actual published hostname, private browsing, OAuth origins, CDN/CSP headers, and Safari/Firefox sessions remain manual checks because no public URL or cross-browser runner is available in this workspace.

## Follow-up incident audit — 2026-08-06

The production-like browser smoke test found one remaining confirmed asset-path defect: `blog/tag/recipes.html` rendered the root-relative JSON image names as document-relative URLs, producing requests such as `/blog/tag/assets/textures/recipe1.png` and leaving its cards visually broken. This was not covered by the prior static path check because the bad URL was assembled at runtime.

The repair makes shared asset paths depth-aware, removes the journal's `CSS.escape` dependency, safely recognizes a concrete public WebSim runtime when one is available, and adds all location/tag HTML and their loaders to the service-worker shell. Fresh Chromium deep-link runs now render the journal data and location content without fatal browser error markers; the nested recipe page requests `/assets/textures/recipe1.png` and `/assets/textures/recipe2.png` successfully.

The local server still reports `/favicon.ico` 404s for pages that do not declare their own icon. This is a non-fatal polish issue and does not block application mounting. The actual WebSim public hostname, publication visibility, CDN/CSP headers, private-mode storage behavior, OAuth settings, and Safari/Firefox runs remain unverified without the published URL and cross-browser access.

The previously fragment-only `shop.html` surface was also wrapped as a valid standalone HTML route while retaining its existing directory content and links.
