import { applySiteImages, loadSiteImages, startSiteImageSync } from './site-images.js';
import { heroFor, locationMarkup, locationSchema } from './location-content.js';

const slug = document.body.dataset.location;

async function renderLocation() {
  const root = document.querySelector('#locationPage');
  if (!root) throw new Error('Location page mount is missing');
  await loadSiteImages();
  const { heroKey, heroFallback } = heroFor(slug);
  // Pages ship pre-rendered; render here only if the static copy is missing.
  if (!root.querySelector('[data-location-image]')) root.innerHTML = locationMarkup(slug);
  const heroImage = root.querySelector('[data-location-image]');
  if (heroImage) {
    heroImage.dataset.imageKey = heroKey;
    await applySiteImages(root);
    startSiteImageSync(root);
  }
  heroImage?.addEventListener('error', () => { if (heroImage.getAttribute('src') !== heroFallback) heroImage.setAttribute('src', heroFallback); }, { once: true });
  if (!document.head.querySelector('script[type="application/ld+json"]')) {
    const script = document.createElement('script'); script.type = 'application/ld+json'; script.textContent = JSON.stringify(locationSchema(slug)); document.head.appendChild(script);
  }
  const setMeta = (selector, attributes) => { let meta = document.head.querySelector(selector); if (!meta) { meta = document.createElement('meta'); document.head.appendChild(meta); } Object.entries(attributes).forEach(([key, value]) => meta.setAttribute(key, value)); };
  setMeta('meta[name="geo.country"]', { name: 'geo.country', content: 'US' });
  setMeta('meta[property="og:locale"]', { property: 'og:locale', content: 'en_US' });
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await renderLocation();
  } catch (error) {
    const root = document.querySelector('#locationPage');
    try {
      const { showFatalError } = await import('./runtime-diagnostics.js');
      showFatalError(error, { stage: 'location-render', container: root });
    } catch (diagnosticError) {
      console.error('[Healthier Chef location] unrecoverable render error', error, diagnosticError);
      if (root) root.innerHTML = '<section class="runtime-error-screen"><div class="runtime-error-card"><p class="eyebrow">Healthier Chef / recovery</p><h1>The application could not finish loading.</h1><p><a href="../index.html">Return home</a> or reload this page.</p></div></section>';
    }
  }
});
