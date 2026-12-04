# Blogger integration

Healthier Chef's Blogger site is the canonical journal source:

- Blog ID: `1376240899426213942`
- Site: <https://healthierchef.blogspot.com/>
- JSON feed: fetched server-side for native rendering
- RSS feed: exposed at `/api/blogger-rss` for readers and the site's RSS links

## Runtime behavior

The homepage and `blog.html` call `/api/blogger-posts`. The backend fetches
Blogger's public JSON feed, sanitizes the post HTML, extracts a safe first
image, normalizes dates/labels, and stores the latest 50 records in the
project's private database. The cached feed is refreshed at most every five
minutes; a manual refresh on the dedicated journal bypasses that cache.

Both pages also check for updates every five minutes while visible. This gives
an open page a bounded refresh window without polling hidden tabs. If Blogger
or the backend is unavailable, the checked-in `content/blog.json` archive is
used so the journal never becomes an empty shell.

## Native post experience

Posts are rendered as native cards and opened in an accessible in-page modal.
The modal includes the sanitized article content, the canonical Blogger link,
and the existing booking call to action. Content is sanitized server-side
because Blogger HTML is external input; scripts, embeds, event attributes,
non-HTTPS URLs, and unsupported tags are removed.

## RSS

Use `/api/blogger-rss` for the live feed. It proxies Blogger's RSS response
server-side and applies a short cache policy. The checked-in `rss.xml` remains
as a static fallback for hosts that do not run the optional backend.

## Adding or changing the source

Update the constants near the top of `server.js` together if the blog moves:
`BLOGGER_BLOG_ID`, `BLOGGER_SITE_URL`, `BLOGGER_JSON_URL`, and
`BLOGGER_RSS_URL`. Keep the local archive and the backend fallback behavior.
