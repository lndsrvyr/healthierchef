import { formatPolicyDate, loadPolicies, renderPolicyBody } from './policies.js';

const slug = document.body.dataset.policy;
const mount = document.querySelector('#policyPage');

async function render() {
  if (!mount || !['privacy', 'terms'].includes(slug)) throw new Error('Policy page configuration is invalid.');
  const policy = (await loadPolicies())[slug];
  document.title = `${policy.title} | Healthier Chef`;
  const intro = document.createElement('p');
  intro.className = 'policy-intro';
  intro.textContent = policy.intro;
  const updated = document.createElement('p');
  updated.className = 'policy-updated';
  updated.textContent = `Last updated ${formatPolicyDate(policy.updatedAt)}`;
  const body = document.createElement('div');
  body.className = 'policy-body';
  renderPolicyBody(body, policy.body);
  mount.replaceChildren(intro, updated, body);
}

document.addEventListener('DOMContentLoaded', () => {
  render().catch(error => {
    console.error('[Healthier Chef policy] render failed', error);
    if (mount) mount.textContent = 'This policy is temporarily unavailable. Please try again shortly.';
  });
});
