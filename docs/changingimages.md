# Changing Images

This guide explains how Telah can update the photos used across the Healthier
Chef website.

There are two ways to do it:

1. Replace one image directly in the admin dashboard.
2. Change many images, titles, or alt text together in Google Sheets.

The Google Sheets method validates the complete sheet before applying anything.
If the sheet has a mistake, the current live images remain unchanged.

## Before you begin

- You must be signed in with an authorized admin account.
- Manual uploads must be PNG, JPEG, WebP, GIF, or AVIF.
- Each manually uploaded image must be 5 MB or smaller.
- Google Sheets image URLs must be public HTTPS URLs that point directly to an
  image. Private Drive links, HTTP links, and links that require a Google
  login will not work.

The website keeps local fallback images, so an image API outage does not leave
the public pages blank.

## Open the image library

1. Open the Healthier Chef homepage.
2. Click the round profile icon in the upper-right corner.
3. Use the sign-in form in the modal.
4. If the modal offers “Continue as admin,” use that option with your
   authorized Websim account.
5. After signing in, click the small admin icon in the modal’s upper-right
   corner, or open admin.html directly.

The admin dashboard contains the Google Sheets controls above the image cards.

## Change one image manually

1. Find the card for the image you want to change. The card shows its name and
   where it is used.
2. Click “Choose image.”
3. Select a PNG, JPEG, WebP, GIF, or AVIF file no larger than 5 MB.
4. Confirm the preview, then click “Replace.”
5. Wait for the status message confirming that the image was published.

The new image is stored in the backend and appears everywhere that asset key
is used. Public pages refresh their image library when they load, when the tab
becomes active, and approximately every 60 seconds while open.

### Restore a manually changed image

Click “Restore original” on that card and confirm. This removes the manual
override and returns the checked-in local fallback.

If a Google Sheet is connected, a sheet override has priority over a manual
upload. The manual upload is preserved but will not be visible until the sheet
row is cleared or the sheet is disconnected.

## Change images in a batch with Google Sheets

### 1. Download the current catalog

In the admin dashboard, click “Download CSV.” The file is named
healthier-chef-image-library.csv.

The export includes these columns:

| Column | What to do |
| --- | --- |
| asset_key | Do not change. This is the permanent identifier for the image. |
| title | Edit the human-readable image title if needed. |
| alt_text | Edit the accessibility description of the image. |
| image_url | Put the public HTTPS image URL here. |
| fallback_url | Reference only. Do not change. |
| usage | Reference only. Do not change. |

### 2. Import the CSV into Google Sheets

In Google Sheets, create or open a spreadsheet and use File → Import → Upload
to upload the downloaded CSV. Import it as a new sheet or replace the contents
of a dedicated image-library tab.

Keep the header row exactly as exported. Keep every asset row in the sheet.
The backend expects one row for every replaceable image, with no duplicate or
missing asset_key values.

### 3. Edit the sheet

Edit only these fields:

- title — a short title for the image.
- alt_text — a useful description for someone who cannot see the image.
- image_url — a public HTTPS URL to the image.

Do not change these asset keys:

recipe1
recipe2
recipe3
recipe4
recipe5
journey_background
telah_portrait
service_meal_plans
service_flower_table
service_catering
service_retreats
logo
paper_texture
location_albany_ny
location_loudonville_ny
location_colonie_ny
location_east_greenbush_ny
location_country_knolls_ny
location_saratoga_springs_ny
location_niskayuna_ny
location_clifton_park_ny
location_bethlehem_ny
location_great_barrington_ma
location_rhinebeck_ny
location_schenectady_ny
location_troy_ny

For an image you want to stop managing from the sheet, clear its image_url.
Syncing that blank value removes the sheet override and reveals the previous
manual upload, or the local fallback if no manual upload exists.

If you are changing only the title or alt text of an image that should remain
sheet-managed, leave its existing image_url in place.

### 4. Publish the sheet as CSV

In Google Sheets:

1. Select File → Share → Publish to web.
2. Choose the sheet containing the image catalog.
3. Choose the CSV format.
4. Publish it and copy the resulting URL.

Anyone with that published URL can read the catalog. Do not put private notes,
passwords, or unrelated information in the published sheet.

### 5. Save and preview the sheet

1. Paste the published CSV URL into Published CSV sheet URL.
2. Click Save sheet URL.
3. Click Preview changes.

Preview reads and validates the sheet but does not change the website. Review
the number of changed rows and the listed asset keys.

### 6. Apply the batch update

When the preview looks correct, click Sync sheet and confirm.

The backend applies the sheet rows in one atomic operation. The update changes
the active image URLs, titles, and alt text together. A malformed URL, unknown
key, duplicate key, missing key, oversized sheet, or incomplete CSV stops the
sync without changing the current live image set.

## Disconnect the sheet

Click Disconnect in the Google Sheets panel and confirm. This removes the
sheet override layer and restores the previous backend-managed/manual images.
It does not delete the manual image records.

You can reconnect the same sheet later by saving its URL and syncing again.

## What each image slot controls

| Asset key | Used for |
| --- | --- |
| recipe1–recipe5 | Homepage, journal, ingredient, and experience imagery. |
| journey_background | Chapter 3 journey-section background. |
| telah_portrait | Chapter 6 portrait of Telah beside “We make space for the good part.” |
| service_* | The four editable culinary experience images on the homepage. |
| logo | Brand logo in navigation and site surfaces. |
| paper_texture | Homepage grain and paper texture. |
| location_* | The aerial hero image for each service-area page. |

The exact usage text for every row is also included in the downloaded CSV.

## Troubleshooting

### The preview says rows are missing

The sheet must contain every exported asset key exactly once. Download a fresh
CSV and compare the asset_key column. Do not rename keys or add spaces.

### The preview says an image URL is unsafe

Use a direct HTTPS image URL. Open the URL in a private browser window to
confirm that it loads without signing in. A Google Sheets URL is not an image
URL; the image_url cell must point to the actual photo file.

### The image did not change immediately

Click another browser tab and return to the site, or reload the page. Open
public pages poll for changes approximately every 60 seconds. Also confirm
that the sheet was republished after the last edit and that the image URL still
loads publicly.

### A manual upload is not visible

The connected Google Sheet is active for that asset. Keep the desired image
URL in the sheet, clear that row’s image_url, or disconnect the sheet.

### The sync failed

Do not delete or rebuild the sheet. Read the error shown under the Google
Sheets controls, correct the indicated row, and run Preview again. Failed
validation leaves the current live images untouched.

## Backend reference

The dashboard uses these same-origin endpoints:

- GET /api/site-images.csv — authenticated catalog export.
- GET /api/site-images — public merged image and metadata library.
- POST /api/site-images/sheet — save a published sheet URL.
- POST /api/site-images/sheet/preview — validate and preview changes.
- POST /api/site-images/sheet/sync — atomically apply the sheet override layer.
- DELETE /api/site-images/sheet — disconnect the sheet and clear its overrides.
- PUT /api/site-images/:key — manually upload one image.
- DELETE /api/site-images/:key — restore one image’s checked-in fallback.

All admin mutations require the existing authenticated admin session and
same-origin protections.
