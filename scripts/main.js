import { imageUrlForPath, loadSiteImages } from './assets.js';
import { applySiteImages, assetKeyFromPath, startSiteImageSync } from './site-images.js';
import { installGlobalDiagnostics, markBootComplete, safeStorageSet, showFatalError } from './runtime-diagnostics.js';
import { formatJournalDate, journalType, loadJournalPosts } from './journal-data.js';
import { loadExperiences } from './experience-data.js';
import { SERVICE_AREAS } from '../content/service-areas.js';
import { SERVICES, SERVICE_BY_ID } from '../content/services.js';
import { areaLabel, describeCoverage, lookupCoverage } from './coverage.js';

const DB_NAME = 'telah-wellness';
const DB_VERSION = 1;

// Areas come from the one shared list (content/service-areas.js). The map
// and picker buttons carry the town name in data-region.
const regions = Object.fromEntries(SERVICE_AREAS.map(area => [area.city, area]));
const EXPERIENCE_TO_SERVICE = { 'weekly-meal-plans': 'weekly-meals', 'flower-to-table': 'private-dinners', 'year-round-catering': 'catering', 'retreats-classes': 'retreats-classes' };

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function escapeHTML(value = '') {
  return String(value).replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return resolve(null);
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      ['bookings', 'blogPosts', 'journalEntries', 'preferences', 'offlineQueue'].forEach(store => {
        if (!db.objectStoreNames.contains(store)) db.createObjectStore(store, { keyPath: 'id', autoIncrement: true });
      });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function persist(storeName, value) {
  try {
    const db = await openDatabase();
    if (db) await new Promise((resolve, reject) => { const tx = db.transaction(storeName, 'readwrite'); const store = tx.objectStore(storeName); const record = storeName === 'blogPosts' && !value.id ? { ...value, id: value.bloggerId || value.slug || value.title } : value; storeName === 'blogPosts' ? store.put(record) : store.add(record); tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); });
  } catch (error) { console.warn('Offline persistence unavailable', error); }
}

function trapFocus(modal) {
  const focusable = $$('button, input, select, textarea, a[href]', modal).filter(node => !node.disabled && node.offsetParent !== null);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const handler = event => {
    if (event.key === 'Escape') { closeModal(modal); return; }
    if (event.key !== 'Tab') return;
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };
  modal._focusHandler = handler;
  document.addEventListener('keydown', handler);
  first?.focus();
}

function openModal(modal) {
  if (!modal) return;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
  modal._previousFocus = document.activeElement;
  trapFocus(modal);
}

function closeModal(modal) {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
  if (modal._focusHandler) document.removeEventListener('keydown', modal._focusHandler);
  modal._previousFocus?.focus?.();
}

async function clearLegacyServiceWorkerState() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    const legacyRegistrations = registrations.filter(registration => {
      const scriptUrl = registration.active?.scriptURL || registration.waiting?.scriptURL || registration.installing?.scriptURL || '';
      return /\/(?:src\/)?sw\.js(?:[?#]|$)/.test(scriptUrl);
    });
    if (!legacyRegistrations.length) return;

    await Promise.all(legacyRegistrations.map(registration => registration.unregister()));
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.filter(name => name.startsWith('telah-shell-')).map(name => caches.delete(name)));
    }

    // A page controlled by the old worker needs one reload before its
    // resources are requested outside that worker's fetch handler.
    let canReload = false;
    try {
      canReload = Boolean(navigator.serviceWorker.controller) && !sessionStorage.getItem('telah-sw-cleaned');
      if (canReload) sessionStorage.setItem('telah-sw-cleaned', '1');
    } catch {
      canReload = Boolean(navigator.serviceWorker.controller);
    }
    if (canReload) window.location.reload();
  } catch (error) {
    console.warn('[Healthier Chef service worker] stale cache cleanup skipped', error);
  }
}

function setupNavigation() {
  const header = $('#siteHeader');
  const menu = $('#siteMenu');
  const toggle = $('#menuToggle');
  const close = $('#menuClose');
  if (!header || !menu || !toggle || !close) return;
  const setMenu = isOpen => {
    menu.classList.toggle('is-open', isOpen);
    menu.setAttribute('aria-hidden', String(!isOpen));
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('is-locked', isOpen);
    (isOpen ? close : toggle).focus();
  };
  toggle.addEventListener('click', () => setMenu(true));
  close.addEventListener('click', () => setMenu(false));
  $$('.menu-links a, .menu-foot a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  const parallaxQuery = matchMedia('(min-width: 801px) and (prefers-reduced-motion: no-preference)');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 30);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    $('#scrollProgress').style.width = `${max ? (window.scrollY / max) * 100 : 0}%`;
    const mobileBook = $('#mobileBook');
    if (mobileBook) {
      const booking = $('#booking')?.getBoundingClientRect();
      const show = window.scrollY > window.innerHeight * .8 && !(booking && booking.top < window.innerHeight && booking.bottom > 0);
      mobileBook.classList.toggle('is-visible', show);
      mobileBook.setAttribute('aria-hidden', String(!show));
      mobileBook.tabIndex = show ? 0 : -1;
    }
    if (!parallaxQuery.matches) return;
    $$('.media-layer[data-parallax]').forEach(layer => { const bounds = layer.parentElement.getBoundingClientRect(); const amount = Number(layer.dataset.parallax || 0); layer.style.transform = `scale(1.05) translateY(${Math.max(-28, Math.min(28, -bounds.top * amount))}px)`; });
  }, { passive: true });
}

// Visitors never see admin controls. The profile button only appears for a
// websim account the backend recognizes as an admin, and goes straight to
// the dashboard (websim identity is the only sign-in).
async function setupAdminNavigation() {
  const profile = $('#profileButton');
  if (!profile) return;
  if (new URLSearchParams(location.search).get('admin') === 'inquiries') {
    location.replace('admin.html#inquiryAdminTitle');
    return;
  }
  const response = await fetch('/api/admin-eligibility', { credentials: 'same-origin' }).catch(() => null);
  if (!response?.ok) return;
  profile.hidden = false;
  profile.addEventListener('click', () => { location.href = 'admin.html'; });
}

function setupReveals() {
  const revealNodes = $$('.reveal');
  document.documentElement.classList.add('motion-enabled');
  if (!('IntersectionObserver' in window)) {
    revealNodes.forEach(node => node.classList.add('in-view'));
    return;
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); }
  }), { threshold: .16 });
  revealNodes.forEach(node => observer.observe(node));
}

// Service cards keep the admin-editable name and summary (site_experiences)
// but always open the service's own page, in the catalog's order. Season
// labels are not shown: every service runs year-round.
function renderExperiences(items) {
  const grid = $('#experienceGrid');
  if (!grid) return;
  const bySlug = new Map(items.map(item => [EXPERIENCE_TO_SERVICE[item.slug] || item.slug, item]));
  grid.innerHTML = SERVICES.map((service, index) => {
    const item = bySlug.get(service.id) || {};
    const name = item.name || service.longName;
    const imagePath = item.image && item.image !== service.image ? item.image : service.image.replace(/\.(?:jpe?g|png|webp)$/i, '-900.webp');
    return `<a class="experience-tile reveal${index === 0 ? ' is-lead' : ''}" href="${escapeHTML(service.page)}" data-slug="${escapeHTML(item.slug || service.id)}" data-service="${escapeHTML(service.id)}"><img data-image-key="${escapeHTML(item.imageKey || service.imageKey || assetKeyFromPath(imagePath))}" src="${imageUrlForPath(imagePath)}" alt="${escapeHTML(item.alt || service.alt)}" loading="lazy"><span class="experience-tile-content"><span>${escapeHTML(service.eyebrow)}</span><h3>${escapeHTML(name)}</h3><small>${escapeHTML(item.shortDescription || service.summary)}</small><b>See what’s included <span aria-hidden="true">↗</span></b></span></a>`;
  }).join('');
  applySiteImages(grid);
  setupReveals();
}

function regionLink(slug) { return `locations/${slug}.html`; }

function setupRegions() {
  const setRegion = name => {
    const region = regions[name]; if (!region) return;
    $$('.map-node').forEach(node => {
      const isActive = node.dataset.region === name;
      node.classList.toggle('is-active', isActive);
      node.setAttribute('aria-pressed', String(isActive));
    });
    $$('.region-picker-button').forEach(button => {
      const isActive = button.dataset.region === name;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
    $('#regionName').textContent = areaLabel(region);
    $('#regionCopy').textContent = region.copy;
    $('#regionServices').replaceChildren(...region.services.map(id => Object.assign(document.createElement('li'), { textContent: SERVICE_BY_ID[id]?.name || id })));
    const inquiry = $('#regionInquiry');
    inquiry.href = `inquire.html?area=${encodeURIComponent(region.slug)}&from=areas`;
    inquiry.firstChild.textContent = `Ask about ${region.city.replace(/^The /, 'the ')} `;
    const link = $('#regionLink');
    link.href = regionLink(region.slug);
    link.firstChild.textContent = `About ${region.city.replace(/^The /, 'the ')} `;
  };
  // The map is decorative for keyboard and screen-reader users: the picker
  // list below it holds the same towns as real buttons.
  $('.map-panel')?.setAttribute('aria-hidden', 'true');
  $$('.map-node').forEach(node => {
    node.tabIndex = -1;
    node.addEventListener('click', () => setRegion(node.dataset.region));
  });
  $$('.region-picker-button').forEach(button => button.addEventListener('click', () => setRegion(button.dataset.region)));

  const result = $('#areaResult');
  $('#areaCheck')?.addEventListener('submit', async event => {
    event.preventDefault();
    const query = $('#areaQuery').value.trim();
    if (!query) { result.textContent = 'Enter a town or a 5-digit ZIP code.'; return; }
    result.textContent = 'Checking…';
    const found = await lookupCoverage(query);
    result.replaceChildren(document.createTextNode(`${describeCoverage(found)} `));
    if (found.kind === 'area') setRegion(found.area.city);
    if (found.kind === 'nearest') setRegion(found.nearest.city);
    if (found.kind !== 'error') {
      const params = new URLSearchParams({ from: 'area-check' });
      if (found.kind === 'area') params.set('area', found.area.slug);
      const ask = Object.assign(document.createElement('a'), { href: `inquire.html?${params}`, textContent: found.kind === 'area' ? 'Start an inquiry' : 'Ask about coverage' });
      result.append(ask);
    }
  });

  $('#locateButton').addEventListener('click', () => {
    const status = $('#geoStatus');
    if (!navigator.geolocation) { status.textContent = 'Location access isn’t available here. Enter your town or ZIP instead.'; return; }
    status.textContent = 'Finding the nearest listed town…';
    navigator.geolocation.getCurrentPosition(position => {
      const nearest = Object.values(regions).map(area => ({ area, distance: haversine(position.coords.latitude, position.coords.longitude, area.lat, area.lon) })).sort((a, b) => a.distance - b.distance)[0];
      setRegion(nearest.area.city);
      status.textContent = `The nearest listed town is ${areaLabel(nearest.area)}, about ${Math.round(nearest.distance)} miles away.`;
    }, () => { status.textContent = 'Location wasn’t shared. Enter your town or ZIP instead.'; }, { enableHighAccuracy: false, timeout: 8000 });
  });
  setRegion('Troy');
  function haversine(lat1, lon1, lat2, lon2) { const radius = 3958.8; const dLat = (lat2 - lat1) * Math.PI / 180; const dLon = (lon2 - lon1) * Math.PI / 180; const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2; return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); }
}

function blogCard(post, index) {
  const type = journalType(post, index);
  const label = type === 'recipe' ? 'Recipe' : 'Wellness';
  const imagePath = post.image || 'assets/photos/recipe1.jpg';
  const imageKey = assetKeyFromPath(imagePath);
  return `<a class="journal-card reveal" href="blog.html" data-type="${type}" data-search="${escapeHTML(`${post.title} ${post.excerpt} ${(post.tags || []).join(' ')}`.toLowerCase())}"><div class="journal-card-image"><img ${imageKey ? `data-image-key="${imageKey}"` : ''} src="${imageUrlForPath(imagePath)}" alt="${escapeHTML(post.title)}" loading="lazy"></div><div class="journal-card-body"><span class="eyebrow">${label} / ${escapeHTML(formatJournalDate(post.date))}</span><h3>${escapeHTML(post.title)}</h3><p>${escapeHTML(post.excerpt || '')}</p></div></a>`;
}

function newestFirst(posts) {
  return [...posts].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
}

async function setupJournal() {
  let posts = [];
  let sourceUnavailable = false;
  try {
    const journal = await loadJournalPosts({ limit: 50 });
    posts = newestFirst(journal.posts);
  } catch (error) {
    sourceUnavailable = true;
    console.warn('[Healthier Chef journal] published journal data unavailable', error);
  }
  const render = (query = '', filter = 'all') => {
    const normalized = query.toLowerCase().trim();
    const result = posts.filter((post, index) => { const type = journalType(post, index); return (filter === 'all' || type === filter) && (!normalized || `${post.title} ${post.excerpt} ${(post.tags || []).join(' ')}`.toLowerCase().includes(normalized)); }).slice(0, 3);
    $('#journalGrid').innerHTML = result.length ? result.map((post, index) => blogCard(post, index)).join('') : `<p class="empty-state">${sourceUnavailable ? 'The journal is taking a quiet moment. Please try again later.' : 'Nothing found in this season yet.'}</p>`;
    setupReveals();
  };
  render();
  $('#journalSearch').addEventListener('input', event => render(event.target.value, $('.filter-pill.is-active').dataset.filter));
  $$('.filter-pill').forEach(button => button.addEventListener('click', () => { $$('.filter-pill').forEach(item => item.classList.remove('is-active')); button.classList.add('is-active'); render($('#journalSearch').value, button.dataset.filter); }));
  posts.forEach(post => persist('blogPosts', { ...post, importedAt: new Date().toISOString(), syncStatus: 'blogger' }));
  window.setInterval(async () => {
    if (document.visibilityState === 'hidden') return;
    try {
      const latest = await loadJournalPosts({ limit: 50 });
      if (latest.posts[0]?.id !== posts[0]?.id || latest.posts[0]?.updatedDate !== posts[0]?.updatedDate) {
        posts = newestFirst(latest.posts);
        render($('#journalSearch').value, $('.filter-pill.is-active').dataset.filter);
      }
    } catch (error) {
      console.warn('[Healthier Chef journal] background Blogger refresh skipped', error);
    }
  }, 5 * 60 * 1000);
}

const INQUIRY_QUEUE_KEY = 'telah_inquiry_queue';

function readInquiryQueue() {
  try { return JSON.parse(localStorage.getItem(INQUIRY_QUEUE_KEY) || '[]'); } catch { return []; }
}

function writeInquiryQueue(queue) {
  safeStorageSet(INQUIRY_QUEUE_KEY, JSON.stringify(queue.slice(-20)));
}

// Resolves on success; rejects with `retryable` set when the network or the
// server failed (worth queueing), and unset when the input was rejected.
async function sendInquiry(payload) {
  let response;
  try {
    response = await fetch('/api/inquiries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
  } catch (error) {
    throw Object.assign(new Error('You appear to be offline.'), { retryable: true });
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(body.error || `HTTP ${response.status}`), { retryable: response.status >= 500 });
  return body;
}

async function flushInquiryQueue() {
  const queue = readInquiryQueue();
  if (!queue.length || !navigator.onLine) return;
  const remaining = [];
  for (const payload of queue) {
    try { await sendInquiry(payload); }
    catch (error) { if (error.retryable) remaining.push(payload); else console.warn('[Healthier Chef] dropped a queued inquiry the server could not accept'); }
  }
  writeInquiryQueue(remaining);
}

// The homepage no longer has its own form: every inquiry action links to
// inquire.html. Earlier versions queued failed inquiries in localStorage and
// told the visitor they would be sent later; keep that promise here.
function setupLegacyQueue() {
  window.addEventListener('online', () => flushInquiryQueue());
  flushInquiryQueue();
}

function setupModals() {
  $$('[data-open-story]').forEach(button => button.addEventListener('click', () => openModal($('#storyModal'))));
  $$('#storyModal [data-close-modal]').forEach(button => button.addEventListener('click', () => closeModal(button.closest('.modal-shell'))));
}

installGlobalDiagnostics();

async function bootHomepage() {
  const runEnhancement = async (stage, task) => {
    try { await task(); }
    catch (error) { console.warn(`[Healthier Chef ${stage}] enhancement skipped`, error); }
  };

  await runEnhancement('service-worker-cleanup', clearLegacyServiceWorkerState);
  await runEnhancement('site-image-library', async () => { await loadSiteImages(); await applySiteImages(); startSiteImageSync(); });
  await runEnhancement('navigation', () => setupNavigation());
  await runEnhancement('admin-navigation', () => setupAdminNavigation());
  await runEnhancement('reveal-motion', () => setupReveals());
  await runEnhancement('experiences', async () => renderExperiences(await loadExperiences()));
  await runEnhancement('regions', () => setupRegions());
  await runEnhancement('modals', () => setupModals());
  await runEnhancement('legacy-inquiry-queue', () => setupLegacyQueue());
  await runEnhancement('journal', () => setupJournal());
  markBootComplete();
}

document.addEventListener('DOMContentLoaded', () => {
  bootHomepage().catch(error => showFatalError(error, { stage: 'homepage-boot' }));
});
