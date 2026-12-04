const BUILD_VERSION = 'public-repair-2026-08-05';
const START_TIME = Date.now();
let bootComplete = false;
let installed = false;

function getReferenceId() {
  try {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
    // Fall through to a non-sensitive, best-effort identifier.
  }
  return `telah-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function getRoute() {
  if (typeof window === 'undefined') return 'unknown';
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}

function getOnlineState() {
  return typeof navigator === 'undefined' || typeof navigator.onLine !== 'boolean' ? 'unknown' : navigator.onLine ? 'online' : 'offline';
}

function safeErrorMessage(error) {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string') return error;
  return 'Unknown runtime error';
}

function isOptionalPlatformError(error) {
  return /window\.websim is unavailable|no websim host frame/i.test(safeErrorMessage(error));
}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
}

export function getBuildVersion() {
  return BUILD_VERSION;
}

export function logRuntimeError(stage, error) {
  const reference = getReferenceId();
  console.error(`[Healthier Chef ${stage}] ${reference}`, error);
  return reference;
}

export function safeStorageSet(key, value) {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.warn('[Healthier Chef storage] local preference unavailable', error);
    return false;
  }
}

export function safeResetLocalState() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem('telah_newsletter');
  } catch (error) {
    console.warn('[Healthier Chef storage] local reset unavailable', error);
  }
}

export async function fetchJSON(url, { timeout = 10000, ...options } = {}) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeout) : null;
  try {
    const response = await fetch(url, { ...options, ...(controller ? { signal: controller.signal } : {}) });
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();
    if (!contentType.includes('json') && !text.trim().startsWith('{') && !text.trim().startsWith('[')) throw new Error('Expected JSON data');
    return JSON.parse(text);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function recoveryMarkup(error, stage = 'startup') {
  const reference = logRuntimeError(stage, error);
  const details = `${safeErrorMessage(error)}\nStage: ${stage}\nRoute: ${getRoute()}`;
  return `<section class="runtime-error-screen" role="alert" aria-labelledby="runtimeErrorTitle">
    <div class="runtime-error-card">
      <p class="eyebrow">Healthier Chef / recovery</p>
      <h1 id="runtimeErrorTitle">The application could not finish loading.</h1>
      <p>Try again, or return to the beginning while we restore this page.</p>
      <div class="runtime-error-actions">
        <button class="button button-light" type="button" data-runtime-retry>Try again <span>↻</span></button>
        <a class="button button-dark" href="/index.html">Return home <span>↗</span></a>
        <button class="text-link" type="button" data-runtime-reset>Reset local state</button>
        <button class="text-link" type="button" data-runtime-copy>Copy diagnostic details</button>
      </div>
      <div class="runtime-error-meta"><span>Reference <b>${escapeHTML(reference)}</b></span><span>Route <b>${escapeHTML(getRoute())}</b></span><span>Build <b>${BUILD_VERSION}</b></span><span>Status <b>${getOnlineState()}</b></span></div>
      <details><summary>Technical details</summary><pre>${escapeHTML(details)}</pre></details>
    </div>
  </section>`;
}

export function showFatalError(error, { stage = 'startup', container = null } = {}) {
  const target = container || document.body;
  if (!target) return;
  if (container) {
    target.innerHTML = recoveryMarkup(error, stage);
  } else {
    const existing = document.querySelector('.runtime-error-screen');
    if (existing) existing.remove();
    target.insertAdjacentHTML('beforeend', recoveryMarkup(error, stage));
  }
  const screen = container?.querySelector('.runtime-error-screen') || document.querySelector('.runtime-error-screen');
  screen?.querySelector('[data-runtime-retry]')?.addEventListener('click', () => window.location.reload());
  screen?.querySelector('[data-runtime-reset]')?.addEventListener('click', () => {
    safeResetLocalState();
    screen.querySelector('[data-runtime-reset]').textContent = 'Local preferences reset';
  });
  screen?.querySelector('[data-runtime-copy]')?.addEventListener('click', async event => {
    const text = `Healthier Chef diagnostic\nBuild: ${BUILD_VERSION}\nRoute: ${getRoute()}\nStatus: ${getOnlineState()}\nStage: ${stage}\nError: ${safeErrorMessage(error)}`;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      event.currentTarget.textContent = 'Diagnostic details copied';
    } catch {
      event.currentTarget.textContent = 'Copy unavailable';
    }
  });
}

export function installGlobalDiagnostics() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  window.addEventListener('error', event => {
    if (isOptionalPlatformError(event.error)) {
      // The preview runtime can emit this outside a Websim host frame. It is
      // unrelated to the static page and should not become a browser-level
      // error signal for the app.
      event.preventDefault();
      return;
    }
    if (bootComplete || !event.error) return;
    showFatalError(event.error, { stage: 'global-error' });
  });
  window.addEventListener('unhandledrejection', event => {
    if (isOptionalPlatformError(event.reason)) {
      // Avoid leaving a noisy unhandled rejection in direct preview URLs.
      // Optional platform integrations must never block the static shell.
      event.preventDefault();
      return;
    }
    if (bootComplete) return;
    showFatalError(event.reason, { stage: 'unhandled-promise' });
  });
}

export function markBootComplete() {
  bootComplete = true;
  if (typeof document !== 'undefined') document.documentElement.dataset.telahBoot = 'ready';
}

export function getBootDuration() {
  return Date.now() - START_TIME;
}
