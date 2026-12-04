export const POLICY_SLUGS = ['privacy', 'terms'];

const fallbackPolicies = {
  privacy: { slug: 'privacy', title: 'Privacy Policy', intro: 'Healthier Chef respects your privacy. This policy explains what information this site collects, why it is used, and the choices available to you.', updatedAt: '2026-08-11T00:00:00.000Z', body: '## Information we collect\n\nWhen you submit a booking inquiry, we may receive your name, email address, location, service preferences, and any details you choose to share.\n\n## How we use information\n\nWe use inquiry details to respond to requests, plan services, and communicate about an experience you asked about.\n\n## Contact\n\nQuestions about this policy can be sent to hello@handmadeorganic.com.' },
  terms: { slug: 'terms', title: 'Terms of Service', intro: 'These terms describe the basic rules for using the Healthier Chef website and requesting private chef services through it.', updatedAt: '2026-08-11T00:00:00.000Z', body: '## Using this site\n\nYou may use this site for lawful, personal, and informational purposes.\n\n## Inquiries and services\n\nSubmitting an inquiry does not create a booking or guarantee availability. Services, menus, pricing, dates, locations, dietary accommodations, and cancellation terms are confirmed separately in writing.\n\n## Changes and contact\n\nWe may update these terms as the site or services change. Questions can be sent to hello@handmadeorganic.com.' },
};

function normalizeCollection(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(POLICY_SLUGS.filter(slug => value[slug]).map(slug => [slug, { ...fallbackPolicies[slug], ...value[slug], slug }]));
}

export async function loadPolicies() {
  let policies = fallbackPolicies;
  try {
    const response = await fetch('/content/policies.json', { credentials: 'same-origin' });
    if (response.ok) policies = { ...policies, ...normalizeCollection(await response.json()) };
  } catch (error) {
    console.warn('[Healthier Chef policies] static fallback unavailable', error);
  }
  try {
    const response = await fetch('/api/site-policies', { credentials: 'same-origin' });
    if (response.ok) policies = { ...policies, ...normalizeCollection((await response.json()).policies) };
  } catch (error) {
    console.warn('[Healthier Chef policies] live policy service unavailable', error);
  }
  return policies;
}

export async function getAdminPolicies() {
  const response = await fetch('/api/site-policies', { credentials: 'same-origin' });
  if (!response.ok) throw new Error('The policy editor is unavailable right now.');
  return normalizeCollection((await response.json()).policies);
}

export async function savePolicy(slug, policy) {
  if (!POLICY_SLUGS.includes(slug)) throw new Error('That policy is not editable.');
  const response = await fetch(`/api/site-policies/${encodeURIComponent(slug)}`, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: policy.title, intro: policy.intro, body: policy.body }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'The policy could not be saved.');
  return result.policy;
}

export function renderPolicyBody(root, body) {
  root.replaceChildren();
  String(body || '').split(/\n\s*\n/).map(block => block.trim()).filter(Boolean).forEach(block => {
    const lines = block.split('\n').map(line => line.trim()).filter(Boolean);
    if (lines[0]?.startsWith('## ')) {
      const heading = document.createElement('h2');
      heading.textContent = lines[0].slice(3);
      root.append(heading);
      lines.slice(1).forEach(line => {
        const paragraph = document.createElement('p');
        paragraph.textContent = line;
        root.append(paragraph);
      });
      return;
    }
    if (lines.every(line => line.startsWith('- '))) {
      const list = document.createElement('ul');
      lines.forEach(line => { const item = document.createElement('li'); item.textContent = line.slice(2); list.append(item); });
      root.append(list);
      return;
    }
    const paragraph = document.createElement('p');
    paragraph.textContent = lines.join('\n');
    root.append(paragraph);
  });
}

export function formatPolicyDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Current version' : new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(date);
}
