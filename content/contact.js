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
