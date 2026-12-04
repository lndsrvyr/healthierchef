import { testimonialAttribution, testimonialCardHtml, testimonialExcerpt } from './testimonial-format.js';
import { FORM_ENDPOINTS } from '../content/contact.js';

async function readResponse(response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `The testimonial service returned HTTP ${response.status}.`);
  return body;
}

async function getStaticFallback() {
  const response = await fetch('/content/testimonials.json', { credentials: 'same-origin' });
  const body = await readResponse(response);
  return body.testimonials || [];
}

export async function getTestimonials() {
  try {
    const response = await fetch('/api/testimonials', { credentials: 'same-origin' });
    const body = await readResponse(response);
    return body.testimonials || [];
  } catch (error) {
    console.warn('[Healthier Chef testimonials] using static display fallback', error);
    try { return await getStaticFallback(); } catch { return []; }
  }
}

export async function submitTestimonial(payload) {
  const response = await fetch('/api/testimonials', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if ((response.status === 404 || response.status === 405) && FORM_ENDPOINTS?.testimonial) {
    const staticResponse = await fetch(FORM_ENDPOINTS.testimonial, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        authorName: payload.authorName,
        organization: payload.organization || 'None',
        quote: payload.quote,
        _subject: `New Healthier Chef testimonial from ${payload.authorName}`,
        _template: 'table',
        _honey: payload.website || '',
      }),
    });
    const body = await staticResponse.json().catch(() => ({}));
    if (!staticResponse.ok || body.success === false || body.success === 'false') {
      throw new Error(body.message || `The testimonial form returned HTTP ${staticResponse.status}.`);
    }
    return { ok: true, message: 'Thank you. Your note was sent to Telah for review.' };
  }
  return readResponse(response);
}

export async function getAdminTestimonials() {
  const response = await fetch('/api/admin-testimonials', { credentials: 'same-origin' });
  const body = await readResponse(response);
  return body.testimonials || [];
}

export async function createAdminTestimonial(payload) {
  const response = await fetch('/api/admin-testimonials', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await readResponse(response);
  return body.testimonial;
}

export async function updateAdminTestimonial(id, payload) {
  const response = await fetch(`/api/admin-testimonials/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await readResponse(response);
  return body.testimonial;
}

export async function deleteAdminTestimonial(id) {
  const response = await fetch(`/api/admin-testimonials/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
  });
  return readResponse(response);
}

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Keyboard focus stays inside an open dialog; Escape closes it and focus
// returns to the control that opened it.
function dialogController(modal, firstField) {
  let previous = null;
  const focusable = () => [...modal.querySelectorAll('button, input, select, textarea, a[href]')].filter(el => !el.disabled && el.offsetParent !== null && el.tabIndex !== -1);
  const onKey = event => {
    if (event.key === 'Escape') { event.preventDefault(); set(false); return; }
    if (event.key !== 'Tab') return;
    const items = focusable();
    if (!items.length) return;
    if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items[items.length - 1].focus(); }
    else if (!event.shiftKey && document.activeElement === items[items.length - 1]) { event.preventDefault(); items[0].focus(); }
  };
  function set(open) {
    modal.classList.toggle('is-open', open);
    modal.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('is-locked', open);
    if (open) {
      previous = document.activeElement;
      document.addEventListener('keydown', onKey);
      firstField?.focus();
    } else {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    }
  }
  return set;
}

async function mountPublicTestimonials() {
  const grid = document.querySelector('#testimonialGrid');
  const form = document.querySelector('#testimonialForm');
  const modal = document.querySelector('#testimonialModal');
  if (!grid || !form || !modal) return;
  const quote = document.querySelector('#storyQuote');
  const attribution = document.querySelector('#storyAttribution');
  const controls = document.querySelector('#storyControls');
  const formMessage = document.querySelector('#testimonialFormMessage');
  const testimonials = await getTestimonials();
  if (!testimonials.length) return;
  const featured = testimonials.find(item => item.featured) || testimonials[0];
  if (featured && quote && attribution && controls) {
    const stories = [featured, ...testimonials.filter(item => item !== featured)].slice(0, 5);
    const setStory = item => {
      const { short } = testimonialExcerpt(item.quote);
      quote.classList.remove('is-long');
      quote.textContent = `“${short}”`;
      attribution.replaceChildren(document.createTextNode(`— ${testimonialAttribution(item)} `), Object.assign(document.createElement('a'), { className: 'story-more', href: `#testimonial-${item.id}`, textContent: 'Read the full note' }));
      controls.querySelectorAll('.story-dot').forEach(dot => { const active = dot.dataset.index === String(item.id); dot.classList.toggle('is-active', active); dot.setAttribute('aria-pressed', String(active)); });
    };
    let rotation = 0;
    const stop = () => { window.clearInterval(rotation); rotation = 0; };
    controls.replaceChildren(...stories.map((item, index) => {
      const dot = document.createElement('button');
      dot.className = 'story-dot';
      dot.type = 'button';
      dot.dataset.index = String(item.id);
      dot.setAttribute('aria-label', `Show note ${index + 1} of ${stories.length}`);
      dot.addEventListener('click', () => { stop(); setStory(item); });
      return dot;
    }));
    setStory(featured);
    let current = stories.indexOf(featured);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && stories.length > 1) {
      rotation = window.setInterval(() => {
        if (document.visibilityState === 'hidden') return;
        current = (current + 1) % stories.length;
        setStory(stories[current]);
      }, 12000);
      // Moving content pauses for anyone reading or using the controls.
      const chapter = quote.closest('section') || quote;
      ['mouseenter', 'focusin', 'touchstart'].forEach(type => chapter.addEventListener(type, stop, { once: true, passive: true }));
    }
  }
  grid.innerHTML = testimonials.map(item => testimonialCardHtml(item, escapeHTML)).join('');
  grid.setAttribute('aria-busy', 'false');
  // Following "Read the full note" opens that card's full text.
  const openFromHash = () => {
    const card = location.hash.startsWith('#testimonial-') ? document.getElementById(location.hash.slice(1)) : null;
    const details = card?.querySelector('details');
    if (details) details.open = true;
  };
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  const setModal = dialogController(modal, document.querySelector('#testimonialName'));
  document.querySelectorAll('[data-open-testimonial]').forEach(button => button.addEventListener('click', () => setModal(true)));
  modal.querySelectorAll('[data-close-modal]').forEach(button => button.addEventListener('click', () => setModal(false)));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = form.querySelector('button[type="submit"]');
    if (!form.reportValidity()) return;
    submit.disabled = true;
    formMessage.textContent = 'Sending your note…';
    formMessage.classList.remove('is-error');
    try {
      const result = await submitTestimonial({
        authorName: form.elements.authorName.value.trim(),
        organization: form.elements.organization.value.trim(),
        website: form.elements.website?.value || '',
        quote: form.elements.quote.value.trim(),
      });
      formMessage.textContent = result.message || 'Thank you. Your note will appear after Telah reviews it.';
      form.reset();
    } catch (error) {
      formMessage.textContent = `${error.message || 'Your note could not be sent.'} Your text is still in the form.`;
      formMessage.classList.add('is-error');
    } finally {
      submit.disabled = false;
    }
  });
}

function node(tag, props = {}, children = []) {
  const element = document.createElement(tag);
  Object.entries(props).forEach(([key, value]) => {
    if (key === 'className') element.className = value;
    else if (key === 'textContent') element.textContent = value;
    else if (key === 'dataset') Object.assign(element.dataset, value);
    else if (key in element) element[key] = value;
    else element.setAttribute(key, value);
  });
  children.forEach(child => element.append(child));
  return element;
}

function adminField(form, label, name, value, type = 'text') {
  const control = node(type === 'textarea' ? 'textarea' : type === 'select' ? 'select' : 'input', { name, ...(type === 'textarea' ? { rows: 7 } : type === 'input' ? { type: 'text' } : {}) });
  if (type === 'select') ['pending', 'published', 'rejected'].forEach(value => control.append(node('option', { value, textContent: value })));
  control.value = value ?? '';
  if (name === 'displayOrder') Object.assign(control, { type: 'number', min: 0, max: 9999 });
  return node('label', { textContent: label }, [control]);
}

async function mountAdminTestimonials() {
  const grid = document.querySelector('#testimonialAdminGrid');
  const createForm = document.querySelector('#testimonialCreateForm');
  const status = document.querySelector('#testimonialAdminStatus');
  if (!grid || !createForm || !status) return;
  let testimonials = [];
  const show = (message, error = false) => {
    status.textContent = message;
    status.classList.toggle('is-error', error);
  };
  const render = () => {
    grid.replaceChildren(...testimonials.map(item => {
      const form = node('form', { className: 'testimonial-admin-card', dataset: { id: item.id } });
      const heading = node('div', { className: 'experience-editor-heading' }, [node('p', { className: 'eyebrow', textContent: `Testimonial / ${item.status}` }), node('h3', { textContent: item.authorName })]);
      const fields = [
        adminField(form, 'Client name', 'authorName', item.authorName),
        adminField(form, 'Affiliation', 'organization', item.organization),
        adminField(form, 'Testimonial', 'quote', item.quote, 'textarea'),
        adminField(form, 'Status', 'status', item.status, 'select'),
        adminField(form, 'Display order', 'displayOrder', item.displayOrder),
      ];
      const featured = node('input', { name: 'featured', type: 'checkbox', checked: item.featured });
      fields.push(node('label', { className: 'testimonial-published', textContent: 'Feature in the large story' }, [featured]));
      const save = node('button', { className: 'button button-dark', type: 'submit', textContent: 'Save testimonial ↗' });
      const remove = node('button', { className: 'text-link danger-link', type: 'button', textContent: 'Delete testimonial' });
      const actions = node('div', { className: 'testimonial-admin-actions' }, [save, remove]);
      const meta = node('p', { className: 'testimonial-admin-meta', textContent: `${item.status} · ${item.submittedBy ? `submitted by @${item.submittedBy}` : 'site copy'}${item.updatedAt ? ` · updated ${new Date(item.updatedAt).toLocaleDateString()}` : ''}` });
      form.append(heading, ...fields, meta, actions);
      form.addEventListener('submit', async event => {
        event.preventDefault();
        save.disabled = true;
        form.setAttribute('aria-busy', 'true');
        show(`Saving ${form.elements.authorName.value}…`);
        try {
          const saved = await updateAdminTestimonial(item.id, { authorName: form.elements.authorName.value, organization: form.elements.organization.value, quote: form.elements.quote.value, status: form.elements.status.value, displayOrder: form.elements.displayOrder.value, featured: form.elements.featured.checked });
          testimonials = testimonials.map(current => current.id === saved.id ? saved : current);
          render();
          show('Testimonial saved and live settings updated.');
        } catch (error) {
          show(error.message || 'The testimonial could not be saved.', true);
          save.disabled = false;
          form.setAttribute('aria-busy', 'false');
        }
      });
      remove.addEventListener('click', async () => {
        if (!window.confirm(`Delete the testimonial from ${item.authorName}?`)) return;
        show(`Deleting ${item.authorName}…`);
        try {
          await deleteAdminTestimonial(item.id);
          testimonials = testimonials.filter(current => current.id !== item.id);
          render();
          show('Testimonial deleted.');
        } catch (error) { show(error.message || 'The testimonial could not be deleted.', true); }
      });
      return form;
    }));
    grid.setAttribute('aria-busy', 'false');
  };
  try {
    testimonials = await getAdminTestimonials();
    render();
    show('Testimonials are ready to review.');
  } catch (error) {
    grid.replaceChildren();
    grid.setAttribute('aria-busy', 'false');
    show(error.message || 'The testimonial editor could not load.', true);
  }
  createForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = createForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    show('Adding testimonial…');
    try {
      const saved = await createAdminTestimonial({ authorName: createForm.elements.authorName.value, organization: createForm.elements.organization.value, quote: createForm.elements.quote.value, status: createForm.elements.published.checked ? 'published' : 'pending', featured: createForm.elements.featured.checked, displayOrder: 9999 });
      testimonials = [...testimonials, saved];
      createForm.reset();
      createForm.elements.published.checked = true;
      render();
      show('Testimonial added.');
    } catch (error) { show(error.message || 'The testimonial could not be added.', true); }
    finally { submit.disabled = false; }
  });
}

async function mountTestimonials() {
  await mountPublicTestimonials();
  await mountAdminTestimonials();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mountTestimonials().catch(error => console.warn('[Healthier Chef testimonials] mount skipped', error)));
else mountTestimonials().catch(error => console.warn('[Healthier Chef testimonials] mount skipped', error));
