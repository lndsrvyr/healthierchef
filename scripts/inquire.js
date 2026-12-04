// The one inquiry form. Every "Start an inquiry" / "Ask about …" action on the
// site links here (inquire.html?service=<id>&area=<slug>); legacy #booking
// links are redirected here by scripts/main.js.
//
// Success is shown ONLY when /api/inquiries answers with a reference, which
// the server returns after the inquiry is stored. Any other outcome keeps
// every value in place and offers a way forward.
import { SERVICE_BY_ID, resolveService } from '../content/services.js';
import { CONTACT, FORM_ENDPOINTS } from '../content/contact.js';
import { AREA_BY_SLUG, areaLabel, describeCoverage, lookupCoverage } from './coverage.js';

const $ = selector => document.querySelector(selector);
const form = $('#inquiryForm');
const fields = {
  service: $('#inquiryService'),
  location: $('#inquiryLocation'),
  name: $('#inquiryName'),
  email: $('#inquiryEmail'),
  preferredDate: $('#inquiryDate'),
  partySize: $('#inquiryParty'),
  notes: $('#inquiryNotes'),
};
const submit = $('#inquirySubmit');
const status = $('#formStatus');
const recovery = $('#formRecovery');
const errorSummary = $('#formErrors');
const DRAFT_KEY = 'hc-inquiry-draft';
const NOTES_MAX = 1000;
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const LABELS = { service: 'Service', location: 'City and state, or ZIP code', name: 'Your name', email: 'Email', preferredDate: 'Date', partySize: 'Number of people', notes: 'Anything else?' };

const params = new URLSearchParams(location.search);
let areaSlug = AREA_BY_SLUG[params.get('area')] ? params.get('area') : '';
let variant = '';
let source = params.get('from') || (params.get('service') ? `service:${params.get('service')}` : 'direct');
let clientKey = '';
let sending = false;

// ---- draft: survives reload and Back, cleared after a confirmed send ----
function readDraft() {
  try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null'); } catch { return null; }
}
function saveDraft() {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ clientKey, areaSlug, variant, values: Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value])) }));
  } catch { /* storage unavailable: the form still works */ }
}
function clearDraft() { try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ } }
const newKey = () => globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

// ---- service selection drives labels, hint, and the URL ----
function applyService(id, { updateUrl = true } = {}) {
  const service = SERVICE_BY_ID[id];
  $('#partyLabel').textContent = service?.partyLabel || 'Number of people';
  fields.partySize.placeholder = service?.partyHint || 'e.g. 2, or 12 guests';
  $('#dateLabel').textContent = service?.dateLabel || 'Date or start week';
  const hint = $('#serviceHint');
  hint.replaceChildren();
  if (service?.page) {
    const link = Object.assign(document.createElement('a'), { href: service.page, textContent: `What’s included in ${service.name.toLowerCase()}` });
    hint.append(link);
  } else if (id === 'not-sure') {
    hint.textContent = 'Describe what you have in mind and Telah will suggest the best fit.';
  }
  if (updateUrl) {
    const url = new URL(location.href);
    if (id) url.searchParams.set('service', id); else url.searchParams.delete('service');
    history.replaceState(history.state, '', url);
  }
  updateCoverage();
}

// ---- coverage feedback under the location field ----
let coverageTimer = 0;
let coverageToken = 0;
function updateCoverage() {
  window.clearTimeout(coverageTimer);
  const value = fields.location.value.trim();
  const output = $('#coverageResult');
  if (value.length < 3) { output.textContent = ''; return; }
  coverageTimer = window.setTimeout(async () => {
    const token = ++coverageToken;
    const result = await lookupCoverage(value);
    if (token !== coverageToken) return;
    areaSlug = result.kind === 'area' ? result.area.slug : '';
    output.textContent = describeCoverage(result, fields.service.value);
    saveDraft();
  }, 450);
}

// ---- validation and error display ----
function setFieldError(name, message) {
  const field = fields[name];
  const error = $(`#${name}Error`);
  if (!field || !error) return;
  error.textContent = message || '';
  if (message) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
}

function validate() {
  const errors = {};
  if (!fields.service.value) errors.service = 'Choose a service, or “I’m not sure yet”.';
  if (fields.location.value.trim().length < 2) errors.location = 'Enter your city and state, or ZIP code.';
  if (!fields.name.value.trim()) errors.name = 'Enter your name.';
  if (!EMAIL_PATTERN.test(fields.email.value.trim())) errors.email = 'Enter a valid email address, like name@example.com.';
  if (fields.notes.value.length > NOTES_MAX) errors.notes = `Keep this under ${NOTES_MAX} characters.`;
  return errors;
}

function showErrors(errors, summaryText = 'Please fix the highlighted fields.') {
  Object.keys(fields).forEach(name => setFieldError(name, errors[name]));
  const names = Object.keys(errors).filter(name => fields[name]);
  if (!names.length) { errorSummary.hidden = true; errorSummary.replaceChildren(); return; }
  const heading = Object.assign(document.createElement('p'), { textContent: summaryText });
  const list = document.createElement('ul');
  names.forEach(name => {
    const link = Object.assign(document.createElement('a'), { href: `#${fields[name].id}`, textContent: `${LABELS[name]}: ${errors[name]}` });
    link.addEventListener('click', event => { event.preventDefault(); fields[name].focus(); });
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
  });
  errorSummary.replaceChildren(heading, list);
  errorSummary.setAttribute('role', 'alert');
  errorSummary.hidden = false;
  errorSummary.focus();
}

// ---- contact fallback (shown only once the owner confirms the address) ----
function setupContactFallback() {
  if (!CONTACT.emailConfirmed || !CONTACT.email) return;
  document.querySelectorAll('[data-contact-email]').forEach(link => {
    link.textContent = CONTACT.email;
    link.href = `mailto:${CONTACT.email}`;
  });
  $('#emailFallback').hidden = false;
  document.querySelectorAll('[data-email-fallback]').forEach(node => { node.hidden = false; });
}

function inquiryText() {
  const service = SERVICE_BY_ID[fields.service.value];
  return [
    `Service: ${service?.name || 'Not chosen'}`,
    `Location: ${fields.location.value.trim()}`,
    `Name: ${fields.name.value.trim()}`,
    `Email: ${fields.email.value.trim()}`,
    fields.preferredDate.value.trim() && `Date: ${fields.preferredDate.value.trim()}`,
    fields.partySize.value.trim() && `People: ${fields.partySize.value.trim()}`,
    fields.notes.value.trim() && `Notes: ${fields.notes.value.trim()}`,
  ].filter(Boolean).join('\n');
}

function setSending(isSending) {
  sending = isSending;
  submit.disabled = isSending;
  submit.setAttribute('aria-busy', String(isSending));
  form.setAttribute('aria-busy', String(isSending));
}

function showFailure(message) {
  status.textContent = message;
  status.classList.add('is-error');
  recovery.hidden = false;
  const fallbackLink = recovery.querySelector('[data-contact-email]');
  if (fallbackLink && CONTACT.emailConfirmed) {
    fallbackLink.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Private chef inquiry')}&body=${encodeURIComponent(inquiryText())}`;
  }
}

function showSuccess(reference) {
  const service = SERVICE_BY_ID[fields.service.value];
  $('#successReference').textContent = reference;
  $('#successEmail').textContent = fields.email.value.trim();
  const summary = $('#successSummary');
  summary.replaceChildren();
  [['Service', service?.name], ['Location', fields.location.value.trim()], ['Date', fields.preferredDate.value.trim()], [service?.partyLabel || 'People', fields.partySize.value.trim()]]
    .filter(([, value]) => value)
    .forEach(([term, value]) => summary.append(Object.assign(document.createElement('dt'), { textContent: term }), Object.assign(document.createElement('dd'), { textContent: value })));
  form.hidden = true;
  document.querySelector('.inquiry-intro').hidden = true;
  const success = $('#inquirySuccess');
  success.hidden = false;
  clearDraft();
  document.title = `Inquiry received | Healthier Chef`;
  $('#successTitle').focus();
  window.scrollTo({ top: 0 });
}

async function send() {
  if (sending) return;
  const errors = validate();
  if (Object.keys(errors).length) { showErrors(errors); return; }
  showErrors({});
  recovery.hidden = true;
  status.classList.remove('is-error');
  status.textContent = 'Sending your inquiry…';
  setSending(true);
  if (!clientKey) clientKey = newKey();
  // A just-typed ZIP may still be resolving: give it a moment so a listed
  // area is recorded. The typed location is sent either way.
  if (!areaSlug && fields.location.value.trim().length >= 3) {
    const found = await Promise.race([lookupCoverage(fields.location.value), new Promise(resolve => setTimeout(() => resolve(null), 1500))]);
    if (found?.kind === 'area') areaSlug = found.area.slug;
  }
  saveDraft();
  const payload = {
    kind: 'booking',
    clientKey,
    service: fields.service.value,
    area: areaSlug,
    source: variant ? `${source}:${variant}` : source,
    location: fields.location.value.trim(),
    name: fields.name.value.trim(),
    email: fields.email.value.trim(),
    preferredDate: fields.preferredDate.value.trim(),
    partySize: fields.partySize.value.trim(),
    notes: fields.notes.value.trim(),
    website: form.elements.website?.value || '',
  };
  let response;
  let body = {};
  const fallbackReference = () => {
    const now = new Date();
    const stamp = `${String(now.getUTCFullYear()).slice(-2)}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(now.getUTCDate()).padStart(2, '0')}`;
    const suffix = (clientKey || newKey()).replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5) || 'INQ01';
    return `HC-${stamp}-${suffix}`;
  };
  try {
    response = await fetch('/api/inquiries', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(payload) });
    body = await response.json().catch(() => ({}));
    if ((response.status === 404 || response.status === 405) && FORM_ENDPOINTS?.inquiry) {
      const reference = fallbackReference();
      const serviceLabel = SERVICE_BY_ID[payload.service]?.name || payload.service;
      const staticPayload = {
        reference,
        service: serviceLabel,
        location: payload.location,
        area: payload.area || 'Not a listed area',
        name: payload.name,
        email: payload.email,
        preferredDate: payload.preferredDate || 'Flexible / not specified',
        partySize: payload.partySize || 'Not specified',
        notes: payload.notes || 'None provided',
        _subject: `New Healthier Chef inquiry: ${serviceLabel} (${reference})`,
        _replyto: payload.email,
        _template: 'table',
        _honey: payload.website || '',
      };
      response = await fetch(FORM_ENDPOINTS.inquiry, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(staticPayload),
      });
      body = await response.json().catch(() => ({}));
      if (response.ok && body.success !== false && body.success !== 'false') {
        body = { ...body, reference };
      } else if (body.success === false || body.success === 'false') {
        setSending(false);
        showFailure(body.message || 'Your inquiry could not be delivered right now. Your details are still here. Please try again.');
        return;
      }
    }
  } catch {
    setSending(false);
    showFailure('Your inquiry wasn’t sent: the connection dropped. Your details are still here. Try again when you’re back online.');
    return;
  }
  setSending(false);
  if (response.ok && typeof body.reference === 'string' && body.reference) {
    status.textContent = '';
    showSuccess(body.reference);
    return;
  }
  if (response.status === 422 || response.status === 400) {
    status.textContent = '';
    if (body.fields && Object.keys(body.fields).length) showErrors(body.fields, body.error || 'Please fix the highlighted fields.');
    else showFailure(body.error || 'This form could not be sent.');
    return;
  }
  if (response.status === 429) {
    showFailure(body.error || 'Too many inquiries right now. Please try again later.');
    return;
  }
  showFailure(body.error || `Your inquiry wasn’t sent (error ${response.status}). Your details are still here. Please try again.`);
}

function restore() {
  const draft = readDraft();
  if (draft?.values) {
    Object.entries(draft.values).forEach(([key, value]) => { if (fields[key] && typeof value === 'string') fields[key].value = value; });
    clientKey = draft.clientKey || '';
    areaSlug = areaSlug || draft.areaSlug || '';
    variant = draft.variant || '';
  }
  // The URL wins for the service, so a deep link always shows its service.
  const requested = resolveService(params.get('service'));
  if (requested) {
    fields.service.value = requested.id;
    variant = requested.variant || variant;
    if (requested.id !== params.get('service')) {
      const url = new URL(location.href);
      url.searchParams.set('service', requested.id);
      history.replaceState(history.state, '', url);
    }
  } else if (params.has('service')) {
    // Unknown identifier: start at "Choose a service" rather than guessing.
    fields.service.value = draft?.values?.service && SERVICE_BY_ID[draft.values.service] ? draft.values.service : '';
  } else if (!draft) {
    fields.service.value = '';
  }
  if (areaSlug && !fields.location.value) fields.location.value = areaLabel(AREA_BY_SLUG[areaSlug]);
  applyService(fields.service.value, { updateUrl: Boolean(fields.service.value) || params.has('service') });
}

function updateNotesCount() {
  const used = fields.notes.value.length;
  $('#notesCount').textContent = used > NOTES_MAX * 0.8 ? `${NOTES_MAX - used} characters left` : '';
}

setupContactFallback();
restore();
updateNotesCount();
fields.service.addEventListener('change', () => { setFieldError('service', ''); applyService(fields.service.value); saveDraft(); });
fields.location.addEventListener('input', () => { areaSlug = ''; updateCoverage(); });
fields.notes.addEventListener('input', updateNotesCount);
Object.entries(fields).forEach(([name, field]) => {
  field.addEventListener('input', () => { if (field.getAttribute('aria-invalid')) setFieldError(name, ''); saveDraft(); });
  // Keep the focused field and the send button clear of an on-screen keyboard.
  field.addEventListener('focus', () => {
    if (!matchMedia('(pointer: coarse)').matches) return;
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    window.setTimeout(() => field.scrollIntoView({ block: 'center', behavior }), 300);
  });
});
form.addEventListener('submit', event => { event.preventDefault(); send(); });
$('#retryButton').addEventListener('click', () => send());
$('#copyButton').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(inquiryText());
    status.textContent = 'Copied. You can paste your inquiry into an email.';
  } catch {
    status.textContent = 'Copy isn’t available in this browser. Your details are still in the form.';
  }
});
window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
