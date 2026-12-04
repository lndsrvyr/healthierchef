// Builds services/<id>.html and the service list on shop.html from
// content/services.js + content/service-areas.js. Called by build-seo.mjs
// (which then writes each page's <head> metadata); not run on its own.
import { SERVICES, inquiryHref } from '../content/services.js';
import { SERVICE_AREAS, areaLabel } from '../content/service-areas.js';
import { testimonialAttribution, testimonialExcerpt } from './testimonial-format.js';
import { CONNECT_HTML } from './seo-config.mjs';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&display=swap" rel="stylesheet">';
const DISCLAIMER = 'Healthier Chef shares food and wellness information for general education only. It is not medical advice and is not meant to diagnose, treat, or cure any condition.';

function splitTitle(name) {
  const words = name.split(' ');
  if (words.length < 2) return `${esc(name)}.`;
  return `${esc(words.slice(0, -1).join(' '))} <em>${esc(words[words.length - 1].toLowerCase())}.</em>`;
}

// 900px WebP variants of the service photos (assets/**/*-900.webp).
export const smallImage = path => path.replace(/\.(?:jpe?g|png|webp)$/i, '-900.webp');

export function pageShell({ prefix, title, description, bodyClass, current, main }) {
  const nav = [['shop.html', 'Services'], ['index.html#regions', 'Areas'], ['faq.html', 'FAQ'], ['blog.html', 'Journal']]
    .map(([href, label]) => `<a href="${prefix}${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <link rel="icon" href="${prefix}favicon.ico" sizes="any"><link rel="icon" type="image/png" href="${prefix}assets/icons/icon-192.png"><link rel="apple-touch-icon" href="${prefix}assets/icons/apple-touch-icon.png">
  ${FONTS}
  <link rel="stylesheet" href="${prefix}styles/globals.css"><link rel="stylesheet" href="${prefix}styles/site.css">
<!-- seo --><meta name="description" content="${esc(description)}"><!-- /seo --></head>
<body class="${bodyClass}">
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="page-header">
    <a class="wordmark" href="${prefix}index.html" aria-label="Healthier Chef home"><img class="wordmark-logo" src="${prefix}assets/logo/healthier-chef-wordmark-dark.png" alt="Healthier Chef" width="820" height="98"></a>
    <nav class="page-nav" aria-label="Primary">${nav}<a href="${prefix}inquire.html">Start an inquiry</a></nav>
  </header>
${main}
  <footer class="simple-footer"><nav aria-label="Footer"><a href="${prefix}index.html">Home</a><a href="${prefix}shop.html">Services</a><a href="${prefix}inquire.html">Start an inquiry</a><a href="${prefix}blog.html">Journal</a><a href="${prefix}author/telah.html">About Telah</a><a href="${prefix}faq.html">FAQ</a><a href="${prefix}sitemap.html">Sitemap</a><a href="${prefix}privacy.html">Privacy</a><a href="${prefix}terms.html">Terms</a></nav>${CONNECT_HTML}<p class="health-note">${DISCLAIMER}</p></footer>
  <script type="module" src="${prefix}scripts/public-images.js"></script>
</body>
</html>
`;
}

function kindWords(service, testimonials, prefix) {
  const picks = service.testimonials.map(name => testimonials.find(item => item.authorName === name)).filter(Boolean);
  if (!picks.length) return '';
  const cards = picks.map(item => {
    const { short, truncated } = testimonialExcerpt(item.quote);
    return `<article class="testimonial-card"><p class="quote-short">“${esc(short)}”</p><p class="testimonial-attribution">— ${esc(testimonialAttribution(item))}</p>${truncated ? `<details class="quote-full"><summary>Read the full note</summary><blockquote>“${esc(item.quote)}”</blockquote></details>` : ''}</article>`;
  }).join('');
  return `<section class="service-kind-words" aria-labelledby="kindWordsTitle"><h2 id="kindWordsTitle">Kind words</h2><div class="testimonial-grid">${cards}</div><p class="service-note"><a href="${prefix}index.html#testimonials">Read every client note</a></p></section>`;
}

export function servicePage(service, testimonials = []) {
  const prefix = '../';
  const areas = SERVICE_AREAS.filter(area => area.services.includes(service.id));
  const inquiry = inquiryHref(service.id, prefix);
  const main = `  <main class="service-page-main" id="main">
    <section class="service-hero" aria-labelledby="serviceTitle">
      <div>
        <p class="eyebrow">${esc(service.eyebrow)}</p>
        <h1 id="serviceTitle">${splitTitle(service.name)}</h1>
        <p>${esc(service.summary)}</p>
        <div class="service-actions"><a class="button button-dark" href="${inquiry}" data-inquiry-cta="${service.id}">${esc(service.cta)} <span aria-hidden="true">↗</span></a><a class="text-link" href="#process">How it works <span aria-hidden="true">↓</span></a></div>
      </div>
      <img data-image-key="${esc(service.imageKey)}" src="${prefix}${esc(smallImage(service.image))}" srcset="${prefix}${esc(smallImage(service.image))} 900w, ${prefix}${esc(service.image)} 1350w" sizes="(max-width: 800px) 92vw, 45vw" alt="${esc(service.alt)}" width="900" height="1200" fetchpriority="high">
    </section>
    <div class="service-sections">
      <section aria-labelledby="includedTitle"><h2 id="includedTitle">What’s included</h2><ul>${service.included.map(item => `<li>${esc(item)}</li>`).join('')}</ul></section>
      <section aria-labelledby="whoTitle"><h2 id="whoTitle">Who it’s for</h2><p>${esc(service.whoFor)}</p></section>
      ${service.details ? `<section aria-labelledby="detailsTitle"><h2 id="detailsTitle">About the cooking</h2><p>${esc(service.details)}</p></section>` : ''}
      <section aria-labelledby="logisticsTitle"><h2 id="logisticsTitle">Logistics</h2><ul>${service.logistics.map(item => `<li>${esc(item)}</li>`).join('')}</ul></section>
      <section aria-labelledby="quoteTitle"><h2 id="quoteTitle">How a quote works</h2><p>${esc(service.quote)}</p></section>
    </div>
    <section class="service-process" id="process" aria-labelledby="processTitle"><h2 id="processTitle">From first note to the table</h2><ol class="process-steps">${service.process.map(([step, text]) => `<li><b>${esc(step)}</b><p>${esc(text)}</p></li>`).join('')}</ol></section>
    <section class="service-areas" id="areas" aria-labelledby="areasTitle"><h2 id="areasTitle">Where it’s listed</h2>${areas.length ? `<ul class="area-list">${areas.map(area => `<li><a href="${prefix}locations/${area.slug}.html">${esc(areaLabel(area))}</a></li>`).join('')}</ul>` : ''}<p class="service-note">Availability is confirmed with each inquiry. Somewhere else? <a href="${inquiry}">Ask about coverage</a>.</p></section>
    ${kindWords(service, testimonials, prefix)}
    <section class="service-cta" aria-labelledby="ctaTitle"><p class="eyebrow">${esc(service.name)}</p><h2 id="ctaTitle">Ask about <em>availability.</em></h2><p>Share your town and dates. Telah replies by email with next steps and a quote.</p><a class="button button-light" href="${inquiry}">${esc(service.cta)} <span aria-hidden="true">↗</span></a></section>
  </main>`;
  return pageShell({ prefix, title: `${service.longName} | Healthier Chef`, description: `${service.summary} ${areas.length ? `Listed for ${areas.slice(0, 4).map(areaLabel).join(', ')}${areas.length > 4 ? ' and more' : ''}.` : ''}`.trim(), bodyClass: 'service-page', current: '', main });
}

export function serviceListMarkup() {
  return SERVICES.map(service => `<article class="service-row" id="${service.id}"><img data-image-key="${esc(service.imageKey)}" src="${esc(smallImage(service.image))}" alt="${esc(service.alt)}" loading="lazy"><div><span class="eyebrow">${esc(service.eyebrow)}</span><h2>${esc(service.longName)}</h2><p>${esc(service.summary)}</p><p class="service-for"><b>Who it’s for</b> ${esc(service.whoFor)}</p><div class="service-row-actions"><a class="button button-dark" href="${inquiryHref(service.id)}">${esc(service.cta)} <span aria-hidden="true">↗</span></a><a class="text-link" href="${esc(service.page)}">What’s included <span aria-hidden="true">↗</span></a></div></div></article>`).join('');
}

export function buildServicePages(testimonials = []) {
  return SERVICES.map(service => [service.page, servicePage(service, testimonials)]);
}
