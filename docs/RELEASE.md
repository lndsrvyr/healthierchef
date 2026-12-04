# Release candidate: inquiry path, services, coverage

Built 2026-12-01 on Websim project `mhp8yda32unwzxuzo4ya`. Base: **version 73** (the live
version and the rollback target). This work is saved as **draft version 74**
(`https://websim.com/p/mhp8yda32unwzxuzo4ya/74`). It is **not published**. Publishing,
domains, senders, and repository sync are left to the owner.

**Release status: NOT READY.** Two gates are blocked, and both need owner action:
1. **Public-host route checks.** Nothing is published, and `healthychef.on.websim.ai`
   answers "Invalid host".
2. **End-to-end delivery to a real inbox.** No email provider credentials exist, and websim
   notifications cannot run during a build.

Everything else passed in the preview, using the same Workers runtime and the real database.

---

## 1. What was wrong (weekly-meals bug)

**Reproduction on v73** (`/tmp/qa/repro.mjs`, Chromium, 1280 px):
1. Open `/`.
2. Click the card "Health-supportive weekly meal plans". A modal opens.
3. Click "Inquire about weekly cooking ↗".
4. Observed: the URL becomes `/#booking`, `#bookingModal` is not open, and the page scrolls
   to the "Begin here" section. The inquiry form needs another click, and when opened it
   defaults to "Flower-to-table dinner party".

**Cause:**
* The CTA was a plain link to `#booking`. Its value came from `site_experiences.link`,
  seeded as `'#booking'` for all four services.
* `#booking` is a section; the form lived in a modal that only opened from
  `[data-open-booking]` buttons.
* Nothing listened for the hash.
* The service was never passed, and the select's labels did not match the card names.

**Retest on this version** (same script, 1280 px and 390 px; and `ui-tests.mjs` U17 at 320 px):
1. Open `/`.
2. Click "Weekly meal plans". This goes to `/services/weekly-meals.html`.
3. Click "Ask about weekly meals ↗". This goes to `/inquire.html?service=weekly-meals`. The
   form is visible with "Weekly meal plans" selected, and there are no console errors.

## 2. Route map

| Route | Purpose | Notes |
|---|---|---|
| `/` (`index.html`) | Home: "Private chef in Troy, NY.", services, about, kind words, areas, FAQ, journal | Anchors: `#services`, `#meet-telah`, `#testimonials`, `#regions`, `#journal`, `#faq`, `#booking`. Legacy `#ingredients` still works (alias anchor). Legacy `#services` (was "Meet Telah") now lands on Services. |
| `/index.html#booking` (legacy) | Redirects to `/inquire.html?from=legacy-hash` | `scripts/legacy-hash.js` uses `location.replace`, so Back returns to the referring page. `#booking?service=<id>` keeps the service. |
| `/inquire.html` | **The** inquiry page: one form, one handler | `?service=weekly-meals\|private-dinners\|catering\|retreats-classes\|not-sure`. Legacy aliases (`flower-to-table`, `weekly-meal-plans`, …) are rewritten to the canonical ID. Unknown IDs fall back to "Choose a service". `?area=<location slug>` prefills the town. `?from=` records the entry point. |
| `/services/weekly-meals.html`, `/services/private-dinners.html`, `/services/catering.html`, `/services/retreats-classes.html` | Service pages | Generated from `content/services.js` and `content/service-areas.js` |
| `/shop.html` | Services overview (published URL kept) | Generated list |
| `/locations/<slug>.html` (18) | Town pages | "Start an inquiry" links to `inquire.html?area=<slug>`. The per-town service list and FAQ come from the shared area data. |
| `/faq.html`, `/blog.html`, `/journal/*.html` (18), `/blog/tag/recipes.html`, `/author/telah.html`, `/privacy.html`, `/terms.html`, `/sitemap.html`, `/404.html` | Unchanged routes | Booking links now go to `inquire.html`. Footer label is "Journal". |
| `/admin.html` | Admin (websim identity only) | Inquiry inbox with delivery status, retry, test-record filter, email settings |

### API

| Route | Method | Auth | Purpose |
|---|---|---|---|
| `/api/inquiries` | POST | public, same-origin | Validates, de-duplicates, rate-limits, **stores**, then returns `{reference}`, then delivers. Older v73 payloads are accepted. `kind: newsletter` is still accepted for old cached pages. |
| `/api/coverage?zip=12180` | GET | public | Looks up a ZIP on the server (zippopotam.us); the ZIP is never stored |
| `/api/admin-inquiries` | GET | admin | Inbox; also runs up to 3 due retries |
| `/api/admin-inquiries/<ref>` | PATCH | admin | Set status: new, replied, or archived |
| `/api/admin-inquiries/<ref>/retry` | POST | admin | Retry delivery now |
| `/api/admin-inquiries/<ref>/events` | GET | admin | Delivery log for one inquiry |
| `/api/admin-inquiries/retry-all` | POST | admin | Retry up to 10 undelivered |
| `/api/admin-delivery` | GET / PUT | admin | Email settings. The key is write-only; only its last 4 characters are shown. |
| `/api/admin-delivery/test` | POST | admin | Send a test email |
| `/api/testimonials` | GET / POST | public | Approved notes only (duplicates removed). POST stores as `pending`. |

## 3. Integration map

| Concern | Source | Verified here |
|---|---|---|
| Inquiry UI | `inquire.html`, `scripts/inquire.js`, `styles/site.css` | Yes (UI tests U1–U19) |
| Intake, storage, de-duplication, abuse limits | `server.js` `handleServiceInquiry` → table `service_inquiries` (+ `inquiry_events`) | Yes (API tests T1–T10, P1–P9) |
| Notification channel 1: websim inbox | `env.NOTIFICATIONS.send` to the owner and admins who opted in | **Blocked**: the platform refuses during a build ("Notifications aren’t available while building"). The failure is recorded and retried. |
| Notification channel 2: email | Resend HTTP API, `server.js` `sendInquiryEmail` | **Blocked**: no credentials. The failure path was verified against the real Resend API with an invalid key (HTTP 401 recorded, record kept, retry scheduled). |
| Retry queue | `next_attempt_at` with backoff of 2, 4, 8, 16, 32 minutes, up to 6 attempts. Runs on each new inquiry and each admin inbox load (websim has no scheduler). | Yes |
| Older data | `booking_inquiries` (v73 rows and newsletter) and `inquiries` (older) are still shown read-only in admin | 0 rows in each on 2026-12-01 |
| Newsletter | v73 stored emails with no confirmation, sending, or unsubscribe | **Public control removed** from the release candidate (unwired). |
| Testimonial submissions | `client_testimonials`, stored as `pending` until an admin publishes | Yes (pending notes are not public) |
| Service areas | `content/service-areas.js`, used by the homepage checker, location pages, FAQ, inquiry, KML, and JSON-LD | Yes (`server.js` `AREA_SLUGS` is checked for drift by `verify.mjs`) |
| Services | `content/services.js`, used by service pages, the overview, homepage cards, inquiry options, and server validation | Yes (`SERVICE_IDS` and `SERVICE_ALIASES` are checked for drift) |
| SEO | `scripts/seo-config.mjs` + `scripts/build-seo.mjs` | Staging mode: everything `noindex`, robots `Disallow: /`, empty sitemap |
| Contact email | `content/contact.js` | Hidden until confirmed (OWNER_APPROVALS C1) |

## 4. Hosting and runtime

There is **no build step**. Files are served as-is. `node scripts/build-seo.mjs [dataHost]`
regenerates the pre-rendered regions and metadata; it reads live journal, testimonial, and
policy data from `dataHost` (default `http://localhost:8081`). Run it, then
`node scripts/verify.mjs`, before publishing.

### Option 1: Websim (current)
* Static files plus `server.js` on Websim's Workers runtime. `env.DB` is the project's
  SQLite (D1 API). `env.NOTIFICATIONS`, `env.BLOB`, and websim identity headers are provided.
* **Observed limits on 2026-12-01:**
  * Direct (non-websim) visits to `https://mhp8yda32unwzxuzo4ya.c.websim.com/<path>` render
    inside a wrapper that says "Do not enter passwords or personal information on this page".
    That conflicts with an inquiry form.
  * Every response carries `x-robots-tag: noindex`.
  * `https://websim.com/@atozenith/telah/shop.html` returns 404 (deep paths only work on the
    `c.websim.com` origin).
  * The wrapper drops `#fragments`, so query parameters are used for deep links.
  * The listed domain `healthychef.on.websim.ai` answers "Invalid host".
* Unknown paths return HTTP 404 with Websim's own "Asset not found" page. `404.html`
  is used only by hosts that support a custom 404 page. Websim also serves `sitemap.xml`
  and `locations.kml` as `application/octet-stream`; the `vercel.json` header rules do not
  apply on Websim.
* **Publish and rollback** are owner actions in the Websim project's version history.
  Rollback target: **version 73**.

### Option 2: Cloudflare Workers with static assets (external host)
`server.js` is a standard Workers module and needs no changes to run. Required:

* **Runtime:** Cloudflare Workers (compatibility date 2024-09-23 or later), with static
  assets from the project root and `run_worker_first = ["/api/*"]`. `server.js` answers 404
  for non-API paths, so assets must be served by the platform.
* **404 and types:** set `not_found_handling = "404-page"` so `/404.html` is used, and serve `.xml`/`.kml` with their XML content types.
* **Bindings:** D1 database bound as `DB` (the schema is created automatically on first
  request). Optional: `BLOB` (R2-backed shim; image uploads only).
* **Secrets and environment variables (names only):**
  * `RESEND_API_KEY` (secret)
  * `INQUIRY_TO_EMAIL`
  * `INQUIRY_FROM_EMAIL` (a sender on a domain verified in Resend)
  * When `RESEND_API_KEY` is set it overrides the admin-entered settings.
* **Not available off Websim:**
  * `NOTIFICATIONS` (the websim inbox channel reports `unavailable`; email becomes the only
    notification).
  * Websim identity headers, so **`/admin.html` will not authenticate**. Before switching,
    put the admin behind an access proxy that injects identity, or add another auth method.
* **Staging:** a separate Worker and D1 database (for example `healthier-chef-staging`),
  leaving `SITE.origin` empty so pages stay `noindex`. Use `@example.com` addresses for
  tests; they are stored as test records.
* **Deploy:**
  1. `node scripts/build-seo.mjs https://<staging-host>`
  2. `node scripts/verify.mjs`
  3. `npx wrangler deploy --env staging`
* `vercel.json` describes static headers only. **Vercel cannot run `server.js`**, so forms
  would fail there. Do not choose Vercel without porting the API.

## 5. Configuration and credentials still required

| Item | Name / place | Needed for |
|---|---|---|
| Email provider key | `RESEND_API_KEY` (env) **or** Admin → Email delivery settings (stored privately in `delivery_settings`, never returned to clients) | Gate D1 |
| Recipient address | `INQUIRY_TO_EMAIL` / admin field. The owner must confirm it. | Gate D1 |
| Verified sender | `INQUIRY_FROM_EMAIL` / admin field. Needs DNS (SPF/DKIM) on a domain the owner controls. | Gate D1 |
| Websim notifications | The owner clicks "Notify me about new inquiries" in Admin | Gate D2 |
| Public host | `SITE.origin` in `scripts/seo-config.mjs`, plus publishing | Gates H1–H4 |

## 6. Monitoring and recovery

* **Daily:** Admin → Client inquiries. The status line counts new and **undelivered**
  inquiries. The **Needs attention** filter lists every inquiry that reached no one. Every
  inquiry is in this list whether or not delivery worked.
* **Health:** `GET /api/admin-delivery` reports `queue.undelivered`, `queue.retrying`,
  `queue.oldestUndelivered`, and whether email is configured.
* **Per inquiry:** `GET /api/admin-inquiries/<ref>/events` shows the intake and each
  channel attempt with the provider's error.
* **Logs:** `logs --search "[inquiries]"` (Websim), or Workers logs. Logs record the method,
  path, status, and error message only; form contents are never logged.
* **If notifications fail:**
  1. Fix the cause (key, sender domain, recipient, or notification opt-in).
  2. Click "Send a test email".
  3. Click **Retry undelivered**.
  4. Reply from the inbox. Each card has "Reply by email" with the reference in the subject.
* **Visitors are never told "received" unless the row exists.** With a database outage the
  form shows an error, keeps every value, and offers Try again, Copy my inquiry, and (once
  confirmed) the email fallback.

## 7. Rollback and data recovery

* **Rollback:** restore **version 73** in Websim's version history and publish it.
* v73 does not read the new tables. Inquiries received by this version stay in
  `service_inquiries` and must be read directly:
  `db "SELECT reference, created_at, service, location, name, email, preferred_date, party_size, notes FROM service_inquiries WHERE is_test = 0 ORDER BY created_at"`
  (or re-publish this version).
* The new tables (`service_inquiries`, `inquiry_events`, `delivery_settings`) are additive.
  v73 ignores them, and no v73 table or row was altered. One exception: three rows created
  and then deleted by the rate-limit test (test addresses only).
* The baseline v73 file set was snapshotted before any edit for diffing.

## 8. Test evidence (2026-12-01)

Environment: **Preview** = Websim draft served at `http://localhost:8081` (real Workers
runtime, real project database, Chromium 156.0.8078.79 headless via puppeteer-core). Scripts and raw
output are in the build session (`/tmp/qa/*.mjs`, `/tmp/qa/evidence-*.txt`).

| Gate | Result | Env | Observable result |
|---|---|---|---|
| R1 Weekly-meals path (reported bug) | **Pass** | Preview, 1280/390/320 px | Lands on `/inquire.html?service=weekly-meals`, form visible, service preselected, 0 console errors. v73 reproduced: `/#booking`, no form. |
| R2 Generic entry starts at "Choose a service" | Pass | Preview | U1 |
| R3 Service entry survives reload; change updates URL and survives reload | Pass | Preview | U2 |
| R4 Back / Forward | Pass | Preview | U3: service page → inquiry → Back → Forward |
| R5 Legacy `index.html#booking` (clicked and freshly opened) | Pass | Preview | U4, U5: reaches the form; Back returns to `/locations/troy-ny.html` with no bounce |
| R6 Unknown / alias / "I’m not sure yet" | Pass | Preview | U6 |
| F1 Validation errors announced | Pass | Preview | U8: `role=alert` summary focused; `aria-invalid` and `aria-describedby` on 4 fields; no request sent |
| F2 Server failure keeps values + recovery | Pass | Preview (503 injected) | U9 |
| F3 Network failure | Pass | Preview (aborted) | U10 |
| F4 No success without a server reference | Pass | Preview (200 without a reference injected) | U11 |
| F5 Mobile keyboard path to Send | Pass | 390×380 mobile viewport | Tab from notes reaches a fully visible, uncovered 54 px button; no fixed overlays. A real on-screen keyboard was not available. |
| D0 Intake stores before success; reference returned | Pass | Preview + DB | T1 `HC-261201-JB9PC`; row matches every field; event log `intake/received` |
| D0b Real browser submission | Pass | Preview 390 px | U13 `HC-261201-VQAYS` and, in the final run, `HC-261201-JXR36` (ZIP 12180 stored as area `troy-ny`): confirmation shows the server reference; focus moves to the confirmation; draft cleared |
| D3 Duplicate prevention | Pass | Preview + DB | T2 (same key) and T3 (same content, new key) return the original reference, HTTP 200; one row |
| D4 Invalid input | Pass | Preview | T4–T7: field-level 422s, honeypot 400. T9: cross-origin 403. |
| D5 Abuse limits | Pass (partial) | Preview | Per-browser 5/hour enforced (429). The per-email 5/day cap is in the code but could not be isolated, because the per-browser cap tripped first. Global 60/hour was not exercised. |
| D6 Provider failure leaves a recoverable record | Pass | Preview → real Resend API (invalid key) | P2/P3: `Provider HTTP 401` recorded; row intact; retry scheduled |
| D7 Retry | Pass | Preview | P2/P6: attempts 1→2→3 with backoff; the state machine moves failed → not_configured after config removal |
| D8 Credential stays server-side | Pass | Preview | P5: the API returns only `…0000` |
| D1 **Email received in an approved test inbox** | **Blocked** | n/a | Missing `RESEND_API_KEY`, a verified sender domain, and a confirmed recipient |
| D2 **Websim notification received** | **Blocked** | n/a | The platform refuses during a build. Test after this turn (below). |
| T1 Testimonial submissions stay private until approved | Pass | Preview + DB | A QA note was stored as `pending` (id 15), was absent from the public `GET` and present in the admin `GET`, then was deleted. |
| N1 Newsletter | Pass (removed) | Preview | The control is absent (U20); no confirmation or unsubscribe flow existed |
| A1 axe-core WCAG 2.0/2.1/2.2 A+AA, 18 routes | Pass | Preview, Chromium | 0 violations, after fixing contrast (copper and muted tokens), target size, and journal image alt text |
| A2 Keyboard | Pass | Preview | U15 (skip link → fields → Send); U19 (dialog focus, trap, Escape, return); map nodes not tabbable, with the town list as the equivalent |
| A3 Reflow / zoom | Pass | Preview, 320/390/768/1280 px | U14: no horizontal overflow on 8 routes (320 px ≈ 400% zoom) |
| A4 Reduced motion | Pass | Preview (emulated) | U18: quote rotation stops; transitions are near zero |
| P1 Performance (mobile: 4× CPU, 1.6 Mbps, 150 ms RTT, cold) | Pass | Preview | Home FCP 2.5 s / LCP 2.7 s / CLS 0.036, CTA ready 2.6 s. Weekly meals LCP 2.7 s / CLS 0.001, CTA ready 2.7 s. Inquiry LCP 2.0 s / CLS 0.016, first field ready 2.0 s. |
| C1 Route crawl | Pass | Preview | 52 HTML pages, 176 local URLs (links, assets, fragments): 0 broken, 0 missing anchors. Unknown paths return 404. |
| S1 Staging kept out of indexes | Pass | Preview | Every page `noindex,nofollow`; robots `Disallow: /`; empty sitemap. Websim also sends `x-robots-tag: noindex`. |
| S2 Approved-host build | Pass | Scratch copy with `SITE.origin` set | Absolute canonicals, `og:url`/`og:image`, a 32-URL sitemap, and a robots sitemap line, all for that host only |
| S3 Structured data uses confirmed facts only | Pass | Build | Email, credentials, `sameAs`, and the area list are withheld behind `APPROVED` flags. Troy, NY only. |
| H1 Public-host deep links and reloads | **Blocked** | n/a | Not published. The listed domain answers "Invalid host". |
| H2 iOS Safari, Android Chrome, Firefox | **Blocked** | n/a | Only Chromium is available here. Mobile was emulated in Chromium. |
| H3 Forms on the intended origin | **Blocked** | n/a | Needs H1 and D1 |
| H4 Websim version rollback | **Blocked** | n/a | Owner action (publish v74, then restore v73 and confirm, then re-publish v74) |

### Owner tests after this turn

1. **D2 (websim notification):**
   1. Open Admin and click "Notify me about new inquiries".
   2. Submit an inquiry with an `@example.com` email.
   3. Expect a "[TEST] New inquiry" in the websim bell. The admin card shows
      "websim notification sent".
   4. The four earlier test records retry on the next admin load and may also notify,
      labelled [TEST].
2. **D1 (email):**
   1. Verify a sending domain in Resend.
   2. In Admin → Email delivery settings, enter the key, sender, and recipient.
   3. Click "Send a test email".
   4. Submit an `@example.com` inquiry with the notes `[simulate-provider-failure]`. The first
      attempt fails on purpose; click "Retry delivery" and the email should arrive.
3. **H1/H3:**
   1. Publish.
   2. Open each route in §2 directly in a private window and reload it.
   3. Submit one real inquiry from the public host.
