// Public contact details used by the inquiry page.
//
// `emailConfirmed` gates the "Prefer email?" fallback on the inquiry page and
// in its failure recovery. The address below is the one v73 already printed
// (footer, privacy policy), but it belongs to the former Handmade Organic
// brand and has not been confirmed as monitored. Flip to true only after the
// owner confirms it (docs/OWNER_APPROVALS.md, item C1).
export const CONTACT = {
  email: 'hello@handmadeorganic.com',
  emailConfirmed: false,
};

// Static form endpoints used when hosting without a backend (e.g. GitHub Pages).
// FormSubmit forwards AJAX submissions directly to telahq@gmail.com after a one-time
// email activation. Replace with a Formspree URL (https://formspree.io/f/<id>) or
// encrypted FormSubmit token if preferred.
export const FORM_ENDPOINTS = {
  inquiry: 'https://formsubmit.co/ajax/telahq@gmail.com',
  testimonial: 'https://formsubmit.co/ajax/telahq@gmail.com',
};

