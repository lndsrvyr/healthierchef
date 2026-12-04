import {
  ASSET_SLOTS,
  IMAGE_ACCEPT,
  disconnectImageSheet,
  downloadImageCatalog,
  getImageAdmin,
  previewImageSheet,
  replaceSiteImage,
  restoreSiteImage,
  saveImageSyncSettings,
  syncImageSheet,
  validateImageFile,
} from './site-images.js';
import { POLICY_SLUGS, formatPolicyDate, getAdminPolicies, savePolicy } from './policies.js';
import { getAdminExperiences, saveExperience } from './experience-data.js';

const grid = document.querySelector('#imageGrid');
const status = document.querySelector('#adminStatus');
const count = document.querySelector('#assetCount');
const login = document.querySelector('#adminLogin');
const app = document.querySelector('#adminApp');
const loginStatus = document.querySelector('#loginStatus');
const identityLogin = document.querySelector('#adminIdentityLogin');
const policyGrid = document.querySelector('#policyEditorGrid');
const policyStatus = document.querySelector('#policyStatus');
const experienceGrid = document.querySelector('#experienceEditorGrid');
const experienceStatus = document.querySelector('#experienceStatus');
const imageSyncForm = document.querySelector('#imageSyncForm');
const imageSheetUrl = document.querySelector('#imageSheetUrl');
const imageSyncStatus = document.querySelector('#imageSyncStatus');
const imageSyncSummary = document.querySelector('#imageSyncSummary');
const previewSheet = document.querySelector('#previewImageSheet');
const syncSheet = document.querySelector('#syncImageSheet');
const downloadCsv = document.querySelector('#downloadImageCsv');
const disconnectSheet = document.querySelector('#disconnectImageSheet');
let admin;
let images = {};
let assets = {};
let imageSync = {};
let policies = {};
let experiences = [];
const busyKeys = new Set();
const previewUrls = new Map();

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle('is-error', isError);
}

function setLoginStatus(message, isError = false) {
  loginStatus.textContent = message;
  loginStatus.classList.toggle('is-error', isError);
}

function setPolicyStatus(message, isError = false) {
  policyStatus.textContent = message;
  policyStatus.classList.toggle('is-error', isError);
}

function setExperienceStatus(message, isError = false) {
  experienceStatus.textContent = message;
  experienceStatus.classList.toggle('is-error', isError);
}

function setImageSyncStatus(message, isError = false) {
  imageSyncStatus.textContent = message;
  imageSyncStatus.classList.toggle('is-error', isError);
}

function showApp() {
  login.hidden = true;
  app.hidden = false;
}

function showLogin(message = '') {
  app.hidden = true;
  login.hidden = false;
  setLoginStatus(message);
}

function createElement(tag, properties = {}, children = []) {
  const element = document.createElement(tag);
  Object.entries(properties).forEach(([key, value]) => {
    if (key === 'className') element.className = value;
    else if (key === 'textContent') element.textContent = value;
    else if (key === 'dataset') Object.assign(element.dataset, value);
    else if (key.startsWith('aria-')) element.setAttribute(key, value);
    else if (key in element) element[key] = value;
    else element.setAttribute(key, value);
  });
  children.forEach(child => element.append(child));
  return element;
}

function makeButton(label, className, type = 'button') {
  return createElement('button', { className, type, textContent: label });
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function revokePreview(key) {
  const url = previewUrls.get(key);
  if (url) URL.revokeObjectURL(url);
  previewUrls.delete(key);
}

function render() {
  const fragment = document.createDocumentFragment();
  ASSET_SLOTS.forEach(slot => {
    const metadata = assets[slot.key] || {};
    const changed = Boolean(images[slot.key]);
    const card = createElement('article', { className: 'asset-card', dataset: { key: slot.key } });
    const preview = createElement('img', {
      className: 'asset-card-preview',
      src: previewUrls.get(slot.key) || images[slot.key] || slot.fallback,
      alt: metadata.altText || `${slot.label} preview`,
      title: metadata.title || slot.label,
      loading: 'lazy',
      decoding: 'async',
    });
    preview.addEventListener('error', () => {
      if (preview.src !== new URL(slot.fallback, document.baseURI).href) preview.src = slot.fallback;
    }, { once: true });

    const eyebrow = createElement('p', { className: 'eyebrow', textContent: metadata.source === 'sheet' ? 'Google Sheet image' : changed ? 'Custom image' : 'Original image' });
    const title = createElement('h2', { textContent: slot.label });
    const copy = createElement('div', { className: 'asset-card-copy' }, [eyebrow, title]);
    const usage = createElement('p', { className: 'asset-usage', textContent: slot.usage });
    const form = createElement('form', { className: 'asset-form', dataset: { key: slot.key } });
    const inputId = `image-${slot.key}`;
    const helpId = `${inputId}-help`;
    const input = createElement('input', { id: inputId, name: 'image', type: 'file', accept: IMAGE_ACCEPT, required: true, 'aria-describedby': helpId });
    const picker = createElement('label', { className: 'file-picker', htmlFor: inputId, textContent: 'Choose image' }, [input]);
    const help = createElement('span', { className: 'asset-file-help', id: helpId, textContent: 'PNG, JPEG, WebP, GIF, or AVIF · max 5 MB' });
    const fileName = createElement('span', { className: 'asset-file-name', textContent: 'No new image selected' });
    const submit = makeButton('Replace ↑', 'button button-dark', 'submit');
    const actions = createElement('div', { className: 'asset-actions' }, [picker, submit]);
    form.append(actions, help, fileName);
    if (changed) {
      const reset = makeButton('Restore original', 'text-link reset-image');
      reset.addEventListener('click', resetImage);
      form.append(reset);
    }
    input.addEventListener('change', () => selectImage(slot, input, preview, fileName));
    form.addEventListener('submit', uploadImage);
    card.append(preview, copy, usage, form);
    fragment.append(card);
  });
  grid.replaceChildren(fragment);
  grid.setAttribute('aria-busy', 'false');
  const customized = Object.values(assets).filter(asset => asset.source === 'manual' || asset.source === 'sheet').length;
  count.textContent = `${ASSET_SLOTS.length} slots · ${customized} customized`;
}

function renderImageSync(sync = {}) {
  imageSync = sync;
  imageSheetUrl.value = sync.sheetUrl || '';
  disconnectSheet.hidden = !sync.enabled;
  if (sync.lastSyncAt) {
    const label = sync.lastSyncStatus === 'synced' ? 'Last sync' : 'Last attempt';
    imageSyncSummary.textContent = `${label}: ${new Date(sync.lastSyncAt).toLocaleString()}${sync.lastSyncError ? ` · ${sync.lastSyncError}` : ''}`;
  } else {
    imageSyncSummary.textContent = sync.enabled ? 'Sheet saved. Preview it before applying changes.' : 'No sheet connected.';
  }
}

async function reloadImageAdmin() {
  const next = await getImageAdmin();
  admin = next;
  images = next.images;
  assets = next.assets;
  render();
  renderImageSync(next.sync);
}

function policyLabel(slug) { return slug === 'privacy' ? 'Privacy Policy' : 'Terms of Service'; }

function renderPolicies() {
  const fragment = document.createDocumentFragment();
  POLICY_SLUGS.forEach(slug => {
    const policy = policies[slug];
    const form = createElement('form', { className: 'policy-card', dataset: { slug: slug } });
    const heading = createElement('div', { className: 'policy-card-heading' }, [
      createElement('p', { className: 'eyebrow', textContent: 'Editable public page' }),
      createElement('h3', { textContent: policyLabel(slug) }),
      createElement('p', { className: 'policy-card-date', textContent: `Last saved ${formatPolicyDate(policy.updatedAt)}` }),
    ]);
    const title = createElement('input', { id: `policy-${slug}-title`, name: 'title', type: 'text', value: policy.title, maxLength: 120, required: true });
    const intro = createElement('textarea', { id: `policy-${slug}-intro`, name: 'intro', rows: 3, maxLength: 800, required: true });
    intro.value = policy.intro;
    const body = createElement('textarea', { id: `policy-${slug}-body`, name: 'body', rows: 18, maxLength: 50000, required: true });
    body.value = policy.body;
    const fields = [
      createElement('label', { htmlFor: title.id, textContent: 'Page title' }, [title]),
      createElement('label', { htmlFor: intro.id, textContent: 'Introduction' }, [intro]),
      createElement('label', { htmlFor: body.id, textContent: 'Policy text' }, [body]),
    ];
    const save = createElement('button', { className: 'button button-dark', type: 'submit', textContent: 'Save policy ↗' });
    const help = createElement('p', { className: 'policy-editor-help', textContent: 'Plain text only. Use blank lines for paragraphs and ## for section headings.' });
    form.append(heading, ...fields, help, save);
    form.addEventListener('submit', savePolicyForm);
    fragment.append(form);
  });
  policyGrid.replaceChildren(fragment);
  policyGrid.setAttribute('aria-busy', 'false');
}

function experienceField(form, label, name, value, type = 'textarea') {
  const id = `experience-${form.dataset.slug}-${name}`;
  const control = createElement(type === 'input' ? 'input' : 'textarea', {
    id,
    name,
    ...(type === 'input' ? { type: 'text' } : { rows: name === 'shortDescription' ? 2 : 3 }),
  });
  control.value = value || '';
  return createElement('label', { htmlFor: id, textContent: label }, [control]);
}

function renderExperiences() {
  if (!experienceGrid) return;
  const imageOptions = ASSET_SLOTS.filter(slot => slot.key.startsWith('service_') || slot.key.startsWith('recipe'));
  const fragment = document.createDocumentFragment();
  experiences.forEach(item => {
    const form = createElement('form', { className: 'experience-editor-card', dataset: { slug: item.slug } });
    const heading = createElement('div', { className: 'experience-editor-heading' }, [
      createElement('p', { className: 'eyebrow', textContent: `Editable experience / ${item.slug}` }),
      createElement('h3', { textContent: item.name }),
    ]);
    const fields = [
      experienceField(form, 'Service name', 'name', item.name, 'input'),
      experienceField(form, 'Seasonal label', 'season', item.season, 'input'),
      experienceField(form, 'Short description', 'shortDescription', item.shortDescription),
      experienceField(form, 'Experience', 'experience', item.experience),
      experienceField(form, 'Ideal for', 'idealFor', item.idealFor),
      experienceField(form, 'Seasonal connection', 'seasonalConnection', item.seasonalConnection),
      experienceField(form, 'What Telah brings', 'brings', item.brings),
      experienceField(form, 'CTA label', 'cta', item.cta, 'input'),
      experienceField(form, 'Link', 'link', item.link || '#booking', 'input'),
    ];
    const imageId = `experience-${item.slug}-imageKey`;
    const imageSelect = createElement('select', { id: imageId, name: 'imageKey' });
    imageOptions.forEach(slot => imageSelect.append(createElement('option', { value: slot.key, textContent: slot.label })));
    imageSelect.value = item.imageKey;
    fields.push(createElement('label', { htmlFor: imageId, textContent: 'Image slot' }, [imageSelect]));
    const order = createElement('input', { id: `experience-${item.slug}-displayOrder`, name: 'displayOrder', type: 'number', min: '0', max: '999', value: item.displayOrder });
    fields.push(createElement('label', { htmlFor: order.id, textContent: 'Display order' }, [order]));
    const published = createElement('input', { id: `experience-${item.slug}-published`, name: 'published', type: 'checkbox', checked: item.published !== false });
    fields.push(createElement('label', { className: 'experience-published', htmlFor: published.id, textContent: 'Published on the homepage' }, [published]));
    const save = createElement('button', { className: 'button button-dark', type: 'submit', textContent: 'Save experience ↗' });
    form.append(heading, ...fields, save);
    form.addEventListener('submit', saveExperienceForm);
    fragment.append(form);
  });
  experienceGrid.replaceChildren(fragment);
  experienceGrid.setAttribute('aria-busy', 'false');
}

async function saveExperienceForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  form.setAttribute('aria-busy', 'true');
  setExperienceStatus(`Saving ${form.elements.name.value}…`);
  try {
    const saved = await saveExperience(form.dataset.slug, {
      name: form.elements.name.value,
      season: form.elements.season.value,
      shortDescription: form.elements.shortDescription.value,
      experience: form.elements.experience.value,
      idealFor: form.elements.idealFor.value,
      seasonalConnection: form.elements.seasonalConnection.value,
      brings: form.elements.brings.value,
      cta: form.elements.cta.value,
      link: form.elements.link.value,
      imageKey: form.elements.imageKey.value,
      displayOrder: form.elements.displayOrder.value,
      published: form.elements.published.checked,
    });
    experiences = experiences.map(item => item.slug === saved.slug ? saved : item).sort((a, b) => a.displayOrder - b.displayOrder);
    renderExperiences();
    setExperienceStatus('Experience saved and live.');
  } catch (error) {
    console.error('[Healthier Chef experience editor] save failed', error);
    setExperienceStatus(error.message || 'The experience could not be saved.', true);
    submit.disabled = false;
    form.setAttribute('aria-busy', 'false');
  }
}

async function savePolicyForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const slug = form.dataset.slug;
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  form.setAttribute('aria-busy', 'true');
  setPolicyStatus(`Saving ${policyLabel(slug).toLowerCase()}…`);
  try {
    const policy = await savePolicy(slug, {
      title: form.elements.title.value,
      intro: form.elements.intro.value,
      body: form.elements.body.value,
    });
    policies = { ...policies, [slug]: policy };
    renderPolicies();
    setPolicyStatus(`${policyLabel(slug)} saved and live.`);
  } catch (error) {
    console.error('[Healthier Chef policy editor] save failed', error);
    setPolicyStatus(error.message || 'The policy could not be saved.', true);
    submit.disabled = false;
    form.setAttribute('aria-busy', 'false');
  }
}

function selectImage(slot, input, preview, fileName) {
  const file = input.files[0];
  const error = validateImageFile(file);
  revokePreview(slot.key);
  if (error) {
    input.value = '';
    fileName.textContent = error;
    setStatus(error, true);
    return;
  }
  const previewUrl = URL.createObjectURL(file);
  previewUrls.set(slot.key, previewUrl);
  preview.src = previewUrl;
  fileName.textContent = `${file.name} · ${formatBytes(file.size)}`;
  setStatus(`Ready to publish ${slot.label}.`);
}

async function uploadImage(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const key = form.dataset.key;
  const file = form.querySelector('input[type="file"]').files[0];
  const error = validateImageFile(file);
  if (error) return setStatus(error, true);
  busyKeys.add(key);
  form.setAttribute('aria-busy', 'true');
  form.querySelectorAll('button, input').forEach(control => { control.disabled = true; });
  setStatus(`Publishing ${file.name}…`);
  try {
    const result = await replaceSiteImage(key, file);
    images = { ...images, [key]: result.url };
    revokePreview(key);
    await reloadImageAdmin();
    setStatus('Image published. It will appear across the site shortly.');
  } catch (error) {
    console.error('[Healthier Chef image library] publish failed', error);
    setStatus(error.message || 'The image could not be published. Please try again.', true);
    form.setAttribute('aria-busy', 'false');
    form.querySelectorAll('button, input').forEach(control => { control.disabled = false; });
  } finally {
    busyKeys.delete(key);
  }
}

async function resetImage(event) {
  const key = event.currentTarget.closest('.asset-form').dataset.key;
  const slot = ASSET_SLOTS.find(item => item.key === key);
  if (!slot || busyKeys.has(key) || !window.confirm(`Restore the original ${slot.label.toLowerCase()}?`)) return;
  busyKeys.add(key);
  setStatus(`Restoring ${slot.label.toLowerCase()}…`);
  try {
    await restoreSiteImage(key);
    delete images[key];
    revokePreview(key);
    await reloadImageAdmin();
    setStatus('Original image restored.');
  } catch (error) {
    console.error('[Healthier Chef image library] restore failed', error);
    setStatus(error.message || 'The original image could not be restored.', true);
  } finally {
    busyKeys.delete(key);
  }
}

async function setupIdentityLogin() {
  if (!identityLogin) return;
  try {
    const response = await fetch('/api/admin-eligibility', { credentials: 'same-origin' });
    if (!response.ok) return;
    const body = await response.json();
    identityLogin.hidden = false;
    identityLogin.textContent = `Continue as @${body.username} ↗`;
  } catch {
    identityLogin.hidden = true;
  }
}

async function start() {
  try {
    admin = await getImageAdmin();
    images = admin.images;
    assets = admin.assets;
    showApp();
    render();
    renderImageSync(admin.sync);
    setStatus(`Signed in as ${admin.email}. Your site images are ready to manage.`);
    try {
      policies = await getAdminPolicies();
      renderPolicies();
      setPolicyStatus('Policy pages are ready to edit.');
    } catch (error) {
      policyGrid.replaceChildren();
      policyGrid.setAttribute('aria-busy', 'false');
      setPolicyStatus(error.message || 'The policy editor could not load.', true);
    }
    try {
      experiences = await getAdminExperiences();
      renderExperiences();
      setExperienceStatus('Culinary experiences are ready to edit.');
    } catch (error) {
      experienceGrid?.replaceChildren();
      experienceGrid?.setAttribute('aria-busy', 'false');
      setExperienceStatus(error.message || 'The experience editor could not load.', true);
    }
  } catch (error) {
    grid.replaceChildren();
    showLogin(error.message.includes('Sign in') ? '' : error.message);
  }
}

identityLogin?.addEventListener('click', async () => {
  identityLogin.disabled = true;
  setLoginStatus('Signing in…');
  try {
    const response = await fetch('/api/admin-identity-login', { method: 'POST', credentials: 'same-origin' });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'Admin sign in failed.');
    await start();
  } catch (error) {
    setLoginStatus(error.message, true);
  } finally {
    identityLogin.disabled = false;
  }
});

imageSyncForm.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = imageSyncForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  setImageSyncStatus('Saving sheet URL…');
  try {
    const result = await saveImageSyncSettings(imageSheetUrl.value.trim());
    renderImageSync(result.sync);
    setImageSyncStatus('Sheet URL saved. Preview the changes before syncing.');
  } catch (error) {
    setImageSyncStatus(error.message, true);
  } finally {
    submit.disabled = false;
  }
});

previewSheet.addEventListener('click', async () => {
  previewSheet.disabled = true;
  setImageSyncStatus('Reading the sheet…');
  try {
    const result = await previewImageSheet();
    imageSyncSummary.textContent = `${result.changedCount} of ${result.rowCount} asset rows would change: ${result.changedKeys.join(', ') || 'none'}.`;
    setImageSyncStatus('Preview ready. Nothing has been changed.');
  } catch (error) {
    setImageSyncStatus(error.message, true);
    imageSyncSummary.textContent = '';
  } finally {
    previewSheet.disabled = false;
  }
});

syncSheet.addEventListener('click', async () => {
  if (!imageSync.enabled || !window.confirm('Apply every valid row from the connected sheet?')) return;
  syncSheet.disabled = true;
  setImageSyncStatus('Syncing the sheet…');
  try {
    await syncImageSheet();
    await reloadImageAdmin();
    setImageSyncStatus('Sheet synced. Images and metadata are live.');
  } catch (error) {
    setImageSyncStatus(error.message, true);
  } finally {
    syncSheet.disabled = false;
  }
});

downloadCsv.addEventListener('click', async () => {
  downloadCsv.disabled = true;
  setImageSyncStatus('Preparing the CSV…');
  try {
    await downloadImageCatalog();
    setImageSyncStatus('CSV downloaded.');
  } catch (error) {
    setImageSyncStatus(error.message, true);
  } finally {
    downloadCsv.disabled = false;
  }
});

disconnectSheet.addEventListener('click', async () => {
  if (!window.confirm('Disconnect the sheet and restore the previous backend-managed images?')) return;
  disconnectSheet.disabled = true;
  setImageSyncStatus('Disconnecting sheet…');
  try {
    const result = await disconnectImageSheet();
    images = result.images || {};
    assets = result.assets || {};
    render();
    renderImageSync(result.sync);
    setImageSyncStatus('Sheet disconnected. Previous image overrides are active again.');
  } catch (error) {
    setImageSyncStatus(error.message, true);
  } finally {
    disconnectSheet.disabled = false;
  }
});

setupIdentityLogin();
start();
