// Rewrites search metadata and pre-rendered content across the site from
// scripts/seo-config.mjs, scripts/location-content.js, and the live journal
// and testimonial APIs. Safe to re-run; every generated region is marked.
//
//   node scripts/build-seo.mjs                    # uses http://localhost:8081 for live data
//   node scripts/build-seo.mjs https://example.com  # read live data from another host
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { APPROVED, CONNECT_HTML, DISCLAIMER, FAQ, FEATURED_RECIPE, PAGES, SITE } from './seo-config.mjs';
import { locationMarkup, locationSchema } from './location-content.js';
import { buildServicePages, serviceListMarkup } from './build-services.mjs';
import { SERVICES, SERVICE_BY_ID } from '../content/services.js';
import { SERVICE_AREAS, areaLabel } from '../content/service-areas.js';
import { testimonialCardHtml, testimonialExcerpt, testimonialAttribution } from './testimonial-format.js';

const root = join(import.meta.dirname, '..');
const dataHost = process.argv[2] || 'http://localhost:8081';
const read = file => readFileSync(join(root, file), 'utf8');
const write = (file, text) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const up = file => '../'.repeat(file.split('/').length - 1);
const absolute = path => (SITE.origin ? new URL(path.replace(/^\/+/, ''), `${SITE.origin.replace(/\/$/, '')}/`).href : '');
const pageUrl = file => absolute(file === 'index.html' ? '' : file);
const ld = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const plain = html => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- shared structured data ----------

const businessId = `${absolute('') || ''}#business`;

function business() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': businessId,
    name: SITE.name,
    description: SITE.description,
    ...(SITE.origin && { url: absolute(''), image: absolute(SITE.shareImage), logo: absolute(SITE.logo) }),
    ...(SITE.email && { email: SITE.email }),
    ...(SITE.telephone && { telephone: SITE.telephone }),
    address: { '@type': 'PostalAddress', addressLocality: SITE.locality, addressRegion: SITE.region, addressCountry: 'US' },
    // Only owner-confirmed facts: the home base until the area list is approved.
    areaServed: (APPROVED.areaServed ? SITE.areaServed : [`${SITE.locality}, ${SITE.region}`]).map(name => ({ '@type': 'City', name })),
    serviceType: SITE.services,
    founder: person(),
    ...(APPROVED.sameAs && { sameAs: SITE.sameAs }),
  };
}

function person() {
  return {
    '@type': 'Person',
    name: SITE.founder,
    image: '/assets/telah/telah-portrait.jpg',
    jobTitle: 'Holistic private chef',
    worksFor: { '@type': 'ProfessionalService', name: SITE.name },
    homeLocation: { '@type': 'Place', name: `${SITE.locality}, ${SITE.region}` },
    ...(APPROVED.credentials && {
      hasCredential: SITE.credentials.map(name => ({ '@type': 'EducationalOccupationalCredential', name })),
      knowsAbout: ['Holistic nutrition', 'Gluten-free cooking', 'Anti-inflammatory diets', 'Gut health', 'Traditional Chinese Medicine', 'Ayurveda'],
    }),
    ...(APPROVED.sameAs && { sameAs: SITE.sameAs }),
  };
}

const faqSchema = items => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(item => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })) });
const faqMarkup = items => items.map((item, index) => `<details${index ? '' : ' open'}><summary>${esc(item.question)} <span>+</span></summary><p>${esc(item.answer)}</p></details>`).join('');

// ---------- head + region helpers ----------

function setHead(html, file, { title, description, type = 'article', robots, schema = [], canonical, image = SITE.shareImage }) {
  // No approved public host yet = staging: keep every page out of indexes.
  if (!SITE.origin) robots = 'noindex,nofollow';
  if (title) html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  description ||= html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const pageTitle = plain(html.match(/<title>([\s\S]*?)<\/title>/)?.[1]).replace(/&amp;/g, '&');
  html = html
    .replace(/<!-- seo -->[\s\S]*?<!-- \/seo -->/, '')
    .replace(/<meta (?:name|property)="(?:description|robots|og:[^"]+|twitter:[^"]+|geo\.[^"]+|ICBM)" content="[^"]*">\s*/g, '')
    .replace(/<link rel="canonical" href="[^"]*">\s*/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '');
  const canonicalUrl = canonical || pageUrl(file);
  const imageUrl = image && (/^https?:/.test(image) ? image : absolute(image));
  const tags = [
    description && `<meta name="description" content="${esc(description)}">`,
    robots && `<meta name="robots" content="${robots}">`,
    canonicalUrl && `<link rel="canonical" href="${esc(canonicalUrl)}">`,
    `<meta property="og:site_name" content="${esc(SITE.name)}">`,
    `<meta property="og:type" content="${type}">`,
    `<meta property="og:title" content="${esc(pageTitle)}">`,
    description && `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:locale" content="en_US">`,
    pageUrl(file) && `<meta property="og:url" content="${esc(pageUrl(file))}">`,
    imageUrl && `<meta property="og:image" content="${esc(imageUrl)}">`,
    `<meta name="twitter:card" content="${imageUrl ? 'summary_large_image' : 'summary'}">`,
    `<meta name="twitter:title" content="${esc(pageTitle)}">`,
    description && `<meta name="twitter:description" content="${esc(description)}">`,
    imageUrl && `<meta name="twitter:image" content="${esc(imageUrl)}">`,
    ...schema.map(ld),
  ].filter(Boolean);
  return html.replace('</head>', `<!-- seo -->${tags.join('')}<!-- /seo --></head>`);
}

// Replaces the content directly after `startTag` (a unique literal string).
// The first run expects the element to be empty; later runs replace between
// the markers left behind.
function fill(html, startTag, content, name) {
  const start = html.indexOf(startTag);
  if (start < 0) throw new Error(`${name}: start tag not found`);
  const from = start + startTag.length;
  const open = `<!-- pre:${name} -->`;
  const close = `<!-- /pre:${name} -->`;
  const to = html.startsWith(open, from) ? html.indexOf(close, from) + close.length : from;
  return html.slice(0, from) + open + content + close + html.slice(to);
}

// ---------- live data ----------

async function getJSON(path) {
  try {
    const response = await fetch(new URL(path, dataHost), { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn(`! ${path} unavailable (${error.message}); keeping existing pre-rendered content`);
    return null;
  }
}

const postSlug = post => post.title.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70).replace(/-[^-]*$/, match => (match.length > 1 ? match : '')) || post.id.replace(/\W+/g, '-');
const isRecipe = post => !/skin ?care|body care/i.test(post.title) && /recipe|smoothie|pesto|soup|elixir|energy ball/i.test(`${post.title} ${(post.tags || []).join(' ')}`);
// Blogger exports carry runs of empty paragraphs and line breaks used as spacing.
const tidyPostHtml = (html, title = '') => String(html || '')
  // Blogger images often have no alt; give them one so linked images have a name.
  .replace(/<img(?![^>]*\balt=)/gi, `<img alt="${esc(`Photo from “${title}”`)}"`)
  .replace(/<(p|div)>(?:\s|&nbsp;|<br\s*\/?>)*<\/\1>/gi, '')
  .replace(/(?:<br\s*\/?>\s*){3,}/gi, '<br><br>');
const postDate = post => new Date(post.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

function journalCard(post, prefix) {
  return `<a class="journal-card reveal in-view" href="${prefix}journal/${postSlug(post)}.html"><span class="journal-card-image"><img src="${esc(post.imageUrl || `${prefix}assets/textures/recipe1.png`)}" alt="${esc(post.title)}" loading="lazy"></span><span class="journal-card-body"><span class="eyebrow">${isRecipe(post) ? 'Recipe' : 'Wellness'} / ${esc(postDate(post))}</span><span class="journal-card-title">${esc(post.title)}</span><span class="journal-card-excerpt">${esc(post.excerpt)}</span></span></a>`;
}

function journalPage(post) {
  const file = `journal/${postSlug(post)}.html`;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(post.title)} | Healthier Chef Journal</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&display=swap" rel="stylesheet"><link rel="stylesheet" href="../styles/globals.css"><link rel="icon" href="../favicon.ico" sizes="any"><link rel="icon" type="image/png" href="../assets/icons/icon-192.png"><link rel="apple-touch-icon" href="../assets/icons/apple-touch-icon.png"></head>
<body><header class="site-header" style="mix-blend-mode:normal;color:var(--paper);background:var(--forest-deep)"><a class="wordmark" href="../index.html"><img class="wordmark-logo" src="../assets/logo/healthier-chef-wordmark-dark.png" alt="Healthier Chef" width="820" height="98"></a><a class="button button-light" href="../blog.html">All stories <span>↗</span></a></header><main><article class="journal-article"><p class="eyebrow">${isRecipe(post) ? 'Recipe' : 'Wellness'} / <time datetime="${esc(post.publishedAt)}">${esc(postDate(post))}</time> / <a href="../author/telah.html">${esc(SITE.founder)}</a></p><h1>${esc(post.title)}</h1>${post.imageUrl ? `<img class="journal-article-hero" src="${esc(post.imageUrl)}" alt="${esc(post.title)}">` : ''}<div class="journal-post-content">${tidyPostHtml(post.contentHtml, post.title) || `<p>${esc(post.excerpt)}</p>`}</div><p class="health-note">${esc(DISCLAIMER)}</p><div class="journal-post-actions"><a class="button button-dark" href="../inquire.html">Start an inquiry <span>↗</span></a><a class="text-link" href="${esc(post.canonicalUrl)}" rel="noopener">Originally published on the Healthier Chef blog <span>↗</span></a></div></article></main><footer class="simple-footer"><nav aria-label="Footer"><a href="../index.html">Home</a><a href="../blog.html">Journal</a><a href="../author/telah.html">About Telah</a><a href="../faq.html">FAQ</a><a href="../inquire.html">Start an inquiry</a></nav>${CONNECT_HTML}</footer></body></html>
`;
  const description = post.excerpt.length > 155 ? `${post.excerpt.slice(0, post.excerpt.lastIndexOf(' ', 152))}…` : post.excerpt;
  return [file, setHead(html, file, {
    description,
    canonical: post.canonicalUrl, // Blogger is the original, already-indexed copy.
    image: post.imageUrl || SITE.shareImage,
    schema: [{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, description, datePublished: post.publishedAt, dateModified: post.updatedAt, ...(post.imageUrl && { image: post.imageUrl }), author: { '@type': 'Person', name: SITE.founder }, publisher: { '@type': 'Organization', name: SITE.name }, mainEntityOfPage: post.canonicalUrl, ...(post.tags?.length && { keywords: post.tags.join(', ') }) }],
  })];
}

// ---------- build ----------

const written = [];
const save = (file, html) => { if (!existsSync(join(root, file)) || read(file) !== html) { write(file, html); written.push(file); } };

const [journal, testimonialData] = await Promise.all([getJSON('/api/blogger-posts'), getJSON('/api/testimonials')]);
const posts = (journal?.posts || []).filter(post => post.canonicalUrl && post.title);
const testimonials = testimonialData?.testimonials || [];

// Journal: one crawlable page per post, plus pre-rendered lists.
for (const post of posts) save(...journalPage(post));

// Homepage
{
  let html = read('index.html');
  html = fill(html, '<div class="faq-list" id="homeFaq">', faqMarkup(FAQ.filter(item => item.home)), 'faq');
  if (testimonials.length) {
    const featured = testimonials.find(item => item.featured) || testimonials[0];
    html = fill(html, '<div class="testimonial-grid" id="testimonialGrid" aria-live="polite" aria-busy="true">', testimonials.map(item => testimonialCardHtml(item, esc)).join(''), 'testimonials');
    html = html.replace(/(<blockquote class="reveal" id="storyQuote">)[\s\S]*?(<\/blockquote>)/, `$1“${esc(testimonialExcerpt(featured.quote).short)}”$2`)
      .replace(/(<p class="story-attribution reveal" id="storyAttribution">)[\s\S]*?(<\/p>)/, `$1— ${esc(testimonialAttribution(featured))} <a class="story-more" id="storyMore" href="#testimonial-${featured.id}">Read the full note</a>$2`);
  }
  const recipe = { '@context': 'https://schema.org', '@type': 'Recipe', ...FEATURED_RECIPE, image: absolute(FEATURED_RECIPE.image) || `/${FEATURED_RECIPE.image}`, author: { '@type': 'Person', name: SITE.founder }, recipeInstructions: FEATURED_RECIPE.recipeInstructions.map(text => ({ '@type': 'HowToStep', text })) };
  html = setHead(html, 'index.html', { ...PAGES['index.html'], schema: [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, ...(SITE.origin && { url: absolute('') }) },
    business(),
    faqSchema(FAQ.filter(item => item.home)),
    recipe,
  ] });
  save('index.html', html);
}

// FAQ page
save('faq.html', setHead(fill(read('faq.html'), '<div class="faq-list" id="faqList">', faqMarkup(FAQ), 'faq'), 'faq.html', { ...PAGES['faq.html'], schema: [faqSchema(FAQ)] }));

// About Telah
save('author/telah.html', setHead(read('author/telah.html'), 'author/telah.html', { ...PAGES['author/telah.html'], schema: [{ '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: person() }] }));

// Journal index and recipe tag page
{
  let blog = read('blog.html');
  if (posts.length) blog = fill(blog, '<div class="journal-grid" id="blogGrid" aria-live="polite">', posts.map(post => journalCard(post, '')).join(''), 'posts');
  save('blog.html', setHead(blog, 'blog.html', { ...PAGES['blog.html'], schema: [{ '@context': 'https://schema.org', '@type': 'Blog', name: `${SITE.name} Journal`, author: { '@type': 'Person', name: SITE.founder }, blogPost: posts.map(post => ({ '@type': 'BlogPosting', headline: post.title, datePublished: post.publishedAt, mainEntityOfPage: post.canonicalUrl })) }] }));
  let recipes = read('blog/tag/recipes.html');
  const recipePosts = posts.filter(isRecipe);
  if (recipePosts.length) recipes = fill(recipes, '<div class="journal-grid" id="tagGrid" style="margin-top:5rem">', recipePosts.map(post => journalCard(post, '../../')).join(''), 'recipes');
  save('blog/tag/recipes.html', setHead(recipes, 'blog/tag/recipes.html', PAGES['blog/tag/recipes.html']));
}

// HTML sitemap: list every journal post.
if (posts.length) save('sitemap.html', fill(read('sitemap.html'), '<ul id="journalLinks">', posts.map(post => `<li><a href="./journal/${postSlug(post)}.html">${esc(post.title)}</a></li>`).join(''), 'journal'));

// Privacy and terms: pre-render the current policy text so it is readable
// without JavaScript; policy-page.js still refreshes it from the admin copy.
{
  const policyData = await getJSON('/api/site-policies');
  const policyMarkup = policy => {
    const blocks = String(policy.body || '').split(/\n\s*\n/).map(block => block.trim()).filter(Boolean).map(block => {
      const lines = block.split('\n').map(line => line.trim()).filter(Boolean);
      if (lines[0].startsWith('## ')) return `<h2>${esc(lines[0].slice(3))}</h2>${lines.slice(1).map(line => `<p>${esc(line)}</p>`).join('')}`;
      if (lines.every(line => line.startsWith('- '))) return `<ul>${lines.map(line => `<li>${esc(line.slice(2))}</li>`).join('')}</ul>`;
      return `<p>${esc(lines.join(' '))}</p>`;
    }).join('');
    const updated = policy.updatedAt ? new Date(policy.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) : '';
    return `<p class="policy-intro">${esc(policy.intro)}</p>${updated ? `<p class="policy-updated">Last updated ${esc(updated)}</p>` : ''}<div class="policy-body">${blocks}</div>`;
  };
  for (const slug of ['privacy', 'terms']) {
    const policy = policyData?.policies?.[slug];
    if (!policy?.body) continue;
    let html = read(`${slug}.html`).replace(/(<section id="policyPage" aria-live="polite">)(?!<!-- pre:policy -->)[\s\S]*?(<\/section>)/, '$1$2');
    save(`${slug}.html`, fill(html, '<section id="policyPage" aria-live="polite">', policyMarkup(policy), 'policy'));
  }
}

// Service pages (content/services.js) and the services overview list.
const serviceSchema = service => ({ '@context': 'https://schema.org', '@type': 'Service', name: service.longName, serviceType: service.longName, description: service.summary, provider: { '@type': 'ProfessionalService', name: SITE.name, address: { '@type': 'PostalAddress', addressLocality: SITE.locality, addressRegion: SITE.region, addressCountry: 'US' } } });
for (const [file, html] of buildServicePages(testimonials)) {
  const service = SERVICES.find(item => item.page === file);
  save(file, setHead(html, file, { ...PAGES[file], schema: [serviceSchema(service)], image: service.image }));
}
save('shop.html', fill(read('shop.html'), '<div class="service-list">', serviceListMarkup(), 'services'));
save('inquire.html', setHead(read('inquire.html'), 'inquire.html', PAGES['inquire.html']));

// Remaining configured pages: head only.
for (const file of ['shop.html', 'sitemap.html', 'privacy.html', 'terms.html', '404.html', 'admin.html']) save(file, setHead(read(file), file, PAGES[file]));

// Service-area pages
for (const name of readdirSync(join(root, 'locations')).filter(name => name.endsWith('.html'))) {
  const file = `locations/${name}`;
  let html = read(file);
  const slug = html.match(/data-location="([^"]+)"/)?.[1];
  if (!slug) continue;
  html = html.replace(/<main id="locationPage">[\s\S]*<\/main>/, `<main id="locationPage">${locationMarkup(slug).trim()}</main>`)
    .replace(/<script(?: defer)?(?: type="module")? src="\.\.\/scripts\/location\.js"><\/script>/, '<script type="module" src="../scripts/location.js"></script>');
  const [service] = locationSchema(slug);
  save(file, setHead(html, file, { schema: locationSchema(slug), image: service.image.replace(/^\//, '') }));
}

// locations.kml: every listed town from content/service-areas.js.
save('locations.kml', `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Healthier Chef service locations</name>
    <description>Towns listed by Healthier Chef, a private chef based in Troy, NY. Availability is confirmed with each inquiry.</description>
    <Style id="healthier-chef-location">
      <IconStyle><scale>1.1</scale><Icon><href>https://maps.google.com/mapfiles/kml/paddle/grn-blank.png</href></Icon></IconStyle>
    </Style>
${SERVICE_AREAS.map(area => `    <Placemark>
      <name>${esc(areaLabel(area))} — Healthier Chef</name>
      <description>Listed: ${esc(area.services.map(id => SERVICE_BY_ID[id].name.toLowerCase()).join(', '))}.</description>
      <styleUrl>#healthier-chef-location</styleUrl>
      <Point><coordinates>${area.lon},${area.lat},0</coordinates></Point>
    </Placemark>`).join('\n')}
  </Document>
</kml>
`);

// robots.txt, sitemap.xml, llms.txt
const indexable = ['index.html', 'inquire.html', ...SERVICES.map(service => service.page), 'faq.html', 'author/telah.html', 'blog.html', 'blog/tag/recipes.html', 'shop.html', 'sitemap.html', 'privacy.html', 'terms.html',
  ...readdirSync(join(root, 'locations')).filter(name => name.endsWith('.html')).map(name => `locations/${name}`)];
save('robots.txt', !SITE.origin ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /api/\nDisallow: /uploads/\nDisallow: /data/\nDisallow: /docs/\n${SITE.origin ? `\nSitemap: ${absolute('sitemap.xml')}\n` : ''}`);
if (SITE.origin) {
  save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map(file => `  <url><loc>${esc(pageUrl(file))}</loc><priority>${PAGES[file]?.priority || (file.startsWith('locations/') ? '0.7' : '0.5')}</priority></url>`).join('\n')}\n</urlset>\n`);
  save('geositemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:geo="http://www.google.com/geo/schemas/sitemap/1.0">\n  <url>\n    <loc>${esc(absolute('locations.kml'))}</loc>\n    <geo:geo><geo:format>kml</geo:format></geo:geo>\n  </url>\n</urlset>\n`);
}
else {
  // Staging: no approved public host, so advertise no URLs at all.
  const empty = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Staging build: no approved public host (SITE.origin in scripts/seo-config.mjs). -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n';
  save('sitemap.xml', empty);
  save('geositemap.xml', empty);
}
const link = (file, label) => `- [${label}](${pageUrl(file) || `/${file}`})`;
save('llms.txt', `# ${SITE.name}

> ${SITE.description}

${SITE.name} is run by ${SITE.founder}, based in ${SITE.locality}, ${SITE.region}. To ask about availability, use the inquiry page (${pageUrl('inquire.html') || '/inquire.html'})${SITE.telephone ? ` or call ${SITE.telephone}` : ''}.

## Services
${SITE.services.map(service => `- ${service}`).join('\n')}

${APPROVED.credentials ? `## Credentials\n${SITE.credentials.map(item => `- ${item}`).join('\n')}\n\n` : ''}## Service areas
${APPROVED.areaServed ? SITE.areaServed.join(', ') : `Based in ${SITE.locality}, ${SITE.region}. Listed towns and availability: see the FAQ; confirmed with each inquiry.`}

## Frequently asked questions
${FAQ.map(item => `### ${item.question}\n${item.answer}`).join('\n\n')}

## Pages
${link('index.html', 'Home: services, testimonials, featured recipe')}
${link('inquire.html', 'Start an inquiry')}
${SERVICES.map(service => link(service.page, service.longName)).join('\n')}
${link('faq.html', 'FAQ')}
${link('author/telah.html', `About ${SITE.founder}`)}
${link('blog.html', 'Journal: recipes and wellness writing')}
${readdirSync(join(root, 'locations')).filter(name => name.endsWith('.html')).map(name => link(`locations/${name}`, `Private chef in ${read(`locations/${name}`).match(/<h1>Private chef<br><em>in ([^<]+?)\.<\/em>/)?.[1] || name}`)).join('\n')}
`);

console.log(written.length ? `updated ${written.length} files:\n  ${written.join('\n  ')}` : 'everything already up to date');
