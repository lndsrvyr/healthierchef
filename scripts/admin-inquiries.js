// Admin inbox for inquiries, with per-inquiry delivery status and retry, and
// the email delivery settings. Server: /api/admin-inquiries, /api/admin-delivery.
const list = document.querySelector('#inquiryList');
const status = document.querySelector('#inquiryStatus');
const notifyButton = document.querySelector('#inquiryNotify');
const filters = [...document.querySelectorAll('[data-inquiry-filter]')];
const deliveryForm = document.querySelector('#deliveryForm');
const deliveryStatus = document.querySelector('#deliveryStatus');

let inquiries = [];
let filter = new URLSearchParams(location.search).get('filter') || 'open';

const CHANNEL_LABELS = {
  sent: 'sent', failed: 'failed', pending: 'pending', not_configured: 'not set up', not_subscribed: 'no one subscribed', unavailable: 'unavailable',
};

function node(tag, props = {}, children = []) {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children.filter(Boolean));
  return element;
}

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle('is-error', isError);
}

function visible(item) {
  if (filter === 'newsletter') return item.kind === 'newsletter';
  if (item.kind === 'newsletter') return false;
  if (filter === 'test') return item.test;
  if (item.test) return false;
  if (filter === 'attention') return item.delivery && item.delivery.state !== 'delivered' && item.status !== 'archived';
  return filter === 'archived' ? item.status === 'archived' : item.status !== 'archived';
}

async function request(url, options = {}) {
  const response = await fetch(url, { cache: 'no-store', ...options, headers: { 'content-type': 'application/json', ...(options.headers || {}) } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || body.result?.error || `HTTP ${response.status}`);
  return body;
}

async function setInquiryStatus(item, next) {
  await request(`/api/admin-inquiries/${encodeURIComponent(item.id)}`, { method: 'PATCH', body: JSON.stringify({ status: next }) });
  item.status = next;
  render();
}

function deliveryLine(item) {
  const delivery = item.delivery;
  if (!delivery) return null;
  const summary = delivery.state === 'delivered' ? 'Delivered' : delivery.state === 'retrying' ? `Retrying (next ${new Date(delivery.nextAttemptAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })})` : 'Not delivered: check the inbox here';
  return node('p', { className: `delivery-line is-${delivery.state}`, textContent: `${summary} · websim notification ${CHANNEL_LABELS[delivery.notification] || delivery.notification} · email ${CHANNEL_LABELS[delivery.email] || delivery.email} · ${delivery.attempts} attempt${delivery.attempts === 1 ? '' : 's'}` });
}

function card(item) {
  const date = new Date(item.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  if (item.kind === 'newsletter') {
    return node('article', { className: 'inquiry-card is-compact' }, [
      node('a', { href: `mailto:${item.email}`, textContent: item.email }),
      node('small', { textContent: date }),
    ]);
  }
  const subject = `Your ${item.service || 'private chef'} inquiry${item.reference ? ` (${item.reference})` : ''}`;
  const reply = node('a', { className: 'button button-dark', href: `mailto:${item.email}?subject=${encodeURIComponent(subject)}`, textContent: 'Reply by email ↗' });
  reply.addEventListener('click', () => { if (item.status === 'new') setInquiryStatus(item, 'replied').catch(error => setStatus(error.message, true)); });
  const archive = node('button', { className: 'text-link', type: 'button', textContent: item.status === 'archived' ? 'Move back to open' : 'Archive' });
  archive.addEventListener('click', () => setInquiryStatus(item, item.status === 'archived' ? 'replied' : 'archived').catch(error => setStatus(error.message, true)));
  const actions = [reply, archive];
  if (item.reference && item.delivery?.state !== 'delivered') {
    const retry = node('button', { className: 'text-link', type: 'button', textContent: 'Retry delivery' });
    retry.addEventListener('click', async () => {
      retry.disabled = true;
      try {
        const { inquiry } = await request(`/api/admin-inquiries/${encodeURIComponent(item.reference)}/retry`, { method: 'POST' });
        Object.assign(item, inquiry);
        render();
        setStatus(`Delivery retried for ${item.reference}: ${inquiry.delivery.state.replace('_', ' ')}.`);
      } catch (error) { setStatus(error.message, true); retry.disabled = false; }
    });
    actions.push(retry);
  }
  const details = [
    item.preferredDate && `Date: ${item.preferredDate}`,
    item.partySize && `People: ${item.partySize}`,
    item.notes,
  ].filter(Boolean).join('\n');
  return node('article', { className: `inquiry-card is-${item.status}${item.test ? ' is-test' : ''}` }, [
    node('p', { className: 'eyebrow', textContent: `${item.test ? 'Test · ' : ''}${item.status === 'new' ? 'New · ' : item.status === 'replied' ? 'Replied · ' : ''}${date}${item.reference ? ` · ${item.reference}` : ''}` }),
    node('h3', { textContent: item.name || item.email }),
    node('p', { className: 'inquiry-meta', textContent: [item.service + (item.serviceVariant ? ` (${item.serviceVariant})` : ''), item.location + (item.reference && !item.areaSlug ? ' · not a listed area' : ''), item.email].filter(Boolean).join(' · ') }),
    details ? node('p', { className: 'inquiry-notes', textContent: details }) : null,
    deliveryLine(item),
    node('div', { className: 'inquiry-actions' }, actions),
  ]);
}

function render() {
  filters.forEach(button => button.classList.toggle('is-active', button.dataset.inquiryFilter === filter));
  const shown = inquiries.filter(visible);
  list.replaceChildren(...(shown.length ? shown.map(card) : [node('p', { className: 'inquiry-empty', textContent: filter === 'newsletter' ? 'No newsletter sign-ups.' : 'Nothing here yet.' })]));
  list.setAttribute('aria-busy', 'false');
  const real = inquiries.filter(item => item.kind !== 'newsletter' && !item.test);
  const fresh = real.filter(item => item.status === 'new').length;
  const undelivered = real.filter(item => item.delivery && item.delivery.state !== 'delivered' && item.status !== 'archived').length;
  setStatus([
    fresh ? `${fresh} new ${fresh === 1 ? 'inquiry' : 'inquiries'} waiting for a reply.` : 'You’re all caught up.',
    undelivered ? `${undelivered} ${undelivered === 1 ? 'was' : 'were'} not delivered to you by notification or email; they are all listed here.` : '',
  ].filter(Boolean).join(' '));
}

async function setupNotifications() {
  const api = window.websim?.notifications;
  if (!api || !notifyButton) return;
  const show = state => {
    notifyButton.hidden = false;
    notifyButton.innerHTML = state === 'granted' ? 'Inquiry notifications are on <span>✓</span>' : 'Notify me about new inquiries <span>↗</span>';
    notifyButton.dataset.state = state;
  };
  try { show((await api.getPermission()).state); } catch { return; }
  notifyButton.addEventListener('click', async () => {
    try {
      const result = notifyButton.dataset.state === 'granted' ? await api.revokePermission() : await api.requestPermission();
      show(result.state);
      if (result.error) setStatus(result.error, true);
    } catch (error) {
      setStatus(error.message || 'Notifications are unavailable right now.', true);
    }
  });
}

async function loadDelivery() {
  if (!deliveryForm) return;
  try {
    const state = await request('/api/admin-delivery');
    deliveryForm.elements.toEmail.value = state.email.toEmail || '';
    deliveryForm.elements.fromEmail.value = state.email.fromEmail || '';
    document.querySelector('#deliveryKeyHint').textContent = state.email.keyHint ? `(saved key ${state.email.keyHint})` : '(none saved)';
    document.querySelector('#deliverySummary').textContent = state.email.configured ? `· on (${state.email.source})` : '· off';
    if (state.email.source === 'environment') [...deliveryForm.elements].forEach(element => { if (element.name) element.disabled = true; });
    if (!state.email.configured) document.querySelector('#deliveryPanel').open = state.queue.undelivered > 0;
  } catch (error) {
    deliveryStatus.textContent = error.message;
  }
}

async function load() {
  if (!list) return;
  const response = await fetch('/api/admin-inquiries', { cache: 'no-store' }).catch(() => null);
  if (!response?.ok) return;
  inquiries = (await response.json()).inquiries || [];
  render();
  setupNotifications();
  loadDelivery();
}

deliveryForm?.addEventListener('submit', async event => {
  event.preventDefault();
  deliveryStatus.textContent = 'Saving…';
  try {
    await request('/api/admin-delivery', { method: 'PUT', body: JSON.stringify({ toEmail: deliveryForm.elements.toEmail.value, fromEmail: deliveryForm.elements.fromEmail.value, apiKey: deliveryForm.elements.apiKey.value }) });
    deliveryForm.elements.apiKey.value = '';
    deliveryStatus.textContent = 'Saved. Send a test email to confirm delivery.';
    loadDelivery();
  } catch (error) { deliveryStatus.textContent = error.message; }
});
document.querySelector('#deliveryTest')?.addEventListener('click', async () => {
  deliveryStatus.textContent = 'Sending a test email…';
  try {
    const { result } = await request('/api/admin-delivery/test', { method: 'POST' });
    deliveryStatus.textContent = result.status === 'sent' ? 'Test email sent. Check the inbox.' : `Not sent: ${result.status}`;
  } catch (error) { deliveryStatus.textContent = `Not sent: ${error.message}`; }
});
document.querySelector('#deliveryRetryAll')?.addEventListener('click', async () => {
  deliveryStatus.textContent = 'Retrying undelivered inquiries…';
  try {
    const { retried } = await request('/api/admin-inquiries/retry-all', { method: 'POST' });
    deliveryStatus.textContent = `Retried ${retried}.`;
    await load();
  } catch (error) { deliveryStatus.textContent = error.message; }
});

filters.forEach(button => button.addEventListener('click', () => { filter = button.dataset.inquiryFilter; render(); }));
load();
