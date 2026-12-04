const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_KEYS = new Set([
  'recipe1', 'recipe2', 'recipe3', 'recipe4', 'recipe5', 'logo', 'paper_texture',
  'journey_background', 'telah_portrait',
  'service_meal_plans', 'service_flower_table', 'service_catering', 'service_retreats',
  'location_albany_ny', 'location_loudonville_ny', 'location_colonie_ny',
  'location_east_greenbush_ny', 'location_country_knolls_ny', 'location_saratoga_springs_ny',
  'location_niskayuna_ny', 'location_clifton_park_ny', 'location_bethlehem_ny',
  'location_great_barrington_ma', 'location_manchester_vt', 'location_rhinebeck_ny', 'location_schenectady_ny', 'location_troy_ny',
  'location_lake_george_ny', 'location_windham_ny', 'location_catskills_ny', 'location_woodstock_ny'
]);
const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif']);
const IMAGE_CATALOG = [
  ['recipe1', 'Testimonial background image', 'Homepage, journal, Troy, Great Barrington', 'assets/photos/recipe1.jpg', 'Salad plates with greens, cucumber and sprouts'],
  ['recipe2', 'Herbs / arrival image', 'Homepage, journal, ingredient cards', 'assets/textures/recipe2.png', 'Warm herbs and grains prepared for a private dinner'],
  ['recipe3', 'Roots / philosophy image', 'Homepage, ingredient cards, most location pages', 'assets/textures/recipe3.png', 'Seasonal roots and greens on a linen table'],
  ['recipe4', 'Greens / cooking image', 'Homepage, ingredient cards', 'assets/textures/recipe4.png', 'A nourishing grain bowl with fresh greens'],
  ['recipe5', 'Seasonal hero image', 'Homepage, Saratoga Springs, Rhinebeck', 'assets/textures/hero-beets.jpg', 'Roasted beets with basil and hazelnuts in a steel bowl'],
  ['journey_background', 'Journey / Chapter 03 background', 'Homepage Chapter 03 journey section', 'assets/experiences/flower-to-table.webp', 'Seasonal food and flowers prepared for a gathering'],
  ['telah_portrait', 'Telah / portrait', 'Homepage Chapter 06 introduction, Telah’s story', 'assets/telah/telah-portrait.jpg', 'Portrait of Telah Quemere, Healthier Chef'],
  ['service_meal_plans', 'Weekly meal plans / service image', 'Homepage culinary experiences', 'assets/experiences/meal-plans.webp', 'A colorful bowl of cooked seasonal vegetables'],
  ['service_flower_table', 'Flower-to-table / service image', 'Homepage culinary experiences', 'assets/photos/service_flower_table.jpg', 'A dining table set beside a jar of fresh yellow flowers'],
  ['service_catering', 'Year-round catering / service image', 'Homepage culinary experiences', 'assets/photos/service_catering.jpg', 'Plated dishes set out along the table at a catered event'],
  ['service_retreats', 'Retreats and classes / service image', 'Homepage culinary experiences', 'assets/photos/service_retreats.jpg', 'A slice of dark cake with crumble and cream'],
  ['logo', 'Brand logo', 'Navigation and Explore page', 'assets/logo/logo.png', 'Healthier Chef logo'],
  ['paper_texture', 'Paper texture', 'Homepage grain overlay', 'assets/textures/paper_texture.png', 'Paper texture'],
  ['location_albany_ny', 'Albany aerial hero', 'Albany location page', 'assets/locations/location_albany_ny.webp', 'Aerial view of Albany, New York'],
  ['location_loudonville_ny', 'Loudonville aerial hero', 'Loudonville location page', 'assets/locations/location_loudonville_ny.webp', 'Aerial view of Loudonville, New York'],
  ['location_colonie_ny', 'Colonie aerial hero', 'Colonie location page', 'assets/locations/location_colonie_ny.webp', 'Aerial view of Colonie, New York'],
  ['location_east_greenbush_ny', 'East Greenbush aerial hero', 'East Greenbush location page', 'assets/locations/location_east_greenbush_ny.webp', 'Aerial view of East Greenbush, New York'],
  ['location_country_knolls_ny', 'Country Knolls aerial hero', 'Country Knolls location page', 'assets/locations/location_country_knolls_ny.webp', 'Aerial view of Country Knolls, New York'],
  ['location_saratoga_springs_ny', 'Saratoga Springs aerial hero', 'Saratoga Springs location page', 'assets/locations/location_saratoga_springs_ny.webp', 'Aerial view of Saratoga Springs, New York'],
  ['location_niskayuna_ny', 'Niskayuna aerial hero', 'Niskayuna location page', 'assets/locations/location_niskayuna_ny.webp', 'Aerial view of Niskayuna, New York'],
  ['location_clifton_park_ny', 'Clifton Park aerial hero', 'Clifton Park location page', 'assets/locations/location_clifton_park_ny.webp', 'Aerial view of Clifton Park, New York'],
  ['location_bethlehem_ny', 'Bethlehem aerial hero', 'Bethlehem location page', 'assets/locations/location_bethlehem_ny.webp', 'Aerial view of Bethlehem, New York'],
  ['location_great_barrington_ma', 'Great Barrington aerial hero', 'Great Barrington location page', 'assets/locations/location_great_barrington_ma.webp', 'Aerial view of Great Barrington, Massachusetts'],
  ['location_manchester_vt', 'Manchester aerial hero', 'Manchester location page', 'assets/locations/location_manchester_vt.webp', 'Aerial view of Manchester, Vermont'],
  ['location_rhinebeck_ny', 'Rhinebeck aerial hero', 'Rhinebeck location page', 'assets/locations/location_rhinebeck_ny.webp', 'Aerial view of Rhinebeck, New York'],
  ['location_schenectady_ny', 'Schenectady aerial hero', 'Schenectady location page', 'assets/locations/location_schenectady_ny.webp', 'Aerial view of Schenectady, New York'],
  ['location_troy_ny', 'Troy aerial hero', 'Troy location page', 'assets/locations/location_troy_ny.webp', 'Aerial view of Troy, New York'],
  ['location_lake_george_ny', 'Lake George aerial hero', 'Lake George location page', 'assets/locations/location_lake_george_ny.webp', 'Aerial view of Lake George, New York'],
  ['location_windham_ny', 'Windham aerial hero', 'Windham location page', 'assets/locations/location_windham_ny.webp', 'Aerial view of Windham, New York'],
  ['location_catskills_ny', 'Catskills aerial hero', 'Catskills location page', 'assets/locations/location_catskills_ny.webp', 'Aerial view of the Catskill Mountains, New York'],
  ['location_woodstock_ny', 'Woodstock aerial hero', 'Woodstock location page', 'assets/locations/location_woodstock_ny.webp', 'Aerial view of Woodstock, New York'],
].map(([key, title, usage, fallback, altText]) => ({ key, title, usage, fallback, altText }));
const IMAGE_CATALOG_BY_KEY = new Map(IMAGE_CATALOG.map(asset => [asset.key, asset]));
const SHEET_MAX_BYTES = 512 * 1024;
const SHEET_MAX_ROWS = IMAGE_CATALOG.length;
const SHEET_HOSTS = new Set(['docs.google.com', 'docs.googleusercontent.com']);
const BLOGGER_BLOG_ID = '1376240899426213942';
const BLOGGER_SITE_URL = 'https://healthierchef.blogspot.com';
const BLOGGER_JSON_URL = `https://www.blogger.com/feeds/${BLOGGER_BLOG_ID}/posts/default?alt=json&max-results=50`;
const BLOGGER_RSS_URL = `${BLOGGER_SITE_URL}/feeds/posts/default?alt=rss&max-results=50`;
const BLOGGER_CACHE_TTL_MS = 5 * 60 * 1000;
const BLOGGER_MAX_POSTS = 50;
const BLOGGER_SANITIZER_SINCE = '2026-11-20T18:09:00.000Z';
const ADMIN_IDENTITY_EMAILS = {
  atozenith: 'telahq@gmail.com',
  justinfarrow: 'justin.farrow@gmail.com',
  healthierchef: 'healthierchef',
  coldpillow6501422: 'coldpillow6501422',
};
const ADMIN_USERNAMES = new Set(Object.keys(ADMIN_IDENTITY_EMAILS));
const EXPERIENCE_DEFAULTS = [
  ['weekly-meal-plans', 'Health-supportive weekly meal plans', 'Year-round / every season', 'Ongoing, practical cooking designed to bring more ease and nourishment to real life.', 'A thoughtful rhythm of seasonal meals, prepared with care and shaped around the way your household actually eats.', 'People looking for a steadier, more nourishing kitchen routine.', 'Winter is a natural moment for warming food, simple rituals, and year-round nourishment.', 'Personalized planning, seasonal cooking, and food that is ready to live with you.', 'Inquire about weekly cooking', '#booking', 'service_meal_plans', 1],
  ['flower-to-table', 'Flower-to-table dinner parties', 'Year-round / intimate gatherings', 'Seasonal food, flowers, and a beautiful table brought together for an evening worth lingering over.', 'A warm, intimate dinner shaped around your people, your home, and the feeling you want the evening to hold.', 'Summer celebrations, intimate dinners, and gatherings that call for a little more beauty.', 'Summer opens the door to flowers, abundant produce, and long evenings around the table.', 'A considered menu, a sense of occasion, and hospitality that feels personal rather than formal.', 'Create a flower-to-table dinner', '#booking', 'service_flower_table', 2],
  ['year-round-catering', 'Year-round catering', 'Year-round / seasonal gatherings', 'Flexible, seasonal cooking for gatherings, celebrations, and private occasions throughout the year.', 'A menu that meets the shape of your gathering, from generous shared plates to a more intimate table.', 'Private events and seasonal occasions that want food with a clear point of view.', 'Autumn brings a natural spirit of gathering, generous tables, and food made to share.', 'Thoughtful menu planning, beautiful food, and a calm presence around the details that matter.', 'Inquire about catering', '#booking', 'service_catering', 4],
  ['retreats-classes', 'Retreats & classes', 'Spring / cooking and learning', 'A seasonal space for cooking, nourishment, gathering, and learning together.', 'A slower kind of gathering where food becomes a way to practice attention, share knowledge, and enjoy the season.', 'People who want to learn, cook, and spend meaningful time around food.', 'Spring invites fresh starts, generous learning, and the energy of coming together.', 'Seasonal perspective, approachable technique, and an atmosphere that leaves room to participate.', 'Ask about retreats & classes', '#booking', 'service_retreats', 3],
].map(([slug, name, season, shortDescription, experience, idealFor, seasonalConnection, brings, cta, link, imageKey, displayOrder]) => ({ slug, name, season, shortDescription, experience, idealFor, seasonalConnection, brings, cta, link, imageKey, displayOrder }));
const TESTIMONIAL_DEFAULTS = [
  {
    authorName: 'JudyJ',
    quote: `Handmade Organic more than lives up to its name.

Telah is a fantastic chef and also extremely knowledgeable about food allergies, digestive issues, autoimmune conditions, and general wellness. She has mastered many approaches, synthesizing to best serve her clients, whose needs vary enormously.

Every stage of the process, from consulting, menu planning, shopping for ingredients, the actual cooking, and delivery, is done with special care. Every dish is prepared with loving intention and top-notch ingredients.

The portions are generous, easy to work with, and keep well. Each serving is delicious and feels deeply nurturing.

Telah genuinely cares and is generous with her time, energy, and support, including sharing information and resources.

For special events, Handmade Organic offers especially beautiful desserts, in addition to a variety of savory dishes.

I’m getting hungry just writing this testimonial!`,
    organization: '',
    featured: 1,
    displayOrder: 1,
  },
  {
    authorName: 'Stacey Platt',
    quote: `I love Telah's food. We've been working together for more than a month, and she has yet to repeat a dish. When I cook, I prepare one or two vegetables. Telah's dishes contain a colorful bounty of a changing variety of vegetables. I'm eating so healthy and saving so much time in shopping and food prep.`,
    organization: 'Dwell Well',
    displayOrder: 2,
  },
  {
    authorName: 'Anna D',
    quote: `Telah's food has made a huge difference in our family's life. Her food is nutritious and delicious. She is professional and reliable and will work with you to figure out a menu that fits your needs and budget. Give her a try, you won't regret it!`,
    organization: '',
    displayOrder: 3,
  },
  {
    authorName: 'Sasha Cailleach',
    quote: `Telah Quemere cooked for me a few years ago when I had a back injury and couldn't cook for myself, and the food was amazing. She made me special meals to support my healing - and delivered them to me! I so recommend her.`,
    organization: '',
    displayOrder: 4,
  },
  {
    authorName: 'Marilyn',
    quote: `This past week's selections from you were delicious!

I have been enjoying doing yard work and heading into the house after the day is finished, knowing that there is yummy, nutritious food waiting for us to heat up.

Thank you for well-balanced, carefully prepared plant-based meals!!!`,
    organization: '',
    displayOrder: 5,
  },
  {
    authorName: 'Carmen A',
    quote: `Telah Quemere has a flare for healthy and wonderfully tasting meals. She worked with me to gain an understanding of eating balanced meals and help me stay on track with my busy schedule.`,
    organization: '',
    displayOrder: 6,
  },
  {
    authorName: 'Suzanne',
    quote: `Thank you to you both for an outstanding meal. Telah was a true professional and made a delicious dinner for us tonight. She obviously put in a lot of effort and thought into the meal, and it showed. She was also so friendly with our guests and made the dinner so special!`,
    organization: 'Allbooked Retreats',
    displayOrder: 7,
  },
];
const POLICY_DEFAULTS = {
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    intro: 'Healthier Chef respects your privacy. This policy explains what information this site collects, why it is used, and the choices available to you.',
    body: '## Information we collect\n\nWhen you submit a booking inquiry, we may receive your name, email address, location, service preferences, and any details you choose to share. The site may also receive basic technical information such as browser type, device information, and pages requested.\n\n## How we use information\n\nWe use inquiry details to respond to requests, plan services, and communicate about an experience you asked about. We use limited technical information to keep the site secure, understand general site performance, and improve the experience.\n\n## Information sharing\n\nHealthier Chef does not sell personal information. Information may be shared with service providers that help operate the site, deliver email, store data, or maintain security, and only as needed for those purposes. We may disclose information when required by law or to protect rights, safety, and the integrity of the site.\n\n## Cookies and local storage\n\nThe site may use essential browser storage for preferences, offline functionality, and inquiry drafts. You can manage cookies and storage through your browser settings.\n\n## Retention and security\n\nWe retain inquiry information only as long as reasonably needed for the purpose it was collected, business records, or legal obligations. We use reasonable safeguards, but no online system can be guaranteed completely secure.\n\n## Your choices\n\nYou may ask what personal information we have, request corrections, or ask us to delete information where applicable. Contact us at hello@handmadeorganic.com. We may need to verify your request before acting on it.\n\n## Contact\n\nQuestions about this policy can be sent to hello@handmadeorganic.com.'
  },
  terms: {
    slug: 'terms',
    title: 'Terms of Service',
    intro: 'These terms describe the basic rules for using the Healthier Chef website and requesting private chef services through it.',
    body: '## Using this site\n\nYou may use this site for lawful, personal, and informational purposes. Please do not interfere with the site, attempt unauthorized access, submit malicious material, or use the site to misrepresent yourself or another person.\n\n## Inquiries and services\n\nSubmitting an inquiry does not create a booking or guarantee availability. Services, menus, pricing, dates, locations, dietary accommodations, and cancellation terms are confirmed separately in writing. Please provide accurate information, especially about allergies, medical needs, and guest requirements.\n\n## Site content\n\nThe text, design, photography, illustrations, and other materials on this site belong to Healthier Chef or their respective owners. You may view and share links to the site, but you may not copy, sell, modify, or republish site content without permission.\n\n## Third-party links\n\nThe site may link to third-party services, including the Healthier Chef journal hosted by Blogger. Healthier Chef is not responsible for the availability, policies, or content of third-party sites.\n\n## Disclaimers\n\nSite content is provided for general information and is not medical, nutritional, or legal advice. Healthier Chef does not guarantee that every menu or service is appropriate for a particular medical condition or allergy; discuss those requirements before confirming a service.\n\n## Limitation of liability\n\nTo the extent permitted by law, Healthier Chef is not liable for indirect, incidental, special, or consequential losses arising from use of the site or reliance on general site content. Nothing in these terms limits rights that cannot legally be limited.\n\n## Changes and contact\n\nWe may update these terms as the site or services change. The current version will be posted here. Questions can be sent to hello@handmadeorganic.com.'
  }
};
const POLICY_SLUGS = new Set(Object.keys(POLICY_DEFAULTS));

const SEED_VERSION = '1';
let schemaPromise;

const json = (data, init = {}) => new Response(JSON.stringify(data), {
  ...init,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...(init.headers || {}),
  },
});

const hex = bytes => [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');

async function sha256(value) {
  return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}

// Admin access comes only from websim identity headers, which the platform
// sets after authenticating the visitor (clients cannot forge them). The
// project owner and every collaborator are admins. The listed usernames are
// pinned to the first websim user id seen for them, so a later rename or
// re-registration of the same username cannot inherit admin access.
async function getAdmin(request, env) {
  const userId = request.headers.get('x-websim-user-id');
  const username = request.headers.get('x-websim-username')?.trim() || '';
  if (!userId || !username) return null;
  const ownerId = request.headers.get('x-websim-project-owner-id');
  const normalizedUsername = username.toLowerCase();
  let allowed = userId === ownerId || request.headers.has('x-websim-user-role');
  if (!allowed && ADMIN_USERNAMES.has(normalizedUsername)) {
    await env.DB.prepare('INSERT OR IGNORE INTO admin_identities (username, user_id, pinned_at) VALUES (?, ?, ?)')
      .bind(normalizedUsername, userId, new Date().toISOString()).run();
    const pinned = await env.DB.prepare('SELECT user_id FROM admin_identities WHERE username = ?').bind(normalizedUsername).first('user_id');
    allowed = pinned === userId;
  }
  if (!allowed) return null;
  await env.DB.prepare('INSERT INTO admin_members (user_id, username, last_seen_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET username = excluded.username, last_seen_at = excluded.last_seen_at')
    .bind(userId, username, new Date().toISOString()).run();
  return { userId, username, email: ADMIN_IDENTITY_EMAILS[normalizedUsername] || username, role: 'admin', identity: true };
}

function isSameOriginRequest(request) {
  const origin = request.headers.get('origin');
  const fetchSite = request.headers.get('sec-fetch-site');
  return (!origin || origin === new URL(request.url).origin) && fetchSite !== 'cross-site';
}

async function ensureSchema(env) {
  if (schemaPromise) return schemaPromise;
  schemaPromise = (async () => {
    await env.DB.exec(`
      CREATE TABLE IF NOT EXISTS admin_users (
        email TEXT PRIMARY KEY,
        salt TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'admin',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS admin_sessions (
        token_hash TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        expires_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS site_images (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        images TEXT NOT NULL DEFAULT '{}',
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS site_image_assets (
        asset_key TEXT PRIMARY KEY,
        url TEXT NOT NULL,
        blob_key TEXT,
        content_type TEXT,
        size_bytes INTEGER,
        uploaded_by TEXT,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS site_image_sync_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        sheet_url TEXT,
        enabled INTEGER NOT NULL DEFAULT 0,
        last_sync_at TEXT,
        last_sync_status TEXT,
        last_sync_error TEXT,
        source_hash TEXT,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS site_image_sheet_overrides (
        asset_key TEXT PRIMARY KEY,
        image_url TEXT NOT NULL,
        title TEXT,
        alt_text TEXT,
        synced_at TEXT NOT NULL,
        source_sheet_url TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS blogger_posts (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        content_html TEXT NOT NULL,
        excerpt TEXT NOT NULL,
        canonical_url TEXT NOT NULL UNIQUE,
        published_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        author TEXT NOT NULL,
        tags_json TEXT NOT NULL DEFAULT '[]',
        image_url TEXT,
        synced_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS blogger_sync_state (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        fetched_at TEXT NOT NULL,
        last_error TEXT
      );
      CREATE TABLE IF NOT EXISTS site_policies (
        slug TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        intro TEXT NOT NULL,
        body TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        updated_by TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS site_experiences (
        slug TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        season TEXT NOT NULL,
        short_description TEXT NOT NULL,
        experience TEXT NOT NULL,
        ideal_for TEXT NOT NULL,
        seasonal_connection TEXT NOT NULL,
        brings TEXT NOT NULL,
        cta TEXT NOT NULL,
        link TEXT NOT NULL,
        image_key TEXT NOT NULL,
        display_order INTEGER NOT NULL DEFAULT 0,
        published INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL,
        updated_by TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS client_testimonials (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        username TEXT,
        author_name TEXT NOT NULL,
        quote TEXT NOT NULL,
        organization TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        featured INTEGER NOT NULL DEFAULT 0,
        display_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS admin_identities (
        username TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        pinned_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS admin_members (
        user_id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        last_seen_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS booking_inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        kind TEXT NOT NULL DEFAULT 'booking',
        service TEXT NOT NULL DEFAULT '',
        location TEXT NOT NULL DEFAULT '',
        name TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'new',
        client_key TEXT,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS app_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS service_inquiries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reference TEXT NOT NULL UNIQUE,
        user_id TEXT,
        service TEXT NOT NULL,
        service_variant TEXT NOT NULL DEFAULT '',
        area_slug TEXT NOT NULL DEFAULT '',
        location TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        preferred_date TEXT NOT NULL DEFAULT '',
        party_size TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        source TEXT NOT NULL DEFAULT '',
        client_key TEXT UNIQUE,
        fingerprint TEXT NOT NULL,
        is_test INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'new',
        notify_status TEXT NOT NULL DEFAULT 'pending',
        email_status TEXT NOT NULL DEFAULT 'pending',
        email_message_id TEXT NOT NULL DEFAULT '',
        delivery_attempts INTEGER NOT NULL DEFAULT 0,
        next_attempt_at TEXT,
        last_error TEXT NOT NULL DEFAULT '',
        delivered_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS inquiry_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        inquiry_id INTEGER NOT NULL,
        at TEXT NOT NULL,
        channel TEXT NOT NULL,
        outcome TEXT NOT NULL,
        detail TEXT NOT NULL DEFAULT ''
      );
      CREATE TABLE IF NOT EXISTS delivery_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        updated_by TEXT NOT NULL
      );
    `);

    await env.DB.batch([
      env.DB.prepare('CREATE INDEX IF NOT EXISTS client_testimonials_user ON client_testimonials (user_id)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS client_testimonials_status ON client_testimonials (status, featured, display_order)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS booking_inquiries_created ON booking_inquiries (created_at)'),
      env.DB.prepare('CREATE UNIQUE INDEX IF NOT EXISTS booking_inquiries_client_key ON booking_inquiries (client_key)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS service_inquiries_created ON service_inquiries (created_at)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS service_inquiries_email ON service_inquiries (email, created_at)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS service_inquiries_user ON service_inquiries (user_id, created_at)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS service_inquiries_fingerprint ON service_inquiries (fingerprint, created_at)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS service_inquiries_retry ON service_inquiries (next_attempt_at)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS inquiry_events_inquiry ON inquiry_events (inquiry_id, id)'),
    ]);

    // Seeding runs once per database, not once per cold isolate, so content
    // an admin deletes stays deleted.
    const seeded = await env.DB.prepare("SELECT value FROM app_meta WHERE key = 'seed_version'").first('value');
    if (seeded === SEED_VERSION) return;

    for (const policy of Object.values(POLICY_DEFAULTS)) {
      await env.DB.prepare(
        'INSERT OR IGNORE INTO site_policies (slug, title, intro, body, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(policy.slug, policy.title, policy.intro, policy.body, new Date().toISOString(), 'system').run();
    }

    for (const experience of EXPERIENCE_DEFAULTS) {
      await env.DB.prepare(
        'INSERT OR IGNORE INTO site_experiences (slug, name, season, short_description, experience, ideal_for, seasonal_connection, brings, cta, link, image_key, display_order, published, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        experience.slug,
        experience.name,
        experience.season,
        experience.shortDescription,
        experience.experience,
        experience.idealFor,
        experience.seasonalConnection,
        experience.brings,
        experience.cta,
        experience.link,
        experience.imageKey,
        experience.displayOrder,
        1,
        new Date().toISOString(),
        'system',
      ).run();
    }

    const testimonialCount = await env.DB.prepare('SELECT COUNT(*) AS count FROM client_testimonials').first();
    if (!Number(testimonialCount?.count)) {
      const seededAt = new Date().toISOString();
      await env.DB.batch(TESTIMONIAL_DEFAULTS.map(testimonial => env.DB.prepare(
        'INSERT INTO client_testimonials (user_id, username, author_name, quote, organization, status, featured, display_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(
        null,
        null,
        testimonial.authorName,
        testimonial.quote,
        testimonial.organization || '',
        'published',
        testimonial.featured ? 1 : 0,
        testimonial.displayOrder,
        seededAt,
        seededAt,
      )));
    }

    // One-time migration from the original JSON document. The normalized
    // table makes per-slot updates atomic and avoids rewriting unrelated URLs.
    const count = await env.DB.prepare('SELECT COUNT(*) AS count FROM site_image_assets').first();
    if (!Number(count?.count)) {
      const legacy = await env.DB.prepare('SELECT images FROM site_images WHERE id = 1').first();
      const images = parseImageMap(legacy?.images);
      const statements = Object.entries(images).map(([key, url]) => env.DB.prepare(
        'INSERT OR IGNORE INTO site_image_assets (asset_key, url, updated_at) VALUES (?, ?, ?)'
      ).bind(key, url, new Date().toISOString()));
      if (statements.length) await env.DB.batch(statements);
    }
    await env.DB.prepare("INSERT INTO app_meta (key, value) VALUES ('seed_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(SEED_VERSION).run();
  })().catch(error => {
    // A transient migration failure must not poison the worker isolate for
    // every request that follows it.
    schemaPromise = undefined;
    throw error;
  });
  return schemaPromise;
}

function isSafeImageUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function parseImageMap(value) {
  let source = {};
  try { source = typeof value === 'string' ? JSON.parse(value) : value || {}; } catch { source = {}; }
  if (!source || typeof source !== 'object' || Array.isArray(source)) return {};
  return Object.fromEntries(Object.entries(source).filter(([key, url]) => IMAGE_KEYS.has(key) && isSafeImageUrl(url)));
}

async function getImageLibrary(env) {
  const [manualResult, sheetResult, settings] = await Promise.all([
    env.DB.prepare('SELECT asset_key, url, updated_at FROM site_image_assets ORDER BY asset_key').all(),
    env.DB.prepare('SELECT asset_key, image_url, title, alt_text, synced_at FROM site_image_sheet_overrides ORDER BY asset_key').all(),
    env.DB.prepare('SELECT sheet_url, enabled, last_sync_at, last_sync_status, last_sync_error, updated_at FROM site_image_sync_settings WHERE id = 1').first(),
  ]);
  const manual = Object.fromEntries((manualResult.results || []).map(row => [row.asset_key, row]));
  const sheet = Object.fromEntries((sheetResult.results || []).map(row => [row.asset_key, row]));
  const images = {};
  const assets = {};
  const timestamps = [settings?.updated_at || ''];
  for (const catalog of IMAGE_CATALOG) {
    const override = sheet[catalog.key];
    const original = manual[catalog.key];
    const activeUrl = override?.image_url || original?.url || '';
    if (activeUrl) images[catalog.key] = activeUrl;
    if (override) timestamps.push(override.synced_at);
    if (original) timestamps.push(original.updated_at);
    assets[catalog.key] = {
      url: activeUrl,
      title: override?.title || catalog.title,
      altText: override?.alt_text || catalog.altText,
      source: override ? 'sheet' : original ? 'manual' : 'fallback',
      fallback: catalog.fallback,
      usage: catalog.usage,
    };
  }
  const updatedAt = timestamps.reduce((latest, value) => value > latest ? value : latest, '');
  return {
    images,
    assets,
    updatedAt,
    sync: {
      sheetUrl: settings?.sheet_url || '',
      enabled: Boolean(settings?.enabled),
      lastSyncAt: settings?.last_sync_at || '',
      lastSyncStatus: settings?.last_sync_status || '',
      lastSyncError: settings?.last_sync_error || '',
    },
  };
}

function normalizeSheetUrl(value) {
  if (typeof value !== 'string' || value.trim().length > 2048) return '';
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || !SHEET_HOSTS.has(url.hostname.toLowerCase()) || !url.pathname.includes('/spreadsheets/')) return '';
    const spreadsheetId = url.pathname.match(/\/spreadsheets\/d\/([^/]+)/)?.[1];
    if (spreadsheetId && /\/edit$/.test(url.pathname)) {
      const gid = url.searchParams.get('gid');
      url.pathname = `/spreadsheets/d/${spreadsheetId}/export`;
      url.search = '';
      url.searchParams.set('format', 'csv');
      if (gid) url.searchParams.set('gid', gid);
    }
    return url.href;
  } catch {
    return '';
  }
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (quoted) {
      if (character === '"' && text[index + 1] === '"') { field += '"'; index += 1; }
      else if (character === '"') quoted = false;
      else field += character;
    } else if (character === '"' && field === '') quoted = true;
    else if (character === ',') { row.push(field); field = ''; }
    else if (character === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else if (character !== '\r') field += character;
  }
  if (quoted) throw new Error('The CSV contains an unfinished quoted field.');
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter(cells => cells.some(cell => String(cell).trim()));
}

function parseImageSheet(text) {
  if (typeof text !== 'string' || !text.trim()) return { rows: [], errors: ['The sheet is empty.'] };
  let parsed;
  try { parsed = parseCsv(text); } catch (error) { return { rows: [], errors: [error.message] }; }
  if (!parsed.length) return { rows: [], errors: ['The sheet is empty.'] };
  const headers = parsed[0].map(header => String(header).trim().toLowerCase().replace(/\s+/g, '_'));
  const required = ['asset_key', 'title', 'alt_text', 'image_url'];
  const missing = required.filter(header => !headers.includes(header));
  if (missing.length) return { rows: [], errors: [`Missing required column${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}.`] };
  if (parsed.length - 1 > SHEET_MAX_ROWS) return { rows: [], errors: [`The sheet contains too many asset rows. Expected ${SHEET_MAX_ROWS} or fewer.`] };
  const errors = [];
  const rows = [];
  const seen = new Set();
  const indexOf = name => headers.indexOf(name);
  parsed.slice(1).forEach((cells, rowIndex) => {
    const line = rowIndex + 2;
    const value = name => String(cells[indexOf(name)] ?? '').trim();
    const key = value('asset_key');
    const title = value('title');
    const altText = value('alt_text');
    const imageUrl = value('image_url');
    if (!key && !title && !altText && !imageUrl) return;
    if (!IMAGE_KEYS.has(key)) errors.push(`Row ${line}: unknown asset key “${key || '(blank)'}”.`);
    if (seen.has(key)) errors.push(`Row ${line}: duplicate asset key “${key}”.`);
    seen.add(key);
    if (title.length > 120) errors.push(`Row ${line}: title must be 120 characters or fewer.`);
    if (altText.length > 240) errors.push(`Row ${line}: alt text must be 240 characters or fewer.`);
    if (imageUrl && !isSafeImageUrl(imageUrl)) errors.push(`Row ${line}: image_url must be a public HTTPS URL.`);
    rows.push({ key, title, altText, imageUrl });
  });
  const missingKeys = [...IMAGE_KEYS].filter(key => !seen.has(key));
  if (missingKeys.length) errors.push(`The sheet must include every asset key. Missing: ${missingKeys.join(', ')}.`);
  return { rows, errors };
}

function csvValue(value) {
  const stringValue = String(value ?? '');
  return /[",\n\r]/.test(stringValue) ? `"${stringValue.replace(/"/g, '""')}"` : stringValue;
}

function imageCatalogCsv(library) {
  const lines = [['asset_key', 'title', 'alt_text', 'image_url', 'fallback_url', 'usage']];
  for (const catalog of IMAGE_CATALOG) {
    const asset = library.assets[catalog.key] || {};
    lines.push([catalog.key, asset.title || catalog.title, asset.altText || catalog.altText, asset.url || '', catalog.fallback, catalog.usage]);
  }
  return lines.map(line => line.map(csvValue).join(',')).join('\r\n') + '\r\n';
}

async function fetchImageSheet(env) {
  const settings = await env.DB.prepare('SELECT sheet_url FROM site_image_sync_settings WHERE id = 1').first();
  if (!settings?.sheet_url) throw new Error('Save a published Google Sheets CSV URL first.');
  const normalizedUrl = normalizeSheetUrl(settings.sheet_url);
  if (!normalizedUrl) throw new Error('The saved Google Sheets URL is not valid.');
  const response = await fetch(normalizedUrl, { headers: { Accept: 'text/csv, text/plain' } });
  if (!response.ok) throw new Error(`Google Sheets returned ${response.status}.`);
  const declaredLength = Number(response.headers.get('content-length') || 0);
  if (declaredLength > SHEET_MAX_BYTES) throw new Error('The CSV sheet is larger than 512 KB.');
  const bytes = await response.arrayBuffer();
  if (!bytes.byteLength || bytes.byteLength > SHEET_MAX_BYTES) throw new Error('The CSV sheet is larger than 512 KB.');
  const text = new TextDecoder().decode(bytes);
  return { text, url: normalizedUrl };
}

function sheetSummary(library, rows) {
  const changes = rows.filter(row => {
    const current = library.assets[row.key] || {};
    return row.imageUrl !== (current.url || '') || row.title !== (current.title || '') || row.altText !== (current.altText || '');
  });
  return { rowCount: rows.length, changedCount: changes.length, changedKeys: changes.map(row => row.key) };
}

async function imageSheetSettings(env) {
  const row = await env.DB.prepare('SELECT sheet_url, enabled, last_sync_at, last_sync_status, last_sync_error FROM site_image_sync_settings WHERE id = 1').first();
  return {
    sheetUrl: row?.sheet_url || '',
    enabled: Boolean(row?.enabled),
    lastSyncAt: row?.last_sync_at || '',
    lastSyncStatus: row?.last_sync_status || '',
    lastSyncError: row?.last_sync_error || '',
  };
}

async function handleImageSheet(request, env, admin, action = '') {
  if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
  if (request.method === 'GET' && !action) return json({ sync: await imageSheetSettings(env) });
  if (request.method === 'POST' && !action) {
    const body = await request.json().catch(() => null);
    const sheetUrl = normalizeSheetUrl(body?.sheetUrl);
    if (!sheetUrl) return json({ error: 'Enter a valid published Google Sheets URL.' }, { status: 400 });
    const updatedAt = new Date().toISOString();
    await env.DB.prepare('INSERT INTO site_image_sync_settings (id, sheet_url, enabled, last_sync_status, last_sync_error, updated_at) VALUES (1, ?, 1, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET sheet_url = excluded.sheet_url, enabled = 1, last_sync_status = excluded.last_sync_status, last_sync_error = excluded.last_sync_error, updated_at = excluded.updated_at')
      .bind(sheetUrl, 'saved', '', updatedAt).run();
    return json({ sync: await imageSheetSettings(env) });
  }
  if (request.method === 'DELETE' && !action) {
    const updatedAt = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare('DELETE FROM site_image_sheet_overrides'),
      env.DB.prepare('INSERT INTO site_image_sync_settings (id, sheet_url, enabled, last_sync_at, last_sync_status, last_sync_error, source_hash, updated_at) VALUES (1, ?, 0, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET sheet_url = excluded.sheet_url, enabled = 0, last_sync_at = excluded.last_sync_at, last_sync_status = excluded.last_sync_status, last_sync_error = excluded.last_sync_error, source_hash = excluded.source_hash, updated_at = excluded.updated_at').bind('', null, 'disconnected', '', '', updatedAt),
    ]);
    const library = await getImageLibrary(env);
    return json({ ...library, version: library.updatedAt || 'originals', sync: await imageSheetSettings(env) });
  }
  if (request.method !== 'POST' || !['preview', 'sync'].includes(action)) return json({ error: 'Image sheet route not found.' }, { status: 404 });
  let source;
  try { source = await fetchImageSheet(env); } catch (error) { return json({ error: error.message }, { status: 502 }); }
  const parsed = parseImageSheet(source.text);
  if (parsed.errors.length) return json({ error: 'The sheet could not be applied safely.', errors: parsed.errors }, { status: 400 });
  const library = await getImageLibrary(env);
  const summary = sheetSummary(library, parsed.rows);
  if (action === 'preview') return json({ ...summary, sheetUrl: source.url, valid: true });
  const syncedAt = new Date().toISOString();
  const sourceHash = await sha256(source.text);
  const statements = [env.DB.prepare('DELETE FROM site_image_sheet_overrides')];
  for (const row of parsed.rows) {
    if (!row.imageUrl) continue;
    statements.push(env.DB.prepare('INSERT INTO site_image_sheet_overrides (asset_key, image_url, title, alt_text, synced_at, source_sheet_url) VALUES (?, ?, ?, ?, ?, ?)').bind(row.key, row.imageUrl, row.title, row.altText, syncedAt, source.url));
  }
  statements.push(env.DB.prepare('UPDATE site_image_sync_settings SET enabled = 1, last_sync_at = ?, last_sync_status = ?, last_sync_error = ?, source_hash = ?, updated_at = ? WHERE id = 1').bind(syncedAt, 'synced', '', sourceHash, syncedAt));
  await env.DB.batch(statements);
  const updated = await getImageLibrary(env);
  return json({ ...updated, version: updated.updatedAt || syncedAt, sync: await imageSheetSettings(env), ...summary });
}

function textValue(value) {
  return typeof value?.$t === 'string' ? value.$t.trim() : '';
}

function safeExternalUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return '';
  try {
    const url = new URL(value, BLOGGER_SITE_URL);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function escapeText(value) {
  return String(value || '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}

function stripMarkup(value) {
  return String(value || '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ').trim();
}

function sanitizeBloggerHtml(value) {
  const allowedTags = new Set(['a', 'b', 'blockquote', 'br', 'code', 'div', 'em', 'h2', 'h3', 'h4', 'img', 'li', 'ol', 'p', 'pre', 'span', 'strong', 'ul']);
  const allowedAttributes = {
    a: new Set(['href', 'title', 'rel']),
    img: new Set(['src', 'alt', 'title', 'width', 'height']),
  };
  // D1 bound values are capped at 128 KB. Keeping a little headroom lets the
  // normalized feed remain safely writable even for unusually long Blogger
  // entries.
  let source = String(value || '');
  if (source.length > 100000) {
    source = source.slice(0, 100000);
    const lastOpen = source.lastIndexOf('<');
    if (lastOpen > source.lastIndexOf('>')) source = source.slice(0, lastOpen);
  }
  // Every allowed tag is rebuilt from scratch and stashed behind a private
  // placeholder; whatever survives outside those placeholders, including an
  // unterminated `<img onerror=...`, is then escaped as plain text.
  const kept = [];
  const stash = markup => `\u0000${kept.push(markup) - 1}\u0000`;
  const rebuilt = source.replace(/\u0000/g, '').replace(/<!--[\s\S]*?(-->|$)/g, '').replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (full, rawTag, rawAttributes) => {
    const tag = rawTag.toLowerCase();
    if (!allowedTags.has(tag)) return '';
    if (tag === 'br') return stash('<br>');
    if (full.startsWith('</')) return stash(`</${tag}>`);
    const attributes = [...String(rawAttributes).matchAll(/([a-z][a-z0-9:-]*)\s*=\s*(["'])(.*?)\2/gi)]
      .filter(([, name]) => allowedAttributes[tag]?.has(name.toLowerCase()))
      .map(([, name, quote, rawValue]) => {
        const attribute = name.toLowerCase();
        if ((attribute === 'href' || attribute === 'src') && !safeExternalUrl(rawValue)) return '';
        return ` ${attribute}="${escapeText(rawValue)}"`;
      }).join('');
    return stash(`<${tag}${attributes}>`);
  });
  return rebuilt
    .replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\u0000(\d+)\u0000/g, (match, index) => kept[Number(index)] ?? '');
}

function firstImageUrl(html, thumbnail) {
  const fromContent = String(html || '').match(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)/i)?.[1];
  return safeExternalUrl(fromContent || thumbnail);
}

function normalizeBloggerEntry(entry, syncedAt) {
  const canonicalUrl = safeExternalUrl(Array.isArray(entry.link) ? entry.link.find(link => link.rel === 'alternate')?.href : '');
  const id = textValue(entry.id) || canonicalUrl;
  const title = textValue(entry.title) || 'Untitled story';
  const contentHtml = sanitizeBloggerHtml(textValue(entry.content) || textValue(entry.summary));
  const plainText = stripMarkup(contentHtml);
  const publishedAt = textValue(entry.published) || textValue(entry.updated) || syncedAt;
  const updatedAt = textValue(entry.updated) || publishedAt;
  const tags = Array.isArray(entry.category) ? entry.category.map(category => textValue(category.term)).filter(Boolean).slice(0, 30) : [];
  return {
    id,
    title: title.slice(0, 300),
    contentHtml,
    excerpt: plainText.slice(0, 240),
    canonicalUrl,
    publishedAt,
    updatedAt,
    author: textValue(entry.author?.[0]?.name) || 'Healthier Chef',
    tags,
    imageUrl: firstImageUrl(contentHtml, entry.media$thumbnail?.url),
    syncedAt,
  };
}

async function readCachedBloggerPosts(env) {
  const result = await env.DB.prepare('SELECT id, title, content_html, excerpt, canonical_url, published_at, updated_at, author, tags_json, image_url, synced_at FROM blogger_posts ORDER BY published_at DESC LIMIT ?').bind(BLOGGER_MAX_POSTS).all();
  return (result.results || []).map(row => ({
    id: row.id,
    title: row.title,
    contentHtml: row.content_html,
    excerpt: row.excerpt,
    canonicalUrl: row.canonical_url,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    author: row.author,
    tags: (() => { try { return JSON.parse(row.tags_json || '[]'); } catch { return []; } })(),
    imageUrl: row.image_url || '',
    syncedAt: row.synced_at,
  }));
}

async function fetchBloggerPosts(env, force = false) {
  const cachedState = await env.DB.prepare('SELECT fetched_at FROM blogger_sync_state WHERE id = 1').first();
  const cachedPosts = await readCachedBloggerPosts(env);
  // Rows cached before the current sanitizer are never served as fresh.
  const cacheAge = cachedState?.fetched_at && cachedState.fetched_at >= BLOGGER_SANITIZER_SINCE ? Date.now() - Date.parse(cachedState.fetched_at) : Infinity;
  if (!force && cachedPosts.length && cacheAge >= 0 && cacheAge < BLOGGER_CACHE_TTL_MS) {
    return { posts: cachedPosts, fetchedAt: cachedState.fetched_at, stale: false, cached: true };
  }

  const syncedAt = new Date().toISOString();
  try {
    const response = await fetch(BLOGGER_JSON_URL, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`Blogger feed returned ${response.status}`);
    const body = await response.json();
    const entries = Array.isArray(body?.feed?.entry) ? body.feed.entry : [];
    const posts = entries.map(entry => normalizeBloggerEntry(entry, syncedAt)).filter(post => post.id && post.canonicalUrl).sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, BLOGGER_MAX_POSTS);
    if (!posts.length) throw new Error('Blogger feed returned no posts');
    for (const post of posts) {
      await env.DB.prepare('INSERT INTO blogger_posts (id, title, content_html, excerpt, canonical_url, published_at, updated_at, author, tags_json, image_url, synced_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET title = excluded.title, content_html = excluded.content_html, excerpt = excluded.excerpt, canonical_url = excluded.canonical_url, published_at = excluded.published_at, updated_at = excluded.updated_at, author = excluded.author, tags_json = excluded.tags_json, image_url = excluded.image_url, synced_at = excluded.synced_at').bind(post.id, post.title, post.contentHtml, post.excerpt, post.canonicalUrl, post.publishedAt, post.updatedAt, post.author, JSON.stringify(post.tags), post.imageUrl || null, syncedAt).run();
    }
    const placeholders = posts.map(() => '?').join(',');
    await env.DB.prepare(`DELETE FROM blogger_posts WHERE id NOT IN (${placeholders})`).bind(...posts.map(post => post.id)).run();
    await env.DB.prepare('INSERT INTO blogger_sync_state (id, fetched_at, last_error) VALUES (1, ?, NULL) ON CONFLICT(id) DO UPDATE SET fetched_at = excluded.fetched_at, last_error = NULL').bind(syncedAt).run();
    return { posts, fetchedAt: syncedAt, stale: false, cached: false };
  } catch (error) {
    console.warn('Blogger sync failed', error);
    if (cachedPosts.length) return { posts: cachedPosts, fetchedAt: cachedState?.fetched_at || '', stale: true, cached: true };
    throw error;
  }
}

async function handleBloggerPosts(request, env, admin = null) {
  // Only admins may bypass the cache; anyone else gets the cached copy.
  const force = Boolean(admin);
  const result = await fetchBloggerPosts(env, force);
  return json({ blogId: BLOGGER_BLOG_ID, source: BLOGGER_SITE_URL, ...result }, { headers: { 'cache-control': force ? 'no-store' : 'public, max-age=60, stale-while-revalidate=300' } });
}

let rssCache = { text: '', fetchedAt: 0 };

async function handleBloggerRss() {
  const headers = { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=300, stale-while-revalidate=900', 'x-content-type-options': 'nosniff' };
  if (rssCache.text && Date.now() - rssCache.fetchedAt < BLOGGER_CACHE_TTL_MS) return new Response(rssCache.text, { headers });
  try {
    const response = await fetch(BLOGGER_RSS_URL, { headers: { Accept: 'application/rss+xml, application/xml' } });
    if (!response.ok) throw new Error(`Blogger RSS returned ${response.status}`);
    rssCache = { text: await response.text(), fetchedAt: Date.now() };
    return new Response(rssCache.text, { headers });
  } catch {
    if (rssCache.text) return new Response(rssCache.text, { headers });
    return json({ error: 'Blogger RSS is temporarily unavailable.' }, { status: 502 });
  }
}

async function handleIdentityLogin(request, env) {
  const admin = await getAdmin(request, env);
  if (!admin) return json({ error: 'This websim account is not authorized for admin access.' }, { status: 403 });
  return json({ email: admin.email, username: admin.username, role: admin.role, identity: true });
}

function detectImageType(bytes) {
  const view = new Uint8Array(bytes);
  if (view.length >= 8 && view.slice(0, 8).every((byte, index) => byte === [137, 80, 78, 71, 13, 10, 26, 10][index])) return 'image/png';
  if (view.length >= 3 && view[0] === 255 && view[1] === 216 && view[2] === 255) return 'image/jpeg';
  if (view.length >= 6 && new TextDecoder().decode(view.slice(0, 6)).match(/^GIF8[79]a$/)) return 'image/gif';
  if (view.length >= 12 && new TextDecoder().decode(view.slice(0, 12)).slice(0, 4) === 'RIFF' && new TextDecoder().decode(view.slice(8, 12)) === 'WEBP') return 'image/webp';
  if (view.length >= 12 && new TextDecoder().decode(view.slice(4, 12)).includes('ftyp')) {
    const brands = new TextDecoder().decode(view.slice(8, 32));
    if (/avif|avis/.test(brands)) return 'image/avif';
  }
  return '';
}

function imageKeyFromPath(pathname) {
  const match = pathname.match(/^\/api\/site-images\/([^/]+)$/);
  if (!match) return '';
  try {
    const key = decodeURIComponent(match[1]);
    return IMAGE_KEYS.has(key) ? key : '';
  } catch {
    return '';
  }
}

async function handleImageUpload(request, env, admin, key) {
  const payload = await readImagePayload(request);
  if (payload.error) return json({ error: payload.error }, { status: payload.status });
  const { bytes, detectedType } = payload;
  const extension = detectedType.split('/')[1].replace('jpeg', 'jpg');
  const blobKey = `admin/${crypto.randomUUID()}.${extension}`;
  const { url } = await env.BLOB.put(blobKey, bytes, { contentType: detectedType });
  const updatedAt = new Date().toISOString();
  await env.DB.prepare(
    'INSERT INTO site_image_assets (asset_key, url, blob_key, content_type, size_bytes, uploaded_by, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(asset_key) DO UPDATE SET url = excluded.url, blob_key = excluded.blob_key, content_type = excluded.content_type, size_bytes = excluded.size_bytes, uploaded_by = excluded.uploaded_by, updated_at = excluded.updated_at'
  ).bind(key, url, blobKey, detectedType, bytes.byteLength, admin.email, updatedAt).run();
  return json({ key, url, contentType: detectedType, sizeBytes: bytes.byteLength, updatedAt });
}

async function readImagePayload(request) {
  const contentType = (request.headers.get('content-type') || '').split(';')[0].toLowerCase();
  const declaredLength = Number(request.headers.get('content-length') || 0);
  if (!IMAGE_TYPES.has(contentType)) return { error: 'Use a PNG, JPEG, WebP, GIF, or AVIF image.', status: 415 };
  if (declaredLength > MAX_IMAGE_BYTES) return { error: 'Images must be 5 MB or smaller.', status: 413 };
  const bytes = await readLimitedBody(request, MAX_IMAGE_BYTES);
  if (!bytes.byteLength || bytes.byteLength > MAX_IMAGE_BYTES) return { error: 'Images must be 5 MB or smaller.', status: 413 };
  const detectedType = detectImageType(bytes);
  if (!detectedType || detectedType !== contentType) return { error: 'The file contents do not match a supported raster image.', status: 415 };
  return { bytes, detectedType };
}

async function readLimitedBody(request, limit) {
  if (!request.body?.getReader) return request.arrayBuffer();
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        return new ArrayBuffer(limit + 1);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes.buffer;
}

async function handleLegacyUpload(request, env, admin) {
  const payload = await readImagePayload(request);
  if (payload.error) return json({ error: payload.error }, { status: payload.status });
  const { bytes, detectedType } = payload;
  const extension = detectedType.split('/')[1].replace('jpeg', 'jpg');
  const blobKey = `admin/${crypto.randomUUID()}.${extension}`;
  const { url } = await env.BLOB.put(blobKey, bytes, { contentType: detectedType });
  return json({ url, uploadedBy: admin.email, contentType: detectedType, sizeBytes: bytes.byteLength });
}

async function handleImageRestore(env, key) {
  const current = await env.DB.prepare('SELECT blob_key FROM site_image_assets WHERE asset_key = ?').bind(key).first();
  await env.DB.prepare('DELETE FROM site_image_assets WHERE asset_key = ?').bind(key).run();
  if (current?.blob_key && typeof env.BLOB?.delete === 'function') await env.BLOB.delete(current.blob_key).catch(error => console.warn('Image cleanup deferred', error));
  return json({ key, restored: true });
}

async function handleSiteImages(request, env, admin) {
  if (request.method === 'GET') {
    const { sync, ...library } = await getImageLibrary(env);
    // The sheet URL and sync errors are admin settings, not public data.
    if (admin) return json({ ...library, sync, version: library.updatedAt || 'originals' });
    return json({ ...library, version: library.updatedAt || 'originals' }, { headers: { 'cache-control': 'public, max-age=60, stale-while-revalidate=300' } });
  }
  if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (!body || !body.images || typeof body.images !== 'object' || Array.isArray(body.images)) return json({ error: 'Invalid image library.' }, { status: 400 });
  const images = parseImageMap(body.images);
  const updatedAt = new Date().toISOString();
  const statements = [env.DB.prepare('DELETE FROM site_image_assets')];
  for (const [key, url] of Object.entries(images)) {
    statements.push(env.DB.prepare('INSERT INTO site_image_assets (asset_key, url, updated_at) VALUES (?, ?, ?)').bind(key, url, updatedAt));
  }
  statements.push(env.DB.prepare('INSERT INTO site_images (id, images, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET images = excluded.images, updated_at = excluded.updated_at').bind(JSON.stringify(images), updatedAt));
  await env.DB.batch(statements);
  return json({ images, updatedAt, version: updatedAt });
}

function serializeExperience(row) {
  return {
    slug: row.slug,
    name: row.name,
    season: row.season,
    shortDescription: row.short_description,
    experience: row.experience,
    idealFor: row.ideal_for,
    seasonalConnection: row.seasonal_connection,
    brings: row.brings,
    cta: row.cta,
    link: row.link,
    imageKey: row.image_key,
    displayOrder: Number(row.display_order) || 0,
    published: Boolean(row.published),
    updatedAt: row.updated_at,
  };
}

async function getSiteExperiences(env) {
  const result = await env.DB.prepare('SELECT slug, name, season, short_description, experience, ideal_for, seasonal_connection, brings, cta, link, image_key, display_order, published, updated_at FROM site_experiences ORDER BY display_order, slug').all();
  return (result.results || []).map(serializeExperience);
}

function experienceText(value, limit) {
  return String(value ?? '').replace(/\r\n?/g, '\n').replace(/\u0000/g, '').trim().slice(0, limit);
}

async function handleSiteExperiences(request, env, admin, slug = '') {
  if (request.method === 'GET' && !slug) {
    const experiences = await getSiteExperiences(env);
    if (admin) return json({ experiences });
    return json({ experiences: experiences.filter(item => item.published !== false) }, { headers: { 'cache-control': 'public, max-age=60, stale-while-revalidate=300' } });
  }
  if (request.method !== 'PUT' || !slug) return json({ error: 'Experience not found.' }, { status: 404 });
  if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
  const current = await env.DB.prepare('SELECT slug FROM site_experiences WHERE slug = ?').bind(slug).first();
  if (!current) return json({ error: 'Experience not found.' }, { status: 404 });
  const body = await request.json().catch(() => null);
  const name = experienceText(body?.name, 120);
  const season = experienceText(body?.season, 120);
  const shortDescription = experienceText(body?.shortDescription, 280);
  const experience = experienceText(body?.experience, 800);
  const idealFor = experienceText(body?.idealFor, 400);
  const seasonalConnection = experienceText(body?.seasonalConnection, 400);
  const brings = experienceText(body?.brings, 400);
  const cta = experienceText(body?.cta, 100);
  const link = experienceText(body?.link || '#booking', 240);
  const imageKey = experienceText(body?.imageKey, 80);
  const displayOrder = Number.isFinite(Number(body?.displayOrder)) ? Math.max(0, Math.min(999, Math.round(Number(body.displayOrder)))) : 0;
  const published = body?.published !== false;
  if (![name, season, shortDescription, experience, idealFor, seasonalConnection, brings, cta, imageKey].every(Boolean)) return json({ error: 'Name, season, descriptions, CTA, and image are required.' }, { status: 400 });
  if (!IMAGE_KEYS.has(imageKey)) return json({ error: 'Choose a valid image from the site library.' }, { status: 400 });
  if (!/^#[a-z0-9_-]+$|^[a-z0-9_./-]+$/i.test(link)) return json({ error: 'The experience link must be a safe local link.' }, { status: 400 });
  const updatedAt = new Date().toISOString();
  await env.DB.prepare(
    'UPDATE site_experiences SET name = ?, season = ?, short_description = ?, experience = ?, ideal_for = ?, seasonal_connection = ?, brings = ?, cta = ?, link = ?, image_key = ?, display_order = ?, published = ?, updated_at = ?, updated_by = ? WHERE slug = ?'
  ).bind(name, season, shortDescription, experience, idealFor, seasonalConnection, brings, cta, link, imageKey, displayOrder, published ? 1 : 0, updatedAt, admin.email, slug).run();
  const saved = await env.DB.prepare('SELECT slug, name, season, short_description, experience, ideal_for, seasonal_connection, brings, cta, link, image_key, display_order, published, updated_at FROM site_experiences WHERE slug = ?').bind(slug).first();
  return json({ experience: serializeExperience(saved) });
}

function normalizePolicyText(value, limit) {
  return String(value ?? '').replace(/\r\n?/g, '\n').replace(/\u0000/g, '').trim();
}

function serializePolicy(row) {
  return { slug: row.slug, title: row.title, intro: row.intro, body: row.body, updatedAt: row.updated_at };
}

async function getSitePolicies(env) {
  const result = await env.DB.prepare('SELECT slug, title, intro, body, updated_at FROM site_policies ORDER BY slug').all();
  return Object.fromEntries((result.results || []).map(row => [row.slug, serializePolicy(row)]));
}

async function handleSitePolicies(request, env, admin, slug = '') {
  if (request.method === 'GET' && !slug) {
    return json({ policies: await getSitePolicies(env) }, { headers: { 'cache-control': 'public, max-age=60, stale-while-revalidate=300' } });
  }
  if (request.method !== 'PUT' || !POLICY_SLUGS.has(slug)) return json({ error: 'Policy not found.' }, { status: 404 });
  if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
  const body = await request.json().catch(() => null);
  const title = normalizePolicyText(body?.title, 120);
  const intro = normalizePolicyText(body?.intro, 800);
  const policyBody = normalizePolicyText(body?.body, 50000);
  if (!title || !intro || !policyBody) return json({ error: 'Title, introduction, and policy text are required.' }, { status: 400 });
  if (title.length > 120 || intro.length > 800 || policyBody.length > 50000) return json({ error: 'Policy fields exceed the allowed length.' }, { status: 413 });
  const updatedAt = new Date().toISOString();
  await env.DB.prepare('UPDATE site_policies SET title = ?, intro = ?, body = ?, updated_at = ?, updated_by = ? WHERE slug = ?')
    .bind(title, intro, policyBody, updatedAt, admin.email, slug).run();
  const saved = await env.DB.prepare('SELECT slug, title, intro, body, updated_at FROM site_policies WHERE slug = ?').bind(slug).first();
  return json({ policy: serializePolicy(saved) });
}

function normalizeTestimonialText(value, limit) {
  return String(value ?? '').replace(/\r\n?/g, '\n').replace(/\u0000/g, '').trim().slice(0, limit);
}

function serializeTestimonial(row, includeModeration = false) {
  const testimonial = {
    id: Number(row.id),
    authorName: row.author_name,
    quote: row.quote,
    organization: row.organization || '',
    featured: Boolean(row.featured),
    displayOrder: Number(row.display_order) || 0,
    createdAt: row.created_at,
  };
  if (includeModeration) {
    testimonial.status = row.status;
    testimonial.submittedBy = row.username || '';
    testimonial.updatedAt = row.updated_at;
  }
  return testimonial;
}

async function getTestimonials(env, includeModeration = false) {
  const query = includeModeration
    ? 'SELECT id, user_id, username, author_name, quote, organization, status, featured, display_order, created_at, updated_at FROM client_testimonials ORDER BY CASE status WHEN \'pending\' THEN 0 WHEN \'published\' THEN 1 ELSE 2 END, featured DESC, display_order, created_at'
    : 'SELECT id, author_name, quote, organization, featured, display_order, created_at FROM client_testimonials WHERE status = ? ORDER BY featured DESC, display_order, created_at';
  const result = includeModeration
    ? await env.DB.prepare(query).all()
    : await env.DB.prepare(query).bind('published').all();
  const rows = result.results || [];
  if (includeModeration) return rows.map(row => serializeTestimonial(row, true));
  // The default set was seeded twice on this database (ids 1-7 and 8-14).
  // Show each published note once; the rows stay for the admin to clean up.
  const seen = new Set();
  return rows.filter(row => {
    const key = `${row.author_name}\u0000${row.quote}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(row => serializeTestimonial(row));
}

async function handleTestimonials(request, env) {
  if (request.method === 'GET') {
    return json({ testimonials: await getTestimonials(env) }, { headers: { 'cache-control': 'public, max-age=60, stale-while-revalidate=300' } });
  }
  if (request.method !== 'POST') return json({ error: 'Testimonials route not found.' }, { status: 404 });
  // Clients rarely have websim accounts, so signed-out visitors may submit
  // too. Every submission is held for review; the caps below keep the review
  // queue (and the database write budget) from being flooded.
  const userId = request.headers.get('x-websim-user-id') || null;
  const body = await request.json().catch(() => null);
  if (body?.website) return json({ message: 'Thank you. Your testimonial is waiting for review.' }, { status: 201 });
  const pendingLimit = userId
    ? await env.DB.prepare("SELECT COUNT(*) AS count FROM client_testimonials WHERE status = 'pending' AND user_id = ?").bind(userId).first('count')
    : await env.DB.prepare("SELECT COUNT(*) AS count FROM client_testimonials WHERE status = 'pending' AND user_id IS NULL AND created_at > ?").bind(new Date(Date.now() - 60 * 60 * 1000).toISOString()).first('count');
  if (Number(pendingLimit) >= (userId ? 3 : 10)) return json({ error: 'Thank you — a few notes are already waiting for review. Please try again later.' }, { status: 429 });
  const authorName = normalizeTestimonialText(body?.authorName, 120);
  const quote = normalizeTestimonialText(body?.quote, 3000);
  const organization = normalizeTestimonialText(body?.organization, 120);
  if (authorName.length < 2 || quote.length < 20) return json({ error: 'Please include your name and at least a few sentences about your experience.' }, { status: 400 });
  const now = new Date().toISOString();
  const username = normalizeTestimonialText(request.headers.get('x-websim-username') || '', 80);
  const result = await env.DB.prepare(
    'INSERT INTO client_testimonials (user_id, username, author_name, quote, organization, status, featured, display_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).bind(userId, username, authorName, quote, organization, 'pending', 0, 9999, now, now).run();
  const saved = await env.DB.prepare(
    'SELECT id, username, author_name, quote, organization, status, featured, display_order, created_at, updated_at FROM client_testimonials WHERE id = ?'
  ).bind(result.meta.last_row_id).first();
  return json({ testimonial: serializeTestimonial(saved, true), message: 'Thank you. Your testimonial is waiting for review.' }, { status: 201 });
}

async function handleAdminTestimonials(request, env, admin, id = '') {
  if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
  if (request.method === 'GET' && !id) return json({ testimonials: await getTestimonials(env, true) });
  if (request.method === 'POST' && !id) {
    const body = await request.json().catch(() => null);
    const authorName = normalizeTestimonialText(body?.authorName, 120);
    const quote = normalizeTestimonialText(body?.quote, 3000);
    const organization = normalizeTestimonialText(body?.organization, 120);
    const displayOrder = Number.isFinite(Number(body?.displayOrder)) ? Math.max(0, Math.min(9999, Math.round(Number(body.displayOrder)))) : 9999;
    const status = ['published', 'pending', 'rejected'].includes(body?.status) ? body.status : 'published';
    const featured = body?.featured === true;
    if (authorName.length < 2 || quote.length < 20) return json({ error: 'Name and testimonial text are required.' }, { status: 400 });
    const now = new Date().toISOString();
    if (featured) await env.DB.prepare('UPDATE client_testimonials SET featured = 0, updated_at = ?').bind(now).run();
    const result = await env.DB.prepare(
      'INSERT INTO client_testimonials (user_id, username, author_name, quote, organization, status, featured, display_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(request.headers.get('x-websim-user-id') || null, request.headers.get('x-websim-username') || admin.email, authorName, quote, organization, status, featured ? 1 : 0, displayOrder, now, now).run();
    const saved = await env.DB.prepare(
      'SELECT id, username, author_name, quote, organization, status, featured, display_order, created_at, updated_at FROM client_testimonials WHERE id = ?'
    ).bind(result.meta.last_row_id).first();
    return json({ testimonial: serializeTestimonial(saved, true) }, { status: 201 });
  }
  const testimonialId = Number(id);
  if (!Number.isInteger(testimonialId) || testimonialId < 1) return json({ error: 'Testimonial not found.' }, { status: 404 });
  const current = await env.DB.prepare('SELECT id, author_name, quote, organization, status, featured, display_order FROM client_testimonials WHERE id = ?').bind(testimonialId).first();
  if (!current) return json({ error: 'Testimonial not found.' }, { status: 404 });
  if (request.method === 'DELETE') {
    await env.DB.prepare('DELETE FROM client_testimonials WHERE id = ?').bind(testimonialId).run();
    return json({ deleted: true, id: testimonialId });
  }
  if (request.method !== 'PATCH' && request.method !== 'PUT') return json({ error: 'Testimonial route not found.' }, { status: 404 });
  const body = await request.json().catch(() => null);
  const authorName = normalizeTestimonialText(body?.authorName ?? current.author_name, 120);
  const quote = normalizeTestimonialText(body?.quote ?? current.quote, 3000);
  const organization = normalizeTestimonialText(body?.organization ?? current.organization, 120);
  const displayOrder = Number.isFinite(Number(body?.displayOrder)) ? Math.max(0, Math.min(9999, Math.round(Number(body.displayOrder)))) : Number(current.display_order) || 0;
  const status = ['published', 'pending', 'rejected'].includes(body?.status) ? body.status : current.status;
  const featured = body?.featured === undefined ? Boolean(current.featured) : body.featured === true;
  if (authorName.length < 2 || quote.length < 20) return json({ error: 'Name and testimonial text are required.' }, { status: 400 });
  const updatedAt = new Date().toISOString();
  if (featured) {
    await env.DB.prepare('UPDATE client_testimonials SET featured = 0, updated_at = ? WHERE id != ?').bind(updatedAt, testimonialId).run();
  }
  await env.DB.prepare(
    'UPDATE client_testimonials SET author_name = ?, quote = ?, organization = ?, status = ?, featured = ?, display_order = ?, updated_at = ? WHERE id = ?'
  ).bind(authorName, quote, organization, status, featured ? 1 : 0, displayOrder, updatedAt, testimonialId).run();
  const saved = await env.DB.prepare(
    'SELECT id, username, author_name, quote, organization, status, featured, display_order, created_at, updated_at FROM client_testimonials WHERE id = ?'
  ).bind(testimonialId).first();
  return json({ testimonial: serializeTestimonial(saved, true) });
}

// ---------------------------------------------------------------------------
// Inquiries
//
// POST /api/inquiries is the only way an inquiry reaches Telah. A request is
// answered with a reference ONLY after the row is written to
// service_inquiries; delivery (websim inbox notification + optional email
// provider) runs afterwards and its outcome is recorded on the row, so a
// provider failure leaves a durable record that the admin inbox shows and
// retries. Nothing here logs names, emails, or notes.
// ---------------------------------------------------------------------------

// Mirrors content/services.js and content/service-areas.js (server.js cannot
// import project files). scripts/verify.mjs fails if these lists drift.
const SERVICE_IDS = ['weekly-meals', 'private-dinners', 'retreats-classes', 'catering', 'not-sure'];
const SERVICE_NAMES = {
  'weekly-meals': 'Weekly meal plans',
  'private-dinners': 'Private dinners',
  catering: 'Catering',
  'retreats-classes': 'Retreats & classes',
  'not-sure': 'Not sure yet',
};
const SERVICE_ALIASES = {
  'weekly-meal-plans': 'weekly-meals',
  'health-supportive weekly meal plans': 'weekly-meals',
  'flower-to-table': 'private-dinners',
  'flower-to-table dinner party': 'private-dinners',
  'flower-to-table dinner parties': 'private-dinners',
  'in-home private chef dinner': 'private-dinners',
  'in-home-private-chef': 'private-dinners',
  'private-dinner': 'private-dinners',
  'year-round-catering': 'catering',
  'year-round catering': 'catering',
  'retreat or class': 'retreats-classes',
  'retreats-and-classes': 'retreats-classes',
  'retreats & classes': 'retreats-classes',
};
const AREA_SLUGS = new Set(['troy-ny', 'albany-ny', 'east-greenbush-ny', 'colonie-ny', 'loudonville-ny', 'bethlehem-ny', 'niskayuna-ny', 'schenectady-ny', 'clifton-park-ny', 'country-knolls-ny', 'saratoga-springs-ny', 'lake-george-ny', 'windham-ny', 'catskills-ny', 'woodstock-ny', 'rhinebeck-ny', 'great-barrington-ma', 'manchester-vt']);
const INQUIRY_LIMITS = { name: 120, email: 254, location: 160, preferredDate: 80, partySize: 60, notes: 2000, source: 80 };
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
// RFC 2606/6761 names can never receive mail: inquiries from them are test
// records (kept separate in the admin inbox and labelled in notifications).
const TEST_EMAIL_PATTERN = /@(?:[^@]+\.)?(?:example\.(?:com|org|net)|[^@]+\.(?:test|invalid|example))$/i;
const SIMULATE_FAILURE_MARKER = '[simulate-provider-failure]';
const MAX_DELIVERY_ATTEMPTS = 6;
const RATE = { globalPerHour: 60, perEmailPerDay: 5, perUserPerHour: 5 };

const cleanText = (value, limit) => String(value ?? '').replace(/\r\n?/g, '\n').replace(/\u0000/g, '').trim().slice(0, limit);
const nowIso = () => new Date().toISOString();
const hoursAgo = hours => new Date(Date.now() - hours * 3600 * 1000).toISOString();
const scrub = value => String(value || '').replace(/[^\s@]+@[^\s@]+/g, '[email]').slice(0, 300);

function resolveService(value) {
  const raw = cleanText(value, 120);
  if (!raw) return null;
  if (SERVICE_IDS.includes(raw)) return { id: raw, variant: '' };
  const key = raw.toLowerCase();
  const id = SERVICE_IDS.includes(key) ? key : SERVICE_ALIASES[key];
  if (!id) return null;
  return { id, variant: key === 'flower-to-table' || key.startsWith('flower-to-table ') ? 'flower-to-table' : '' };
}

function newReference() {
  const alphabet = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return `HC-${stamp}-${[...bytes].map(byte => alphabet[byte % alphabet.length]).join('')}`;
}

async function recordEvent(env, inquiryId, channel, outcome, detail = '') {
  await env.DB.prepare('INSERT INTO inquiry_events (inquiry_id, at, channel, outcome, detail) VALUES (?, ?, ?, ?, ?)')
    .bind(inquiryId, nowIso(), channel, outcome, scrub(detail)).run();
}

// Email provider settings. Server environment variables win (external hosts);
// otherwise the admin-entered values in the private delivery_settings table.
// The key is never returned to any client.
async function getEmailConfig(env) {
  if (env.RESEND_API_KEY) {
    return { source: 'environment', provider: 'resend', apiKey: env.RESEND_API_KEY, toEmail: env.INQUIRY_TO_EMAIL || '', fromEmail: env.INQUIRY_FROM_EMAIL || '' };
  }
  const { results } = await env.DB.prepare("SELECT key, value FROM delivery_settings WHERE key IN ('resend_api_key', 'to_email', 'from_email')").all();
  const map = Object.fromEntries((results || []).map(row => [row.key, row.value]));
  return { source: map.resend_api_key ? 'admin' : 'none', provider: 'resend', apiKey: map.resend_api_key || '', toEmail: map.to_email || '', fromEmail: map.from_email || '' };
}

const emailConfigured = config => Boolean(config.apiKey && EMAIL_PATTERN.test(config.toEmail) && config.fromEmail);

function inquiryEmailText(row) {
  return [
    `Reference: ${row.reference}${row.is_test ? ' (TEST RECORD)' : ''}`,
    `Service: ${SERVICE_NAMES[row.service] || row.service}${row.service_variant ? ` (${row.service_variant})` : ''}`,
    `Location: ${row.location}${row.area_slug ? ` [listed area: ${row.area_slug}]` : ' [not a listed area: coverage inquiry]'}`,
    `Name: ${row.name}`,
    `Email: ${row.email}`,
    row.preferred_date && `Date / start week: ${row.preferred_date}`,
    row.party_size && `People: ${row.party_size}`,
    row.notes && `\nNotes:\n${row.notes}`,
    `\nReceived: ${row.created_at}`,
    'Reply to this email to answer the client directly.',
  ].filter(Boolean).join('\n');
}

async function sendInquiryEmail(env, row, config) {
  if (!emailConfigured(config)) return { status: 'not_configured' };
  if (row.is_test && row.notes.includes(SIMULATE_FAILURE_MARKER) && Number(row.delivery_attempts) === 0) {
    return { status: 'failed', error: 'Simulated provider failure (test record, first attempt only).' };
  }
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${config.apiKey}`, 'content-type': 'application/json', 'idempotency-key': `inquiry-${row.reference}` },
      body: JSON.stringify({
        from: config.fromEmail,
        to: [config.toEmail],
        reply_to: row.email,
        subject: `${row.is_test ? '[TEST] ' : ''}New inquiry ${row.reference}: ${SERVICE_NAMES[row.service] || row.service}`,
        text: inquiryEmailText(row),
      }),
      signal: AbortSignal.timeout(8000),
    });
    const body = await response.json().catch(() => ({}));
    if (response.ok && body.id) return { status: 'sent', messageId: String(body.id).slice(0, 120) };
    return { status: 'failed', error: `Provider HTTP ${response.status}: ${body.message || body.name || 'no detail'}` };
  } catch (error) {
    return { status: 'failed', error: `Provider request failed: ${error.name || 'Error'}` };
  }
}

async function sendInquiryNotification(env, row, ownerId) {
  if (!env.NOTIFICATIONS?.send) return { status: 'unavailable' };
  try {
    const members = await env.DB.prepare('SELECT user_id FROM admin_members ORDER BY last_seen_at DESC LIMIT 20').all();
    const recipients = [...new Set([ownerId, ...(members.results || []).map(member => member.user_id)].filter(Boolean))];
    if (!recipients.length) return { status: 'not_subscribed', error: 'No admin recipients known yet.' };
    const result = await env.NOTIFICATIONS.send({
      recipients,
      // No names or email addresses in the notification itself.
      title: `${row.is_test ? '[TEST] ' : ''}New inquiry: ${SERVICE_NAMES[row.service] || row.service}`.slice(0, 200),
      body: `${row.reference} · ${row.location}. Open the inquiry inbox to reply.`.slice(0, 500),
      path: '/admin.html#inquiryAdminTitle',
      idempotencyKey: `inquiry:${row.reference}`,
    });
    if (Number(result?.delivered) > 0 || Number(result?.skipped?.duplicate) > 0) return { status: 'sent' };
    if (Number(result?.skipped?.not_subscribed) > 0) return { status: 'not_subscribed', error: 'No admin has turned on inquiry notifications.' };
    return { status: 'failed', error: `Notification skipped: ${JSON.stringify(result?.skipped || {})}` };
  } catch (error) {
    return { status: 'failed', error: `Notification error: ${error.message || error}` };
  }
}

// One delivery pass over every channel that is not yet sent. A channel that
// is merely unconfigured does not schedule automatic retries; a failed one
// backs off (2, 4, 8 … minutes) up to MAX_DELIVERY_ATTEMPTS.
async function deliverInquiry(env, row, ownerId) {
  const config = await getEmailConfig(env);
  const updates = { notify_status: row.notify_status, email_status: row.email_status, email_message_id: row.email_message_id || '' };
  const errors = [];
  if (row.notify_status !== 'sent') {
    const result = await sendInquiryNotification(env, row, ownerId);
    updates.notify_status = result.status;
    await recordEvent(env, row.id, 'notification', result.status, result.error);
    if (result.error && result.status === 'failed') errors.push(result.error);
  }
  if (row.email_status !== 'sent') {
    const result = await sendInquiryEmail(env, row, config);
    updates.email_status = result.status;
    if (result.messageId) updates.email_message_id = result.messageId;
    await recordEvent(env, row.id, 'email', result.status, result.error || result.messageId);
    if (result.error) errors.push(result.error);
  }
  const attempts = Number(row.delivery_attempts) + 1;
  const delivered = updates.notify_status === 'sent' || updates.email_status === 'sent';
  const retryable = [updates.notify_status, updates.email_status].includes('failed') && attempts < MAX_DELIVERY_ATTEMPTS;
  const nextAttempt = retryable ? new Date(Date.now() + 2 ** attempts * 60 * 1000).toISOString() : null;
  await env.DB.prepare('UPDATE service_inquiries SET notify_status = ?, email_status = ?, email_message_id = ?, delivery_attempts = ?, next_attempt_at = ?, last_error = ?, delivered_at = COALESCE(delivered_at, ?), updated_at = ? WHERE id = ?')
    .bind(updates.notify_status, updates.email_status, updates.email_message_id, attempts, nextAttempt, scrub(errors.join(' | ')), delivered ? nowIso() : null, nowIso(), row.id).run();
  return { ...updates, attempts, nextAttemptAt: nextAttempt, delivered };
}

const INQUIRY_COLUMNS = 'id, reference, user_id, service, service_variant, area_slug, location, name, email, preferred_date, party_size, notes, source, is_test, status, notify_status, email_status, email_message_id, delivery_attempts, next_attempt_at, last_error, delivered_at, created_at, updated_at';

// Retries due deliveries. Bounded so it can piggyback on ordinary requests
// (websim has no scheduler): new submissions and admin inbox loads.
async function processDeliveryQueue(env, ownerId, limit = 3) {
  const { results } = await env.DB.prepare(`SELECT ${INQUIRY_COLUMNS} FROM service_inquiries WHERE next_attempt_at IS NOT NULL AND next_attempt_at <= ? ORDER BY next_attempt_at LIMIT ?`)
    .bind(nowIso(), limit).all();
  for (const row of results || []) await deliverInquiry(env, row, ownerId);
  return (results || []).length;
}

function inquiryError(message, fields = {}, status = 422) {
  return json({ error: message, fields }, { status });
}

async function handleServiceInquiry(request, env, body) {
  // Honeypot: a filled hidden field is refused like any other invalid form.
  if (cleanText(body?.website, 200)) return inquiryError('This form could not be sent. Please try again.', {}, 400);
  const fields = {};
  const resolved = resolveService(body?.service);
  if (!resolved) fields.service = 'Choose a service, or “I’m not sure yet”.';
  const raw = {
    location: cleanText(body?.location, 1000),
    name: cleanText(body?.name, 1000),
    email: cleanText(body?.email, 1000).toLowerCase(),
    preferredDate: cleanText(body?.preferredDate, 1000),
    partySize: cleanText(body?.partySize, 1000),
    notes: cleanText(body?.notes, 10000),
  };
  if (raw.location.length < 2) fields.location = 'Enter your city and state, or ZIP code.';
  if (!raw.name) fields.name = 'Enter your name.';
  if (!EMAIL_PATTERN.test(raw.email)) fields.email = 'Enter a valid email address, like name@example.com.';
  for (const [key, label] of [['location', 'Location'], ['name', 'Name'], ['email', 'Email'], ['preferredDate', 'Date'], ['partySize', 'This field'], ['notes', 'Notes']]) {
    if (raw[key].length > INQUIRY_LIMITS[key]) fields[key] = `${label} must be ${INQUIRY_LIMITS[key]} characters or fewer.`;
  }
  if (Object.keys(fields).length) return inquiryError('Please check the highlighted fields.', fields);

  const areaSlug = AREA_SLUGS.has(cleanText(body?.area, 60)) ? cleanText(body?.area, 60) : '';
  const clientKey = /^[A-Za-z0-9-]{8,80}$/.test(String(body?.clientKey || '')) ? body.clientKey : null;
  const source = cleanText(body?.source, INQUIRY_LIMITS.source).replace(/[^a-z0-9:_./-]/gi, '');
  const userId = request.headers.get('x-websim-user-id') || null;
  const isTest = TEST_EMAIL_PATTERN.test(raw.email) ? 1 : 0;
  const fingerprint = await sha256([raw.email, resolved.id, raw.location.toLowerCase(), raw.name.toLowerCase(), raw.preferredDate, raw.partySize, raw.notes].join('\u0001'));

  // Duplicate protection: a retried request (same client key) or the same
  // inquiry resubmitted within a day returns the original reference.
  const existing = clientKey
    ? await env.DB.prepare('SELECT reference FROM service_inquiries WHERE client_key = ?').bind(clientKey).first()
    : null;
  const repeat = existing || await env.DB.prepare('SELECT reference FROM service_inquiries WHERE fingerprint = ? AND created_at > ? LIMIT 1').bind(fingerprint, hoursAgo(24)).first();
  if (repeat) return json({ ok: true, reference: repeat.reference, duplicate: true }, { status: 200 });

  // Abuse controls, cheapest first. All use indexed columns.
  const [globalCount, emailCount, userCount] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS count FROM service_inquiries WHERE created_at > ?').bind(hoursAgo(1)).first('count'),
    env.DB.prepare('SELECT COUNT(*) AS count FROM service_inquiries WHERE email = ? AND created_at > ?').bind(raw.email, hoursAgo(24)).first('count'),
    userId ? env.DB.prepare('SELECT COUNT(*) AS count FROM service_inquiries WHERE user_id = ? AND created_at > ?').bind(userId, hoursAgo(1)).first('count') : 0,
  ]);
  if (Number(globalCount) >= RATE.globalPerHour) return inquiryError('We’re receiving a lot of messages right now. Please try again in an hour.', {}, 429);
  if (Number(emailCount) >= RATE.perEmailPerDay) return inquiryError('We already have several inquiries from this email address today. Telah will reply to those.', {}, 429);
  if (Number(userCount) >= RATE.perUserPerHour) return inquiryError('Too many inquiries from this browser in the last hour. Please try again later.', {}, 429);

  const createdAt = nowIso();
  let reference = '';
  for (let attempt = 0; attempt < 4 && !reference; attempt++) {
    const candidate = newReference();
    const result = await env.DB.prepare(
      `INSERT INTO service_inquiries (reference, user_id, service, service_variant, area_slug, location, name, email, preferred_date, party_size, notes, source, client_key, fingerprint, is_test, created_at, updated_at, next_attempt_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`
    ).bind(candidate, userId, resolved.id, resolved.variant, areaSlug, raw.location, raw.name, raw.email, raw.preferredDate, raw.partySize, raw.notes, source, clientKey, fingerprint, isTest, createdAt, createdAt, createdAt).run();
    if (result.meta?.changes) { reference = candidate; break; }
    if (clientKey) {
      const raced = await env.DB.prepare('SELECT reference FROM service_inquiries WHERE client_key = ?').bind(clientKey).first();
      if (raced) return json({ ok: true, reference: raced.reference, duplicate: true }, { status: 200 });
    }
  }
  if (!reference) throw new Error('Could not allocate an inquiry reference.');
  const row = await env.DB.prepare(`SELECT ${INQUIRY_COLUMNS} FROM service_inquiries WHERE reference = ?`).bind(reference).first();
  await recordEvent(env, row.id, 'intake', 'received', source);

  // The record is durable from here on. Delivery problems are recorded on
  // the row and retried; they never turn a stored inquiry into an error.
  const ownerId = request.headers.get('x-websim-project-owner-id');
  try {
    await deliverInquiry(env, row, ownerId);
    await processDeliveryQueue(env, ownerId, 2);
  } catch (error) {
    console.error('[inquiries] delivery pass failed', reference, error?.message);
  }
  return json({ ok: true, reference, receivedAt: createdAt }, { status: 201 });
}

// Newsletter sign-ups keep their original table. The public sign-up control
// is withdrawn from the release candidate (no confirmation or unsubscribe
// flow exists yet); the route stays so older cached pages do not error.
async function handleNewsletterSignup(request, env, body) {
  if (cleanText(body?.website, 200)) return json({ error: 'This form could not be sent.' }, { status: 400 });
  const email = cleanText(body?.email, 254).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) return json({ error: 'Please enter a valid email address.' }, { status: 400 });
  const recent = await env.DB.prepare('SELECT COUNT(*) AS count FROM booking_inquiries WHERE created_at > ?').bind(hoursAgo(1)).first('count');
  if (Number(recent) >= 60) return json({ error: 'Please try again in an hour.' }, { status: 429 });
  const existing = await env.DB.prepare("SELECT id FROM booking_inquiries WHERE kind = 'newsletter' AND email = ?").bind(email).first('id');
  if (existing) return json({ ok: true, duplicate: true });
  await env.DB.prepare('INSERT INTO booking_inquiries (user_id, kind, email, client_key, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(client_key) DO NOTHING')
    .bind(request.headers.get('x-websim-user-id') || null, 'newsletter', email, cleanText(body?.clientKey, 80) || null, nowIso()).run();
  return json({ ok: true }, { status: 201 });
}

async function handleInquiries(request, env) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return inquiryError('The form could not be read. Please try again.', {}, 400);
  if (body.kind === 'newsletter') return handleNewsletterSignup(request, env, body);
  return handleServiceInquiry(request, env, body);
}

// An earlier version of the site stored detailed inquiries in a table named
// `inquiries` with a different shape. Those rows are shown read-only so no
// client request is lost; nothing writes to that table any more.
async function readLegacyInquiries(env) {
  try {
    const { results } = await env.DB.prepare('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 500').all();
    return (results || []).filter(row => row.contact_name || row.email).map(row => {
      const details = [
        row.event_date && `Date: ${row.event_date}`,
        row.guest_count && `Guests: ${row.guest_count}`,
        row.phone && `Phone: ${row.phone}`,
        row.preferred_contact && `Prefers: ${row.preferred_contact}`,
        row.dietary_preferences && `Dietary: ${row.dietary_preferences}`,
        row.allergies && `Allergies: ${row.allergies}`,
        row.wellness_goals && `Goals: ${row.wellness_goals}`,
        row.budget_guidance && `Budget: ${row.budget_guidance}`,
        row.details,
      ].filter(Boolean).join('\n');
      return { id: `legacy-${row.id}`, legacy: true, kind: 'booking', service: row.experience || row.occasion || '', location: row.location || '', name: row.contact_name || '', email: row.email || '', notes: details, status: 'replied', created_at: row.created_at || '' };
    });
  } catch {
    return [];
  }
}

function deliveryState(row) {
  if (row.notify_status === 'sent' || row.email_status === 'sent') return 'delivered';
  if (row.next_attempt_at) return 'retrying';
  return 'needs_attention';
}

function serializeServiceInquiry(row) {
  return {
    id: row.reference,
    reference: row.reference,
    kind: 'booking',
    service: SERVICE_NAMES[row.service] || row.service,
    serviceId: row.service,
    serviceVariant: row.service_variant,
    areaSlug: row.area_slug,
    location: row.location,
    name: row.name,
    email: row.email,
    preferredDate: row.preferred_date,
    partySize: row.party_size,
    notes: row.notes,
    source: row.source,
    test: Boolean(row.is_test),
    status: row.status,
    delivery: { state: deliveryState(row), notification: row.notify_status, email: row.email_status, attempts: Number(row.delivery_attempts), nextAttemptAt: row.next_attempt_at, lastError: row.last_error, deliveredAt: row.delivered_at },
    created_at: row.created_at,
  };
}

async function handleAdminInquiries(request, env, admin, id = '', action = '') {
  if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
  const ownerId = request.headers.get('x-websim-project-owner-id');
  if (request.method === 'GET' && !id) {
    await processDeliveryQueue(env, ownerId, 3).catch(error => console.error('[inquiries] queue pass failed', error?.message));
    const [current, older] = await Promise.all([
      env.DB.prepare(`SELECT ${INQUIRY_COLUMNS} FROM service_inquiries ORDER BY created_at DESC LIMIT 500`).all(),
      env.DB.prepare('SELECT id, kind, service, location, name, email, notes, status, created_at FROM booking_inquiries ORDER BY created_at DESC LIMIT 500').all(),
    ]);
    return json({ inquiries: [...(current.results || []).map(serializeServiceInquiry), ...(older.results || []), ...await readLegacyInquiries(env)] });
  }
  if (request.method === 'POST' && id === 'retry-all') {
    const { results } = await env.DB.prepare(`SELECT ${INQUIRY_COLUMNS} FROM service_inquiries WHERE delivered_at IS NULL ORDER BY created_at LIMIT 10`).all();
    for (const row of results || []) await deliverInquiry(env, row, ownerId);
    return json({ retried: (results || []).length });
  }
  const isReference = /^HC-\d{6}-[A-Z0-9]{5}$/.test(id);
  if (isReference && request.method === 'POST' && action === 'retry') {
    const row = await env.DB.prepare(`SELECT ${INQUIRY_COLUMNS} FROM service_inquiries WHERE reference = ?`).bind(id).first();
    if (!row) return json({ error: 'Inquiry not found.' }, { status: 404 });
    await deliverInquiry(env, row, ownerId);
    const saved = await env.DB.prepare(`SELECT ${INQUIRY_COLUMNS} FROM service_inquiries WHERE reference = ?`).bind(id).first();
    return json({ inquiry: serializeServiceInquiry(saved) });
  }
  if (isReference && request.method === 'GET' && action === 'events') {
    const row = await env.DB.prepare('SELECT id FROM service_inquiries WHERE reference = ?').bind(id).first();
    if (!row) return json({ error: 'Inquiry not found.' }, { status: 404 });
    const { results } = await env.DB.prepare('SELECT at, channel, outcome, detail FROM inquiry_events WHERE inquiry_id = ? ORDER BY id').bind(row.id).all();
    return json({ events: results || [] });
  }
  if (request.method === 'PATCH' && id && !action) {
    const body = await request.json().catch(() => null);
    const status = ['new', 'replied', 'archived'].includes(body?.status) ? body.status : '';
    if (!status) return json({ error: 'Unknown status.' }, { status: 400 });
    if (isReference) await env.DB.prepare('UPDATE service_inquiries SET status = ?, updated_at = ? WHERE reference = ?').bind(status, nowIso(), id).run();
    else if (/^\d+$/.test(id)) await env.DB.prepare('UPDATE booking_inquiries SET status = ? WHERE id = ?').bind(status, Number(id)).run();
    else return json({ error: 'Inquiry not found.' }, { status: 404 });
    return json({ ok: true, status });
  }
  return json({ error: 'Not found.' }, { status: 404 });
}

async function handleAdminDelivery(request, env, admin, action = '') {
  if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
  if (request.method === 'PUT' && !action) {
    const body = await request.json().catch(() => null);
    const toEmail = cleanText(body?.toEmail, 254);
    const fromEmail = cleanText(body?.fromEmail, 254);
    const apiKey = cleanText(body?.apiKey, 200);
    if (body?.clear === true) {
      await env.DB.prepare("DELETE FROM delivery_settings WHERE key IN ('resend_api_key', 'to_email', 'from_email')").run();
    } else {
      if (!EMAIL_PATTERN.test(toEmail)) return json({ error: 'Enter the address that should receive inquiries.' }, { status: 400 });
      if (!/^(?:[^<>]{1,80}<)?[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>?$/.test(fromEmail)) return json({ error: 'Enter a sender address on a domain verified with the provider, e.g. Healthier Chef <inquiries@yourdomain.com>.' }, { status: 400 });
      if (apiKey && !/^re_[A-Za-z0-9_]{8,}$/.test(apiKey)) return json({ error: 'That does not look like a Resend API key (it starts with re_).' }, { status: 400 });
      const at = nowIso();
      const statements = [['to_email', toEmail], ['from_email', fromEmail], ...(apiKey ? [['resend_api_key', apiKey]] : [])]
        .map(([key, value]) => env.DB.prepare('INSERT INTO delivery_settings (key, value, updated_at, updated_by) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by').bind(key, value, at, admin.username));
      await env.DB.batch(statements);
    }
  } else if (request.method === 'POST' && action === 'test') {
    const config = await getEmailConfig(env);
    const sample = { id: 0, reference: 'HC-000000-TEST0', is_test: 1, service: 'not-sure', service_variant: '', area_slug: '', location: 'Delivery test', name: 'Delivery test', email: config.toEmail || 'test@example.com', preferred_date: '', party_size: '', notes: 'This is a delivery test sent from the admin dashboard.', delivery_attempts: 1, created_at: nowIso() };
    const result = await sendInquiryEmail(env, sample, config);
    return json({ result: { status: result.status, error: result.error ? scrub(result.error) : '' } }, { status: result.status === 'sent' ? 200 : 502 });
  } else if (request.method !== 'GET') {
    return json({ error: 'Not found.' }, { status: 404 });
  }
  const config = await getEmailConfig(env);
  const queue = await env.DB.prepare("SELECT COUNT(*) AS undelivered, SUM(CASE WHEN next_attempt_at IS NOT NULL THEN 1 ELSE 0 END) AS retrying, MIN(created_at) AS oldest FROM service_inquiries WHERE delivered_at IS NULL AND is_test = 0").first();
  return json({
    email: { provider: 'resend', configured: emailConfigured(config), source: config.source, toEmail: config.toEmail, fromEmail: config.fromEmail, keyHint: config.apiKey ? `…${config.apiKey.slice(-4)}` : '' },
    notifications: { available: Boolean(env.NOTIFICATIONS?.send) },
    queue: { undelivered: Number(queue?.undelivered) || 0, retrying: Number(queue?.retrying) || 0, oldestUndelivered: queue?.oldest || null },
  });
}

// ZIP lookup for the coverage checker. The visitor's ZIP is forwarded to a
// public geocoder from the server (their IP is not), and is never stored.
async function handleCoverageLookup(url) {
  const zip = String(url.searchParams.get('zip') || '').trim().slice(0, 5);
  if (!/^\d{5}$/.test(zip)) return json({ error: 'Enter a 5-digit ZIP code.' }, { status: 400 });
  try {
    const response = await fetch(`https://api.zippopotam.us/us/${zip}`, { signal: AbortSignal.timeout(5000), headers: { accept: 'application/json' } });
    if (response.status === 404) return json({ error: 'That ZIP code was not found.' }, { status: 404, headers: { 'cache-control': 'public, max-age=86400' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const body = await response.json();
    const place = body?.places?.[0];
    const lat = Number(place?.latitude);
    const lon = Number(place?.longitude);
    if (!place || !Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error('No coordinates');
    return json({ zip, place: String(place['place name'] || ''), state: String(place['state abbreviation'] || ''), lat, lon }, { headers: { 'cache-control': 'public, max-age=86400' } });
  } catch (error) {
    return json({ error: 'ZIP lookup is unavailable right now. Choose a town from the list, or send a coverage inquiry.' }, { status: 502 });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    try {
      await ensureSchema(env);
      const mutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);
      if (mutating && !isSameOriginRequest(request)) return json({ error: 'Cross-origin requests are not allowed.' }, { status: 403 });
      if (request.method === 'POST' && url.pathname === '/api/admin-login') {
        return json({ error: 'Password sign-in has been retired. Sign in to websim with an admin account, then choose “Continue as admin”.' }, { status: 410 });
      }
      if (request.method === 'POST' && url.pathname === '/api/admin-identity-login') return await handleIdentityLogin(request, env);
      if (request.method === 'GET' && (url.pathname === '/api/admin-eligibility' || url.pathname === '/api/admin-session')) {
        const admin = await getAdmin(request, env);
        if (url.pathname === '/api/admin-eligibility') return admin ? json({ eligible: true, username: admin.username, email: admin.email }) : json({ eligible: false }, { status: 403 });
        return admin ? json({ email: admin.email, username: admin.username, role: admin.role }) : json({ error: 'Admin sign-in required.' }, { status: 401 });
      }
      if (request.method === 'POST' && url.pathname === '/api/admin-logout') return json({ ok: true });
      if (request.method === 'POST' && url.pathname === '/api/inquiries') return await handleInquiries(request, env);
      if (request.method === 'GET' && url.pathname === '/api/coverage') return await handleCoverageLookup(url);
      if (request.method === 'GET' && url.pathname === '/api/blogger-posts') return await handleBloggerPosts(request, env, url.searchParams.get('refresh') === '1' ? await getAdmin(request, env) : null);
      if (request.method === 'GET' && url.pathname === '/api/blogger-rss') return await handleBloggerRss();
      if (request.method === 'GET' && url.pathname === '/api/site-policies') return await handleSitePolicies(request, env, null);
      if (request.method === 'GET' && url.pathname === '/api/site-experiences') return await handleSiteExperiences(request, env, request.headers.get('x-websim-user-id') ? await getAdmin(request, env) : null);
      if (url.pathname === '/api/testimonials' && ['GET', 'POST'].includes(request.method)) return await handleTestimonials(request, env);
      const admin = await getAdmin(request, env);
      if (url.pathname === '/api/admin-inquiries' && request.method === 'GET') return await handleAdminInquiries(request, env, admin);
      const inquiryMatch = url.pathname.match(/^\/api\/admin-inquiries\/([A-Za-z0-9-]+)(?:\/(retry|events))?$/);
      if (inquiryMatch) return await handleAdminInquiries(request, env, admin, inquiryMatch[1], inquiryMatch[2] || '');
      const deliveryMatch = url.pathname.match(/^\/api\/admin-delivery(?:\/(test))?$/);
      if (deliveryMatch) return await handleAdminDelivery(request, env, admin, deliveryMatch[1] || '');
      if (url.pathname === '/api/admin-testimonials' && ['GET', 'POST'].includes(request.method)) return await handleAdminTestimonials(request, env, admin);
      const testimonialMatch = url.pathname.match(/^\/api\/admin-testimonials\/(\d+)$/);
      if (testimonialMatch && ['PATCH', 'PUT', 'DELETE'].includes(request.method)) return await handleAdminTestimonials(request, env, admin, testimonialMatch[1]);
      if (url.pathname === '/api/site-images/sheet' || url.pathname.startsWith('/api/site-images/sheet/')) {
        const action = url.pathname.split('/').pop() === 'preview' ? 'preview' : url.pathname.split('/').pop() === 'sync' ? 'sync' : '';
        return await handleImageSheet(request, env, admin, action);
      }
      if (request.method === 'GET' && url.pathname === '/api/site-images.csv') {
        if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
        const csv = imageCatalogCsv(await getImageLibrary(env));
        return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="healthier-chef-image-library.csv"', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
      }
      const imageKey = imageKeyFromPath(url.pathname);
      if (imageKey && request.method === 'PUT') {
        if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
        return await handleImageUpload(request, env, admin, imageKey);
      }
      if (imageKey && request.method === 'DELETE') {
        if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
        return await handleImageRestore(env, imageKey);
      }
      if (request.method === 'POST' && url.pathname === '/api/admin-upload') {
        if (!admin) return json({ error: 'Admin sign-in required.' }, { status: 401 });
        return await handleLegacyUpload(request, env, admin);
      }
      if (url.pathname === '/api/site-images' && ['GET', 'POST'].includes(request.method)) return await handleSiteImages(request, env, admin);
      const policyMatch = url.pathname.match(/^\/api\/site-policies\/([^/]+)$/);
      if (policyMatch && request.method === 'PUT') return await handleSitePolicies(request, env, admin, decodeURIComponent(policyMatch[1]));
      const experienceMatch = url.pathname.match(/^\/api\/site-experiences\/([^/]+)$/);
      if (experienceMatch && request.method === 'PUT') return await handleSiteExperiences(request, env, admin, decodeURIComponent(experienceMatch[1]));
      return json({ error: 'Not found.' }, { status: 404 });
    } catch (error) {
      // Message only: request bodies (names, emails, notes) never reach the logs.
      console.error('[api]', request.method, url.pathname, error?.message || error);
      if (url.pathname === '/api/inquiries') return json({ error: 'Your inquiry could not be saved just now. Nothing was sent. Please try again in a moment.', retryable: true }, { status: 503 });
      return json({ error: 'The service is temporarily unavailable.' }, { status: 500 });
    }
  },
};

export { IMAGE_CATALOG, normalizeSheetUrl, parseImageSheet };
