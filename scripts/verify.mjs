import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SITE } from './seo-config.mjs';
import { SERVICES, SERVICE_ALIASES, NOT_SURE } from '../content/services.js';
import { SERVICE_AREAS, SERVICE_AREA_STATUS } from '../content/service-areas.js';

const root = process.cwd();
const required = ['index.html', '404.html', 'admin.html', 'privacy.html', 'terms.html', 'server.js', 'styles/globals.css', 'scripts/main.js', 'scripts/location.js', 'scripts/runtime-diagnostics.js', 'scripts/site-images.js', 'scripts/journal-data.js', 'scripts/policies.js', 'scripts/experience-data.js', 'scripts/policy-page.js', 'inquire.html', 'scripts/inquire.js', 'scripts/coverage.js', 'scripts/legacy-hash.js', 'styles/site.css', 'content/services.js', 'content/service-areas.js', 'content/contact.js', ...SERVICES.map(service => service.page), 'docs/RELEASE.md', 'docs/OWNER_APPROVALS.md', 'docs/IMAGE_LIBRARY.md', 'docs/changingimages.md', 'docs/BLOGGER_INTEGRATION.md', 'docs/LOCATION_IMAGES.md', 'docs/POLICIES.md', 'docs/GEOSITEMAP.md', 'content/location-image-prompts.json', 'content/policies.json', 'content/experiences.json', 'geositemap.xml', 'locations.kml', 'sw.js', 'src/sw.js', 'manifest.json', 'robots.txt', 'sitemap.xml', 'rss.xml', 'vercel.json'];
const fail = message => { console.error(`FAIL: ${message}`); process.exitCode = 1; };
required.forEach(file => { if (!existsSync(join(root, file))) fail(`missing ${file}`); });

const homepage = readFileSync(join(root, 'index.html'), 'utf8');
const css = readFileSync(join(root, 'styles/globals.css'), 'utf8');
const jsFiles = ['scripts/main.js', 'scripts/hero.js', 'scripts/location.js', 'scripts/location-content.js', 'scripts/runtime-diagnostics.js', 'scripts/site-images.js', 'scripts/assets.js', 'scripts/public-images.js', 'scripts/blog-images.js', 'scripts/journal-data.js', 'scripts/policies.js', 'scripts/experience-data.js', 'scripts/policy-page.js', 'scripts/not-found.js', 'scripts/tag-recipes.js', 'scripts/admin.js', 'scripts/admin-inquiries.js', 'scripts/inquire.js', 'scripts/coverage.js', 'scripts/testimonial-format.js', 'scripts/testimonials.js', 'content/services.js', 'content/service-areas.js', 'content/contact.js', 'lib/blogger-sync.js', 'src/sw.js'];
const htmlFiles = ['index.html', 'inquire.html', ...SERVICES.map(service => service.page), '404.html', 'blog.html', 'shop.html', 'privacy.html', 'terms.html', 'sitemap.html', 'author/telah.html', 'blog/tag/recipes.html', ...readdirSync(join(root, 'locations')).map(file => `locations/${file}`)];

// Inquiry path: one dedicated, reloadable page; legacy #booking redirected.
const inquiryPage = readFileSync(join(root, 'inquire.html'), 'utf8');
if (!inquiryPage.includes('id="inquiryForm"') || !inquiryPage.includes('<option value="">Choose a service</option>') || !inquiryPage.includes('value="not-sure"') || !homepage.includes('id="journalGrid"')) fail('inquiry page or journal surface is missing');
if (homepage.includes('data-open-booking') || homepage.includes('id="bookingModal"') || !homepage.includes('src="scripts/legacy-hash.js"') || !homepage.includes('id="booking"')) fail('homepage must link to inquire.html, keep the #booking section, and load the legacy-hash redirect');
for (const file of htmlFiles) { const html = readFileSync(join(root, file), 'utf8'); if (/index\.html#booking/.test(html)) fail(`${file}: links to legacy index.html#booking instead of inquire.html`); }
for (const service of SERVICES) { const html = readFileSync(join(root, service.page), 'utf8'); if (!html.includes(`inquire.html?service=${service.id}`)) fail(`${service.page}: missing its preselected inquiry link`); }
{ // server.js mirrors the shared lists; they must not drift.
  const server = readFileSync(join(root, 'server.js'), 'utf8');
  const ids = JSON.stringify([...SERVICES.map(service => service.id), NOT_SURE.id]);
  const serverIds = server.match(/const SERVICE_IDS = (\[[^\]]*\]);/)?.[1].replace(/'/g, '"').replace(/\s+/g, '');
  if (serverIds !== ids) fail(`server.js SERVICE_IDS ${serverIds} != content/services.js ${ids}`);
  for (const [alias, id] of Object.entries(SERVICE_ALIASES)) if (!server.includes(`'${alias}': '${id}'`)) fail(`server.js SERVICE_ALIASES is missing ${alias}`);
  for (const area of SERVICE_AREAS) if (!server.includes(`'${area.slug}'`)) fail(`server.js AREA_SLUGS is missing ${area.slug}`);
  if (!server.includes('service_inquiries') || !server.includes('processDeliveryQueue') || !server.includes("reference: repeat.reference, duplicate: true")) fail('inquiry intake must persist, dedupe, and queue delivery');
}
if (!homepage.includes('id="profileButton"') || homepage.includes('id="adminLoginModal"') || homepage.includes('data-open-admin-login') || homepage.includes('id="adminNav"')) fail('public pages must not show admin sign-in; the admin-only profile button must remain');
if (!css.includes('@media (max-width: 480px)') || !css.includes('overflow-x: hidden')) fail('mobile safety rules are missing');
if (!readFileSync(join(root, 'scripts/main.js'), 'utf8').includes("./runtime-diagnostics.js") || !css.includes('.runtime-error-screen')) fail('runtime recovery UI is missing');
if (!css.includes('html.motion-enabled .reveal') || !css.includes('.location-fallback')) fail('static content fallback styles are missing');
if (!readFileSync(join(root, 'server.js'), 'utf8').includes('site_image_assets') || !readFileSync(join(root, 'server.js'), 'utf8').includes('detectImageType')) fail('normalized image-library backend contract is missing');
if (!readFileSync(join(root, 'server.js'), 'utf8').includes('site_image_sheet_overrides') || !readFileSync(join(root, 'server.js'), 'utf8').includes('/api/site-images.csv') || !readFileSync(join(root, 'server.js'), 'utf8').includes('parseImageSheet')) fail('Google Sheets image-sync backend contract is missing');
if (!homepage.includes('data-image-key="journey_background"') || !homepage.includes('data-image-key="telah_portrait"') || !homepage.includes('data-image-placeholder-for="telah_portrait"')) fail('Chapter 03/06 image slots are missing');
if (!readFileSync(join(root, 'admin.html'), 'utf8').includes('id="imageSyncForm"') || !readFileSync(join(root, 'scripts/site-images.js'), 'utf8').includes('startSiteImageSync')) fail('admin image sync controls or frontend refresh are missing');
if (!readFileSync(join(root, 'server.js'), 'utf8').includes('healthierchef:')) fail('Healthier Chef Websim admin identity is missing');
if (!readFileSync(join(root, 'server.js'), 'utf8').includes("1376240899426213942") || !readFileSync(join(root, 'server.js'), 'utf8').includes('/api/blogger-posts')) fail('Blogger native journal integration is missing');
if (!readFileSync(join(root, 'server.js'), 'utf8').includes('site_policies') || !readFileSync(join(root, 'server.js'), 'utf8').includes('/api/site-policies')) fail('editable policy backend is missing');
if (!readFileSync(join(root, 'server.js'), 'utf8').includes('site_experiences') || !readFileSync(join(root, 'admin.html'), 'utf8').includes('experienceEditorGrid')) fail('editable culinary experience backend is missing');
if (!readFileSync(join(root, 'blog.html'), 'utf8').includes('/api/blogger-rss') || !homepage.includes('/api/blogger-rss')) fail('live Blogger RSS links are missing');
if (!homepage.includes('href="blog.html">Journal</a>') || /href="[^"]*blog\.html">Blog</.test(homepage + readFileSync(join(root, 'blog.html'), 'utf8'))) fail('use “Journal” for journal links');
const notFound = readFileSync(join(root, '404.html'), 'utf8');
if (!notFound.includes('id="notFoundTitle"') || !notFound.includes('href="/blog.html"') || !notFound.includes('href="/sitemap.html"') || !notFound.includes('scripts/not-found.js')) fail('robust 404 recovery surface is missing');
{ const server = readFileSync(join(root, 'server.js'), 'utf8'); if (!server.includes('Cross-origin requests are not allowed') || !server.includes('x-websim-user-role') || /passwordHash|password_hash'\)|ADMIN_ACCOUNTS/.test(server)) fail('admin access must use websim identity with no stored passwords'); }
if (readFileSync(join(root, 'scripts/admin.js'), 'utf8').includes('grid.innerHTML')) fail('admin renderer must not interpolate remote image data into HTML');
if (!css.includes('.visually-hidden') || !readFileSync(join(root, 'admin.html'), 'utf8').includes('aria-busy')) fail('image-library accessibility hooks are missing');
if (readdirSync(join(root, 'locations')).filter(file => file.endsWith('.html')).some(file => { const html = readFileSync(join(root, 'locations', file), 'utf8'); return !html.includes('location-hero-new') || !html.includes('application/ld+json') || !html.includes('type="module" src="../scripts/location.js"'); })) fail('service-area pages must be pre-rendered (node scripts/prerender-locations.mjs) and load location.js as a module');
if (!readFileSync(join(root, 'src/sw.js'), 'utf8').includes('telah-images-v18') || readFileSync(join(root, 'sw.js'), 'utf8').includes('?v=')) fail('service worker must cache images only and never use ?v= (it selects a websim revision)');
if (!readFileSync(join(root, 'vercel.json'), 'utf8').includes('Service-Worker-Allowed')) fail('service worker root scope header is missing');
if (!readFileSync(join(root, 'scripts/site-images.js'), 'utf8').includes('directoryDepth')) fail('nested-page asset resolution guard is missing');
if (readFileSync(join(root, 'blog.html'), 'utf8').includes('CSS.escape')) fail('journal still depends on CSS.escape');
if (htmlFiles.some(file => readFileSync(join(root, file), 'utf8').includes('example.com'))) fail('placeholder canonical domain remains');
if (htmlFiles.some(file => readFileSync(join(root, file), 'utf8').includes('<iframe'))) fail('embedded iframe remains in native editorial surfaces');
if (readdirSync(join(root, 'locations')).filter(file => file.endsWith('.html')).length !== 18) fail('expected 18 service-area pages');
const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const sitemapLocs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
if (!sitemap.startsWith('<?xml') || !sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')) fail('sitemap XML header or namespace is invalid');
if (SITE.origin) {
  if (!sitemapLocs.length || new Set(sitemapLocs).size !== sitemapLocs.length || sitemapLocs.some(loc => !loc.startsWith(SITE.origin))) fail('sitemap URLs must be absolute, unique, and on the approved host');
  if (!sitemapLocs.some(loc => loc.endsWith('/privacy.html')) || !sitemapLocs.some(loc => loc.endsWith('/inquire.html'))) fail('legal and inquiry pages are missing from sitemap');
} else {
  if (sitemapLocs.length) fail('staging build (no SITE.origin) must not advertise sitemap URLs');
  if (!/^User-agent: \*\nDisallow: \/\n$/.test(readFileSync(join(root, 'robots.txt'), 'utf8'))) fail('staging robots.txt must disallow everything');
  for (const file of htmlFiles) if (!readFileSync(join(root, file), 'utf8').includes('<meta name="robots" content="noindex,nofollow">') && file !== 'sitemap.html') fail(`${file}: staging page must be noindex`);
}
const geoSitemap = readFileSync(join(root, 'geositemap.xml'), 'utf8');
const kml = readFileSync(join(root, 'locations.kml'), 'utf8');
const geoLocs = [...geoSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const placemarks = [...kml.matchAll(/<Placemark>/g)].length;
if (SITE.origin && (geoLocs.length !== 1 || !geoLocs[0].endsWith('/locations.kml'))) fail('geo sitemap envelope is invalid');
if (!kml.includes('http://www.opengis.net/kml/2.2') || placemarks !== SERVICE_AREAS.length || [...kml.matchAll(/<coordinates>([^<]+)<\/coordinates>/g)].length !== SERVICE_AREAS.length) fail('KML location dataset must list every town in content/service-areas.js');
const locationAssets = JSON.parse(readFileSync(join(root, 'content/location-image-prompts.json'), 'utf8')).locations || [];
if (locationAssets.length !== 14) fail('expected 14 location image prompts');
for (const location of locationAssets) {
  const assetPath = join(root, 'assets/locations', `${location.assetKey}.png`);
  if (!existsSync(assetPath)) fail(`missing generated location asset ${location.assetKey}`);
  if (!location.prompt || !location.pois?.length) fail(`location prompt is incomplete for ${location.slug}`);
  const html = readFileSync(join(root, 'locations', `${location.slug}.html`), 'utf8');
  // Coordinates are asserted in JSON-LD only once the owner verifies the area list.
  if (SERVICE_AREA_STATUS.verified !== html.includes('"@type":"GeoCoordinates"')) fail(`structured-data coordinates for ${location.slug} must follow SERVICE_AREA_STATUS.verified`);
}

for (const file of jsFiles) {
  try { execFileSync(process.execPath, file.endsWith('sw.js') ? ['--check', join(root, file)] : ['--input-type=module', '--check'], { input: file.endsWith('sw.js') ? undefined : readFileSync(join(root, file), 'utf8'), stdio: ['pipe', 'pipe', 'pipe'] }); }
  catch { fail(`syntax check failed for ${file}`); }
}
try { execFileSync(process.execPath, ['--check', join(root, 'server.js')], { stdio: ['pipe', 'pipe', 'pipe'] }); }
catch { fail('syntax check failed for server.js'); }

// Search metadata generated by build-seo.mjs
{
  const pages = ['index.html', 'inquire.html', ...SERVICES.map(service => service.page), 'faq.html', 'blog.html', 'author/telah.html', 'blog/tag/recipes.html', 'shop.html', 'sitemap.html', 'privacy.html', 'terms.html',
    ...readdirSync(join(root, 'locations')).filter(f => f.endsWith('.html')).map(f => `locations/${f}`),
    ...(existsSync(join(root, 'journal')) ? readdirSync(join(root, 'journal')).filter(f => f.endsWith('.html')).map(f => `journal/${f}`) : [])];
  for (const file of pages) {
    const html = readFileSync(join(root, file), 'utf8');
    if ((html.match(/<!-- seo -->/g) || []).length !== 1 || !/<meta name="description" content="[^"]{50,}"/.test(html)) fail(`${file}: run node scripts/build-seo.mjs (missing or duplicated SEO head)`);
    for (const [, block] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        const json = JSON.stringify(JSON.parse(block));
        for (const [, image] of json.matchAll(/"image":"\/([^"]+)"/g)) if (!existsSync(join(root, image))) fail(`${file}: structured-data image /${image} does not exist`);
      } catch { fail(`${file}: invalid JSON-LD`); }
    }
    if (/rel="canonical" href="\/(?!\/)/.test(html)) fail(`${file}: canonical URLs must be absolute`);
    if (file.startsWith('journal/') && !/rel="canonical" href="https:\/\/healthierchef\.blogspot\.com\//.test(html)) fail(`${file}: journal copies must point their canonical at the Blogger original`);
  }
  const homepage = readFileSync(join(root, 'index.html'), 'utf8');
  if (!/"@type":"FAQPage"/.test(homepage) || !/"@type":"Recipe"/.test(homepage) || !/"@type":"ProfessionalService"/.test(homepage)) fail('homepage structured data (business, FAQ, recipe) is missing');
  if (/FoodEstablishment/.test(readFileSync(join(root, 'scripts/location-content.js'), 'utf8'))) fail('location pages describe a service area, not a FoodEstablishment');
  if (/^Sitemap: \//m.test(readFileSync(join(root, 'robots.txt'), 'utf8'))) fail('robots.txt sitemap URLs must be absolute');
  if (!existsSync(join(root, 'llms.txt'))) fail('llms.txt is missing');
}

const cssBytes = statSync(join(root, 'styles/globals.css')).size;
const adminOnly = new Set(['scripts/admin.js', 'scripts/admin-inquiries.js']);
const jsBytes = jsFiles.filter(file => !adminOnly.has(file)).reduce((total, file) => total + statSync(join(root, file)).size, 0);
const adminJsBytes = [...adminOnly].reduce((total, file) => total + statSync(join(root, file)).size, 0);
if (adminJsBytes > 60000) fail(`admin JS budget exceeded: ${adminJsBytes} bytes`);
if (cssBytes > 150000) fail(`CSS budget exceeded: ${cssBytes} bytes`);
// 2026-12-01: +testimonials.js (previously unchecked) and the shared content
// modules (services, areas, coverage, inquiry). No page loads all of them.
if (jsBytes > 145000) fail(`JS budget exceeded: ${jsBytes} bytes`);
const assetBytes = readdirSync(join(root, 'assets/textures')).reduce((total, file) => total + statSync(join(root, 'assets/textures', file)).size, 0);
console.log(`PASS: ${htmlFiles.length} HTML surfaces, ${cssBytes} CSS bytes, ${jsBytes} public JS bytes, ${adminJsBytes} admin JS bytes, ${assetBytes} texture bytes`);
if (!process.exitCode) console.log('PASS: static SEO, accessibility hooks, PWA shell, and mobile safety checks');
