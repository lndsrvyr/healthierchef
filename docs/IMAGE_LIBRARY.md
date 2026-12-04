# Image Library

The Image Library is the small authenticated control plane behind the site's
replaceable visual assets. It is intentionally separate from the public page
renderer: public pages depend on stable local fallbacks, while the admin page
can enhance them with a published override.

## Data flow

```text
admin.html
  -> scripts/admin.js (rendering, previews, status)
  -> scripts/site-images.js (asset catalog, URL safety, API client)
  -> PUT /api/site-images/:key (upload + publish in one request)
  -> BLOB + site_image_assets row

public page
  -> GET /api/site-images
  -> sheet override, manual upload, or checked-in local fallback
```

The image library also supports an optional Google Sheets CSV source. The
sheet override layer is stored separately from manual uploads, so disconnecting
the sheet reveals the previous backend-managed image state without deleting it.
For the operator walkthrough, see [Changing Images](changingimages.md).

`ASSET_SLOTS` is the source of truth for keys, labels, usage notes, and
fallback paths. The server repeats the key allowlist deliberately: a browser
catalog is not an authorization boundary.

## API contract

### `GET /api/site-images`

Public and cacheable for a short period. Returns:

```json
{
  "images": { "recipe1": "https://..." },
  "assets": {
    "recipe1": { "url": "https://...", "title": "...", "altText": "...", "source": "sheet" }
  },
  "updatedAt": "2026-08-11T00:00:00.000Z",
  "version": "2026-08-11T00:00:00.000Z",
  "sync": { "sheetUrl": "https://docs.google.com/...", "enabled": true }
}
```

### Google Sheets CSV sync

The admin page can download healthier-chef-image-library.csv. Keep the
exported asset_key values unchanged, edit title, alt_text, and image_url,
publish the sheet as CSV, and save its URL in the admin page.
Preview validates the full catalog without writing. Sync applies all rows in a
single database batch; an invalid, duplicate, unknown, or missing key aborts
the entire sync. An empty image_url clears that sheet override and exposes
the existing manual upload or local fallback.

Only public HTTPS Google Sheets URLs are accepted. The backend fetches the CSV,
so Google credentials are never stored in the project. The public frontend
refreshes its image library version on page load, tab focus, and a lightweight
60-second poll, applying changed URLs, titles, and alt text without a reload.

### `PUT /api/site-images/:key`

Requires an admin session and a same-origin request. The request body is the
raw image bytes and its `Content-Type` must be one of PNG, JPEG, WebP, GIF, or
AVIF. Maximum size is 5 MB. The server checks the file signature before writing
it to Blob storage and then upserts the corresponding database row.

### `DELETE /api/site-images/:key`

Requires an admin session and restores the checked-in original by removing the
override row. The associated uploaded Blob is deleted when the storage binding
supports deletion; cleanup failure does not prevent the visual fallback from
being restored.

### Compatibility endpoints

`POST /api/site-images` still accepts the old full-map payload for older admin
clients. `POST /api/admin-upload` remains available for older integrations,
but new code should use the atomic per-slot `PUT` endpoint.

## Database

The normalized `site_image_assets` table is the active store:

| Column | Purpose |
| --- | --- |
| `asset_key` | One of the server allowlisted slots; primary key |
| `url` | Public HTTPS Blob URL |
| `blob_key` | Storage key used for cleanup |
| `content_type` | Detected raster MIME type |
| `size_bytes` | Validated payload size |
| `uploaded_by` | Admin identity that published the asset |
| `updated_at` | ISO timestamp used for cache/version metadata |

The original `site_images` JSON table is retained for backwards compatibility
and one-time migration. It is not used for normal per-slot writes.

`site_image_sync_settings` stores the optional published sheet URL and sync
status. `site_image_sheet_overrides` stores the active sheet rows separately
from `site_image_assets`; manual uploads are never overwritten by a sheet sync.

## Operational notes

- Websim identity login is enabled for the configured admin identities,
  including `@healthierchef`, as well as the current project owner. Password
  accounts remain separate and are not changed by identity access.
- Never add SVG to the accepted formats without reviewing the serving headers
  and content-security policy. Raster-only uploads keep the admin surface from
  becoming an arbitrary script-hosting path.
- Keep local fallback files in the repository. They are the offline and API
  outage experience, not merely development fixtures.
- If a new visual is added, update `ASSET_SLOTS`, the server allowlist and
  catalog, its fallback file, and the relevant public markup together. The
  static verifier should receive a matching contract assertion.
- The browser validates type and size for fast feedback; the server repeats all
  validation because browser checks are advisory.
