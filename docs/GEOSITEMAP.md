# Geositemap

The site publishes two complementary geospatial files:

- `/geositemap.xml` is a legacy Google geo-sitemap envelope using the
  `geo:geo` extension and pointing to the KML dataset.
- `/locations.kml` is a standards-compliant KML 2.2 document containing one
  placemark for each of the 13 service-area pages, with WGS84 longitude,
  latitude, and altitude coordinates.

Both files use the project’s Websim URL because no custom production hostname
is configured in the workspace. They are advertised independently in
`robots.txt`, and deployment headers set the XML and KML content types.

The standard XML sitemap remains the primary crawl sitemap. The geositemap is
kept separate so the geo extension does not introduce non-standard elements
into the regular page URL sitemap. Location coordinates are maintained in the
same source data used by the location-page structured metadata and are checked
for all 13 placemarks by `scripts/verify.mjs`.
