# Owner decisions and approvals

Release candidate built on 2026-12-01 from version 73. Nothing below was invented: every
item is text the v73 site already published, or a setting that is deliberately off until
you confirm it. Each item names where it lives so it can be changed in one place.

When an item is approved, flip the flag or edit the file, then run
`node scripts/build-seo.mjs` (and `node scripts/verify.mjs`).

## A. Service areas and availability

| # | Decision | Where | Current state |
|---|---|---|---|
| A1 | Are the 18 listed towns real service areas? | `content/service-areas.js` (`SERVICE_AREA_STATUS.verified`) | `false`. Pages say "listed" and "confirmed with each inquiry". JSON-LD asserts only Troy, NY. |
| A2 | Which services are offered in each town? | `content/service-areas.js` (`services` per town) | Taken from v73 homepage region copy and location pages. Example: Windham lists private dinners and retreats, not weekly meals. |
| A3 | Is there a delivery radius or travel fee for weekly meals? | `content/services.js` (weekly-meals `logistics`) | Not stated anywhere. No radius is shown or enforced. Unlisted places get "ask about coverage". |

## B. Business claims

| # | Claim (as published in v73) | Where it appears | Action needed |
|---|---|---|---|
| B1 | "25 years", "two decades in Brooklyn" | Homepage hero chip and bio, About page | Confirm |
| B2 | "Telah replies … usually within 48 hours" | **Removed** from the services overview and inquiry confirmation | Approve a response time to show it again |
| B3 | Credentials: Institute for Integrative Nutrition (2004), Certified Drugless Practitioner, CNHP, Quantum Reflex Analysis I & II | Homepage bio, About page, FAQ | Confirm. JSON-LD credentials are withheld until `APPROVED.credentials` in `scripts/seo-config.mjs` is `true`. |
| B4 | "Recommends at least three months" (weekly meals) | FAQ, weekly meals page | Confirm (a soft minimum) |
| B5 | Social links: Instagram @handmadeorganicbytelah and @selfhealingwithtelah, Facebook "Handmade Organic by Telah", phone 646-662-2371, healthierchef.com | Every page footer (`CONNECT_HTML` in `scripts/seo-config.mjs`) | **Confirmed 2026-12-01.** `APPROVED.sameAs` is `true`. Facebook links to a search until the exact page URL is supplied. |
| B6 | Prices, minimums, guest counts, staffing, rentals, and cleanup scope | Not stated anywhere | Leave unstated, or supply approved text |
| B7 | Flower-to-table is a kind of private dinner (taxonomy) | `content/services.js`. `inquire.html?service=flower-to-table` maps to private dinners and records the `flower-to-table` variant. | Confirm. If it should be its own service, add a fifth ID and do not rename existing ones. |
| B8 | Handmade Organic connection: "Formerly Handmade Organic, Brooklyn" (footer) and the FAQ "Is Healthier Chef the same as Handmade Organic?" | Footer, FAQ | Confirm the wording. Kept as published; no new copy was added. |

## C. Contact identity

| # | Decision | Where | Current state |
|---|---|---|---|
| C1 | Is **hello@handmadeorganic.com** monitored, and should customers see it? | `content/contact.js` (`emailConfirmed`) | `false`. The "Prefer email?" fallback on the inquiry page and in its failure recovery is hidden, and the address was removed from the homepage footer, journal footers, and JSON-LD. It still appears in the Privacy and Terms text (editable in Admin → Policy pages) as the privacy contact. |
| C2 | Which address should receive inquiry emails, and from which verified sender domain? | Admin → Client inquiries → Email delivery settings | Not configured (see `docs/RELEASE.md`, Credentials) |

## D. Health, allergy, and testimonial language

| # | Item | Where | Action needed |
|---|---|---|---|
| D1 | "health-supportive", "anti-inflammatory", "gut health" | Service names, FAQ, bio | Review the wellness wording |
| D2 | FAQ "Can you accommodate dietary needs and allergies? **Yes.** … gluten-free … by default" | FAQ (`scripts/seo-config.mjs`) | No cross-contact statement exists. Approve allergy and cross-contact wording, e.g. whether the kitchen is shared and whether allergen-free can be guaranteed. |
| D3 | Testimonial by JudyJ mentions "food allergies, digestive issues, autoimmune conditions" | Featured testimonial (full text behind "Read the full note") | Confirm consent and whether to keep it featured. The homepage shows only its first sentence. |
| D4 | Testimonial by Sasha Cailleach: "back injury … special meals to support my healing" | Testimonials | Confirm |
| D5 | Journal posts (Blogger) on coffee enemas, mold illness, detox protocols, ticks | `journal/*.html`, mirrored from Blogger | Out of scope here (owner's blog). Each page carries the medical disclaimer. Consider whether to mirror them on the business site. |
| D6 | Short testimonial excerpts | Homepage, service pages | Excerpts are the client's opening sentences, unedited. Confirm clients agreed to publication. |

## E. Data clean-up

| # | Item | Action |
|---|---|---|
| E1 | The default testimonials were seeded twice (`client_testimonials` ids 1–7 and 8–14) | The public site now shows each one once. Delete ids 8–14 in Admin → Client notes when convenient. |
| E2 | Four test inquiries (`HC-261201-JB9PC`, `HC-261201-FK6QY`, `HC-261201-VQAYS`, `HC-261201-JXR36`) | Flagged as test records (`@example.com`) and shown only under the "Test records" filter. They are kept as evidence; archive or delete them whenever you like. |

## F. Hosting and publishing (owner-only actions)

| # | Decision |
|---|---|
| F1 | Choose the public host: Websim or Cloudflare (see `docs/RELEASE.md`). Websim currently shows visitors a "Do not enter passwords or personal information" banner on direct links, which conflicts with an inquiry form. |
| F2 | Set `SITE.origin` in `scripts/seo-config.mjs` to the approved public URL. That turns on indexing, canonical URLs, and the sitemap for that host only. |
| F3 | Publish this version, and fix or remove `healthychef.on.websim.ai`, which currently answers "Invalid host". |
| F4 | Turn on websim inquiry notifications in Admin ("Notify me about new inquiries"). Until you do, the websim notification channel reports "no one subscribed". |
