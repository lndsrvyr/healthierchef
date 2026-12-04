// Short testimonial excerpts: whole sentences from the start of the client's
// own words, never rewritten. Used by the homepage (browser) and the static
// page builders (node), so it must stay free of browser APIs.
export function testimonialExcerpt(quote, max = 160) {
  const text = String(quote || '').replace(/\s+/g, ' ').trim();
  if (text.length <= max) return { short: text, truncated: false };
  const sentences = text.match(/[^.!?]+[.!?]+["”’)]*\s*/g) || [text];
  let short = '';
  for (const sentence of sentences) {
    if ((short + sentence).trim().length > max) break;
    short += sentence;
  }
  short = short.trim() || `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
  return { short, truncated: short.length < text.length };
}

export const testimonialAttribution = item => `${item.authorName}${item.organization ? `, ${item.organization}` : ''}`;

// One card: short excerpt, attribution, and the full note behind a toggle.
// `esc` is the caller's HTML escaper (node build and browser share this).
export function testimonialCardHtml(item, esc) {
  const { short, truncated } = testimonialExcerpt(item.quote);
  return `<article class="testimonial-card" id="testimonial-${esc(item.id)}"><p class="quote-short">“${esc(short)}”</p><p class="testimonial-attribution">— ${esc(testimonialAttribution(item))}</p>${truncated ? `<details class="quote-full"><summary>Read the full note</summary><blockquote>“${esc(item.quote)}”</blockquote></details>` : ''}</article>`;
}
