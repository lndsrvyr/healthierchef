import { imageUrlForPath, loadSiteImages } from './assets.js';
import { fetchJSON } from './runtime-diagnostics.js';

const esc = value => String(value || '').replace(/[&<>]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[character]));
const grid = document.querySelector('#tagGrid');

async function start() {
  try {
    if (!grid) throw new Error('Recipe grid mount is missing');
    // build-seo.mjs pre-renders the live recipe posts; keep them.
    if (grid.querySelector('.journal-card')) return;
    await loadSiteImages();
    const posts = await fetchJSON('../../content/blog.json', { timeout: 10000 });
    if (!Array.isArray(posts)) throw new Error('Recipe data was not an array');
    grid.innerHTML = posts.map(post => `<a class="journal-card reveal in-view" href="../../blog.html"><div class="journal-card-image"><img src="${imageUrlForPath(post.image)}" alt="${esc(post.title)}"></div><div class="journal-card-body"><span class="eyebrow">Recipe / ${esc(post.date)}</span><h2>${esc(post.title)}</h2><p>${esc(post.excerpt)}</p></div></a>`).join('');
    grid.querySelectorAll('img').forEach(image => image.addEventListener('error', () => { if (!image.src.endsWith('/assets/photos/recipe1.jpg')) image.src = '../../assets/photos/recipe1.jpg'; }, { once: true }));
  } catch (error) {
    console.warn('[Healthier Chef recipes] initial load failed', error);
    if (grid) grid.innerHTML = '<p class="empty-state">Recipes are taking a quiet moment. Please return to the journal and try again.</p>';
  }
}

start().catch(error => console.error(error));
