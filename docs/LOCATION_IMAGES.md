# Location imagery

Every service-area page has a generated aerial hero image with a local sense of
place. The fallback files live in `assets/locations/` and are keyed by the
location slug, for example `location_troy_ny.png`. The page renderer uses the
same key with the image library API, so an administrator can replace one image
without changing page markup or redeploying the site.

## Prompt source

`content/location-image-prompts.json` is the source of truth for the image
generation prompts. Each entry records the location, asset key, named points of
interest, and the full prompt used to create the fallback image. Prompts keep a
consistent 16:9 editorial treatment and reserve darker space for the hero
headline while naming specific local landmarks.

## Admin workflow

Sign in at `admin.html` with an approved admin identity. The location slots are
listed with the existing recipe and brand assets. Uploading a PNG, JPEG, WebP,
GIF, or AVIF under 5 MB replaces only that slot; “Restore original” removes the
override and returns the page to its checked-in generated image.

The backend stores overrides in the normalized `site_image_assets` table and
validates both MIME type and raster file signature. Public pages continue to
work with their local fallbacks if the API is unavailable, and the service
worker runtime-caches the generated asset after its first location-page
visit, preserving repeat offline visits without adding the full 32 MB image set
to every new install.
