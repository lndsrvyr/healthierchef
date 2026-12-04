/**
 * The image library is deliberately data-driven. Public pages only know an
 * asset key and its local fallback; the admin page owns replacement UX while
 * this module owns URL safety, caching, and the API contract.
 */
export const ASSET_SLOTS = [
  { key: 'recipe1', label: 'Testimonial background image', usage: 'Homepage, journal, Troy, Great Barrington', fallback: 'assets/photos/recipe1.jpg' },
  { key: 'recipe2', label: 'Herbs / arrival image', usage: 'Homepage, journal, ingredient cards', fallback: 'assets/textures/recipe2.png' },
  { key: 'recipe3', label: 'Roots / philosophy image', usage: 'Homepage, ingredient cards, most location pages', fallback: 'assets/textures/recipe3.png' },
  { key: 'recipe4', label: 'Greens / cooking image', usage: 'Homepage, ingredient cards', fallback: 'assets/textures/recipe4.png' },
  { key: 'recipe5', label: 'Seasonal hero image', usage: 'Homepage, Saratoga Springs, Rhinebeck', fallback: 'assets/textures/hero-beets.jpg' },
  { key: 'journey_background', label: 'Journey / Chapter 03 background', usage: 'Homepage Chapter 03 journey section', fallback: 'assets/experiences/flower-to-table.webp' },
  { key: 'telah_portrait', label: 'Telah / portrait', usage: 'Homepage Chapter 06 introduction, Telah’s story', fallback: 'assets/telah/telah-portrait.jpg' },
  { key: 'service_meal_plans', label: 'Weekly meal plans / service image', usage: 'Homepage culinary experiences', fallback: 'assets/experiences/meal-plans.webp' },
  { key: 'service_flower_table', label: 'Flower-to-table / service image', usage: 'Homepage culinary experiences', fallback: 'assets/photos/service_flower_table.jpg' },
  { key: 'service_catering', label: 'Year-round catering / service image', usage: 'Homepage culinary experiences', fallback: 'assets/photos/service_catering.jpg' },
  { key: 'service_retreats', label: 'Retreats and classes / service image', usage: 'Homepage culinary experiences', fallback: 'assets/photos/service_retreats.jpg' },
  { key: 'logo', label: 'Brand logo', usage: 'Navigation and Explore page', fallback: 'assets/logo/logo.png' },
  { key: 'paper_texture', label: 'Paper texture', usage: 'Homepage grain overlay', fallback: 'assets/textures/paper_texture.png' },
  { key: 'location_albany_ny', label: 'Albany aerial hero', usage: 'Albany location page', fallback: 'assets/locations/location_albany_ny.webp' },
  { key: 'location_loudonville_ny', label: 'Loudonville aerial hero', usage: 'Loudonville location page', fallback: 'assets/locations/location_loudonville_ny.webp' },
  { key: 'location_colonie_ny', label: 'Colonie aerial hero', usage: 'Colonie location page', fallback: 'assets/locations/location_colonie_ny.webp' },
  { key: 'location_east_greenbush_ny', label: 'East Greenbush aerial hero', usage: 'East Greenbush location page', fallback: 'assets/locations/location_east_greenbush_ny.webp' },
  { key: 'location_country_knolls_ny', label: 'Country Knolls aerial hero', usage: 'Country Knolls location page', fallback: 'assets/locations/location_country_knolls_ny.webp' },
  { key: 'location_saratoga_springs_ny', label: 'Saratoga Springs aerial hero', usage: 'Saratoga Springs location page', fallback: 'assets/locations/location_saratoga_springs_ny.webp' },
  { key: 'location_niskayuna_ny', label: 'Niskayuna aerial hero', usage: 'Niskayuna location page', fallback: 'assets/locations/location_niskayuna_ny.webp' },
  { key: 'location_clifton_park_ny', label: 'Clifton Park aerial hero', usage: 'Clifton Park location page', fallback: 'assets/locations/location_clifton_park_ny.webp' },
  { key: 'location_bethlehem_ny', label: 'Bethlehem aerial hero', usage: 'Bethlehem location page', fallback: 'assets/locations/location_bethlehem_ny.webp' },
  { key: 'location_great_barrington_ma', label: 'Great Barrington aerial hero', usage: 'Great Barrington location page', fallback: 'assets/locations/location_great_barrington_ma.webp' },
  { key: 'location_manchester_vt', label: 'Manchester aerial hero', usage: 'Manchester location page', fallback: 'assets/locations/location_manchester_vt.webp' },
  { key: 'location_rhinebeck_ny', label: 'Rhinebeck aerial hero', usage: 'Rhinebeck location page', fallback: 'assets/locations/location_rhinebeck_ny.webp' },
  { key: 'location_schenectady_ny', label: 'Schenectady aerial hero', usage: 'Schenectady location page', fallback: 'assets/locations/location_schenectady_ny.webp' },
  { key: 'location_troy_ny', label: 'Troy aerial hero', usage: 'Troy location page', fallback: 'assets/locations/location_troy_ny.webp' },
  { key: 'location_lake_george_ny', label: 'Lake George aerial hero', usage: 'Lake George location page', fallback: 'assets/locations/location_lake_george_ny.webp' },
  { key: 'location_windham_ny', label: 'Windham aerial hero', usage: 'Windham location page', fallback: 'assets/locations/location_windham_ny.webp' },
  { key: 'location_catskills_ny', label: 'Catskills aerial hero', usage: 'Catskills location page', fallback: 'assets/locations/location_catskills_ny.webp' },
  { key: 'location_woodstock_ny', label: 'Woodstock aerial hero', usage: 'Woodstock location page', fallback: 'assets/locations/location_woodstock_ny.webp' }
];

export const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/avif';
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ASSET_KEYS = new Set(ASSET_SLOTS.map(slot => slot.key));

const PLATFORM_TIMEOUT_MS = 2500;
let imageMap = {};
let assetMap = {};
let libraryVersion = '';
let loadPromise;

function withTimeout(promise, ms = PLATFORM_TIMEOUT_MS) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Websim image sync timed out')), ms))
  ]);
}

function assetPath(key) {
  return `/api/site-images/${encodeURIComponent(key)}`;
}

function responseError(body, fallback) {
  return body && typeof body.error === 'string' ? body.error : fallback;
}

export function assetKeyFromPath(path = '') {
  const match = String(path).match(/(recipe[1-5]|service_[a-z0-9_]+|logo|paper_texture|location_[a-z0-9_]+)\.(?:png|jpe?g|webp|gif|avif)(?:[?#].*)?$/i);
  return match?.[1]?.toLowerCase() || '';
}

export function imageUrl(key, fallback) {
  const candidate = imageMap[key];
  if (typeof candidate !== 'string' || !candidate.trim()) return fallback;
  try {
    const parsed = new URL(candidate, document.baseURI);
    if (parsed.protocol !== 'https:') return fallback;
    return candidate;
  } catch {
    return fallback;
  }
}

export function imageUrlForPath(path) {
  const fallback = String(path || '');
  const key = assetKeyFromPath(fallback);
  const custom = imageUrl(key, fallback);
  if (custom !== fallback || !fallback || fallback.startsWith('/') || /^https?:\/\//i.test(fallback)) return custom;

  // JSON content stores asset paths relative to the published site root. A
  // nested HTML document otherwise resolves `assets/...` beneath its own
  // directory (for example `/blog/tag/assets/...`).
  if (typeof window === 'undefined') return custom;
  const pathname = window.location.pathname || '/';
  const segments = pathname.split('/').filter(Boolean);
  const directoryDepth = pathname.endsWith('/') ? segments.length : Math.max(0, segments.length - 1);
  return `${'../'.repeat(directoryDepth)}${fallback.replace(/^\.\//, '')}`;
}

export async function loadSiteImages() {
  if (loadPromise) return loadPromise;
  loadPromise = withTimeout(fetch('/api/site-images', { credentials: 'same-origin' }))
    .then(async response => {
      if (!response.ok) throw new Error(`Image library request failed (${response.status})`);
      const body = await response.json();
      imageMap = body.images && typeof body.images === 'object' && !Array.isArray(body.images) ? body.images : {};
      assetMap = body.assets && typeof body.assets === 'object' && !Array.isArray(body.assets) ? body.assets : {};
      libraryVersion = typeof body.version === 'string' ? body.version : '';
      return { images: imageMap, assets: assetMap, version: libraryVersion };
    })
    .catch(error => {
      // Image overrides are an enhancement. The checked-in fallbacks keep the
      // page useful when the API is unavailable or a visitor is offline.
      console.warn('[Healthier Chef images] using published fallbacks', error);
      loadPromise = undefined;
      return imageMap;
    });
  return loadPromise;
}

export async function applySiteImages(root = document) {
  await loadSiteImages();
  root.querySelectorAll('img[data-image-key]').forEach(image => {
    const fallback = image.dataset.fallbackSrc || image.getAttribute('src');
    if (fallback) {
      image.dataset.fallbackSrc = fallback;
      image.addEventListener('error', () => {
        if (image.getAttribute('src') !== fallback) image.setAttribute('src', fallback);
      }, { once: true });
    }
    const replacement = imageMap[image.dataset.imageKey];
    if (replacement) { image.removeAttribute('srcset'); image.src = imageUrl(image.dataset.imageKey, fallback); }
    const metadata = assetMap[image.dataset.imageKey];
    if (metadata?.altText) image.alt = metadata.altText;
    if (metadata?.title) image.title = metadata.title;
  });
  root.querySelectorAll('[data-image-placeholder-for]').forEach(placeholder => {
    const key = placeholder.dataset.imagePlaceholderFor;
    placeholder.classList.toggle('has-image', Boolean(imageMap[key]) || placeholder.hasAttribute('data-has-fallback'));
  });
  const texture = imageUrl('paper_texture', 'assets/textures/paper_texture.png');
  // url() inside a custom property resolves against the stylesheet that uses
  // it (styles/), so hand it an absolute URL.
  if (root.documentElement && texture) root.documentElement.style.setProperty('--paper-texture', 'url("' + new URL(texture, document.baseURI).href + '")');
}

export async function getImageAdmin() {
  const [sessionResponse, imageResponse] = await Promise.all([
    fetch('/api/admin-session', { credentials: 'same-origin' }),
    fetch('/api/site-images', { credentials: 'same-origin', cache: 'no-store' }),
  ]);
  if (sessionResponse.status === 401) throw new Error('Sign in to websim with an admin account to manage the site.');
  if (!sessionResponse.ok) throw new Error(`The admin service is unavailable right now (HTTP ${sessionResponse.status}).`);
  if (!imageResponse.ok) throw new Error(`The site image library is unavailable right now (HTTP ${imageResponse.status}).`);
  const session = await sessionResponse.json().catch(() => ({}));
  const body = await imageResponse.json().catch(() => ({}));
  if (!session.email || !body || typeof body !== 'object') throw new Error('The admin service returned an invalid response.');
  return {
    email: session.email,
    images: body.images && typeof body.images === 'object' ? body.images : {},
    assets: body.assets && typeof body.assets === 'object' ? body.assets : {},
    version: body.version || '',
    sync: body.sync && typeof body.sync === 'object' ? body.sync : {},
  };
}

async function imageSyncRequest(path, options = {}) {
  const response = await fetch(path, { credentials: 'same-origin', ...options });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(responseError(body, 'The image sync service is unavailable.'));
  return body;
}

export async function getImageSyncSettings() {
  return imageSyncRequest('/api/site-images/sheet');
}

export async function saveImageSyncSettings(sheetUrl) {
  return imageSyncRequest('/api/site-images/sheet', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sheetUrl }),
  });
}

export async function previewImageSheet() {
  return imageSyncRequest('/api/site-images/sheet/preview', { method: 'POST' });
}

export async function syncImageSheet() {
  const body = await imageSyncRequest('/api/site-images/sheet/sync', { method: 'POST' });
  imageMap = body.images && typeof body.images === 'object' ? body.images : imageMap;
  assetMap = body.assets && typeof body.assets === 'object' ? body.assets : assetMap;
  libraryVersion = body.version || libraryVersion;
  loadPromise = Promise.resolve({ images: imageMap, assets: assetMap, version: libraryVersion });
  return body;
}

export async function disconnectImageSheet() {
  const body = await imageSyncRequest('/api/site-images/sheet', { method: 'DELETE' });
  imageMap = body.images && typeof body.images === 'object' ? body.images : imageMap;
  assetMap = body.assets && typeof body.assets === 'object' ? body.assets : assetMap;
  libraryVersion = body.version || libraryVersion;
  loadPromise = Promise.resolve({ images: imageMap, assets: assetMap, version: libraryVersion });
  return body;
}

export async function downloadImageCatalog() {
  const response = await fetch('/api/site-images.csv', { credentials: 'same-origin' });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(responseError(body, 'The image CSV could not be downloaded.'));
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'healthier-chef-image-library.csv';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function startSiteImageSync(root = document) {
  const refresh = async () => {
    try {
      const response = await fetch('/api/site-images', { credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) return false;
      const body = await response.json();
      if (body.version && body.version === libraryVersion) return false;
      imageMap = body.images && typeof body.images === 'object' ? body.images : {};
      assetMap = body.assets && typeof body.assets === 'object' ? body.assets : {};
      libraryVersion = typeof body.version === 'string' ? body.version : libraryVersion;
      await applySiteImages(root);
      return true;
    } catch (error) {
      console.warn('[Healthier Chef images] background sync skipped', error);
      return false;
    }
  };
  const interval = window.setInterval(() => {
    if (document.visibilityState !== 'hidden') refresh();
  }, 60 * 1000);
  const onVisibility = () => { if (document.visibilityState === 'visible') refresh(); };
  document.addEventListener('visibilitychange', onVisibility);
  return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', onVisibility); };
}

export async function saveSiteImages(admin, images) {
  const response = await fetch('/api/site-images', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ images }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(responseError(body, 'The image library could not be saved.'));
  }
  const body = await response.json();
  imageMap = body.images && typeof body.images === 'object' ? body.images : images;
  loadPromise = Promise.resolve(imageMap);
}

export function getAssetSlot(key) {
  return ASSET_SLOTS.find(slot => slot.key === key) || null;
}

export function validateImageFile(file) {
  if (!file) return 'Choose an image file to continue.';
  if (!IMAGE_ACCEPT.split(',').includes(file.type)) return 'Use a PNG, JPEG, WebP, GIF, or AVIF image.';
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) return 'Images must be smaller than 5 MB.';
  return '';
}

export async function replaceSiteImage(key, file) {
  if (!ASSET_KEYS.has(key)) throw new Error('That image slot is not available.');
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);
  const response = await fetch(assetPath(key), {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'content-type': file.type },
    body: file,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(responseError(body, 'The image could not be published.'));
  if (body.url) imageMap = { ...imageMap, [key]: body.url };
  return body;
}

export async function restoreSiteImage(key) {
  if (!ASSET_KEYS.has(key)) throw new Error('That image slot is not available.');
  const response = await fetch(assetPath(key), { method: 'DELETE', credentials: 'same-origin' });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(responseError(body, 'The original image could not be restored.'));
  const nextImages = { ...imageMap };
  delete nextImages[key];
  imageMap = nextImages;
  return body;
}
