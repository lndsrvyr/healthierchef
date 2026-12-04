// Service catalog: the ONE source for service pages (services/*.html, built by
// scripts/build-services.mjs), the homepage service cards, the services
// overview (shop.html), and the inquiry form's service choices.
//
// Copy is drawn from text this site already published (v73: shop.html, FAQ,
// experiences, testimonials). Statements that are business claims carry an
// entry in `pendingApproval` and are listed in docs/OWNER_APPROVALS.md.
//
// IDs are part of public URLs (inquire.html?service=<id>) and are validated
// by server.js (SERVICE_IDS). Never rename one; add an alias instead.

export const SERVICES = [
  {
    id: 'weekly-meals',
    name: 'Weekly meal plans',
    longName: 'Health-supportive weekly meal plans',
    page: 'services/weekly-meals.html',
    eyebrow: 'Weekly · cooked and delivered',
    summary: 'Telah plans a menu for your household, shops, cooks, and delivers ready-to-heat meals.',
    image: 'assets/experiences/meal-plans.webp',
    imageKey: 'service_meal_plans',
    alt: 'A colorful bowl of cooked seasonal vegetables',
    cta: 'Ask about weekly meals',
    partyLabel: 'Household size',
    partyHint: 'e.g. 2 adults, 1 child',
    dateLabel: 'Preferred start week',
    included: [
      'A consultation about your household, tastes, and dietary needs',
      'A menu written for you or your family',
      'Shopping at co-ops, quality stores, and farmers’ markets',
      'Cooking, then delivery of ready-to-heat meals',
      'Gluten-free, whole-food cooking, with vegan meals or organic animal protein',
    ],
    whoFor: 'Busy households and anyone who wants a steadier, more nourishing weekly routine without the shopping and prep.',
    details: 'It’s focused on anti-inflammatory meal plans, using curated vegetarian, vegan, and organic animal protein dishes. Telah works with all diets and offers custom-made, artisanal, rustic-style traditional foods from all cultures.',
    logistics: [
      'Available year-round, in every season.',
      'Meals are cooked and delivered to your door.',
      'Telah recommends at least three months, since the plan works best as a regular way of eating.',
      'Delivery is listed for the towns marked below; ask about anywhere else.',
    ],
    quote: 'Pricing depends on household size, how often you would like meals, and travel. Your quote follows the consultation, once the menu and schedule are clear.',
    process: [
      ['Inquire', 'Tell Telah where you are, who is eating, and when you would like to start.'],
      ['Consult', 'A conversation about tastes, dietary needs, and how the week should feel.'],
      ['Menu & quote', 'A menu written for your household, with pricing for the schedule you choose.'],
      ['Shop & cook', 'Ingredients from co-ops, quality stores, and farmers’ markets.'],
      ['Deliver', 'Ready-to-heat meals arrive, week after week.'],
    ],
    testimonials: ['Stacey Platt', 'Marilyn'],
    pendingApproval: ['Three-month recommendation', 'Delivery towns', 'Gluten-free default (allergen/cross-contact wording)'],
  },
  {
    id: 'private-dinners',
    name: 'Private dinners',
    longName: 'In-home private chef dinners & dinner parties',
    page: 'services/private-dinners.html',
    eyebrow: 'In your home',
    summary: 'A menu planned around your people and your occasion, cooked and served in your home or venue.',
    image: 'assets/photos/service_flower_table.jpg',
    imageKey: 'service_flower_table',
    alt: 'A dining table set beside a jar of fresh yellow flowers',
    cta: 'Ask about a private dinner',
    partyLabel: 'Number of guests',
    partyHint: 'e.g. 8 guests',
    dateLabel: 'Date of the dinner',
    included: [
      'A menu planned around your guests, the occasion, and dietary needs',
      'Shopping, cooking, and serving in your kitchen',
      'Flower-to-table dinner parties: seasonal food, flowers, and a beautiful table',
      'Gluten-free, whole-food menus by default',
    ],
    whoFor: 'Birthdays, anniversaries, family visits, quiet dinners, and summer evenings with friends.',
    logistics: [
      'Available year-round, in every season, not only in summer.',
      'Cooked and served in your home or venue.',
      'Share the date, the number of guests, and the town.',
      'Travel outside Troy is quoted with your inquiry.',
    ],
    quote: 'Pricing depends on the number of guests, the menu, and travel. Telah replies with a quote after learning about the occasion.',
    process: [
      ['Inquire', 'Share the date, guest count, and town.'],
      ['Consult', 'Talk through the occasion, guests, and dietary needs.'],
      ['Menu & quote', 'A seasonal menu and a quote for your table.'],
      ['Shop & cook', 'Telah shops and cooks in your kitchen.'],
      ['Serve', 'Dinner is served; you stay with your guests.'],
    ],
    testimonials: ['Suzanne'],
    variants: { 'flower-to-table': 'Flower-to-table dinner party' },
    pendingApproval: ['Flower-to-table listed as a kind of private dinner (taxonomy)', 'Serving staff / cleanup scope (not stated)', 'Travel quoting'],
  },
  {
    id: 'retreats-classes',
    name: 'Retreats & classes',
    longName: 'Retreat cooking & cooking classes',
    page: 'services/retreats-classes.html',
    eyebrow: 'Cooking and learning together',
    summary: 'Retreat cooking across the Catskills and Hudson Valley, and hands-on classes in whole-food cooking.',
    image: 'assets/photos/service_retreats.jpg',
    imageKey: 'service_retreats',
    alt: 'A slice of dark cake with crumble and cream',
    cta: 'Ask about a retreat or class',
    partyLabel: 'Group size',
    partyHint: 'e.g. 12 participants',
    dateLabel: 'Dates',
    included: [
      'Menus planned around your group and retreat schedule',
      'Hands-on classes in whole-food, anti-inflammatory cooking',
      'Gluten-free, whole-food cooking',
    ],
    whoFor: 'Wellness retreats, small groups, and anyone who wants to learn to cook this way at home.',
    logistics: [
      'Share the dates, group size, and venue.',
      'Retreat cooking is listed for the Catskills, Hudson Valley, Berkshires, and southern Vermont; ask about anywhere else.',
    ],
    quote: 'Pricing depends on group size, the number of meals or sessions, and travel. Telah replies with a quote for your dates.',
    process: [
      ['Inquire', 'Share dates, group size, and the venue.'],
      ['Consult', 'Plan the meals or class around your group.'],
      ['Menu & quote', 'A plan and a quote for your dates.'],
      ['Cook or teach', 'Telah cooks for the retreat or leads the class.'],
    ],
    testimonials: ['Suzanne'],
    pendingApproval: ['Class format, size, and location (not stated)', 'Retreat towns'],
  },
  {
    id: 'catering',
    name: 'Catering',
    longName: 'Year-round catering',
    page: 'services/catering.html',
    eyebrow: 'Gatherings · year-round',
    summary: 'Generous shared plates or a more intimate table, planned around your event and your guests’ dietary needs.',
    image: 'assets/photos/service_catering.jpg',
    imageKey: 'service_catering',
    alt: 'Plated dishes set out along the table at a catered event',
    cta: 'Ask about catering',
    partyLabel: 'Number of guests',
    partyHint: 'e.g. 30 guests',
    dateLabel: 'Event date',
    included: [
      'A menu planned around your event and guests’ dietary needs',
      'Shared plates or a more intimate table service',
      'Gluten-free, whole-food menus',
    ],
    whoFor: 'Private events, wellness gatherings, celebrations, and seasonal occasions.',
    logistics: [
      'Available year-round. Each menu is custom, and can follow the season or the event.',
      'Share the date, the venue or town, and the expected guest count.',
      'Catering is listed for the towns marked below; ask about anywhere else.',
    ],
    quote: 'Pricing depends on guest count, the format of the meal, and travel. Telah replies with a quote once the event details are clear.',
    process: [
      ['Inquire', 'Share the date, venue, and guest count.'],
      ['Consult', 'Talk through the format, guests, and dietary needs.'],
      ['Menu & quote', 'A menu and a quote for your event.'],
      ['Cook', 'Seasonal, whole-food dishes prepared for the day.'],
      ['Deliver or serve', 'Food arrives ready for your gathering.'],
    ],
    testimonials: [],
    pendingApproval: ['Minimum/maximum guest counts (not stated)', 'Staffing, rentals, and setup scope (not stated)', 'Catering towns'],
  },
];

export const NOT_SURE = { id: 'not-sure', name: 'I’m not sure yet', partyLabel: 'Number of people', partyHint: 'e.g. 2, or 12 guests', dateLabel: 'Date or start week' };

export const SERVICE_BY_ID = Object.fromEntries([...SERVICES, NOT_SURE].map(service => [service.id, service]));

// Old identifiers and labels that may arrive from published links, the v73
// homepage cards, the admin experience editor, or a visitor's stored queue.
export const SERVICE_ALIASES = {
  'weekly-meal-plans': 'weekly-meals',
  'health-supportive weekly meal plans': 'weekly-meals',
  'flower-to-table': 'private-dinners',
  'flower-to-table dinner party': 'private-dinners',
  'flower-to-table dinner parties': 'private-dinners',
  'in-home private chef dinner': 'private-dinners',
  'in-home-private-chef': 'private-dinners',
  'private-dinner': 'private-dinners',
  'year-round-catering': 'catering',
  'year-round catering': 'catering',
  'retreat or class': 'retreats-classes',
  'retreats-and-classes': 'retreats-classes',
  'retreats & classes': 'retreats-classes',
};

// Returns { id, variant } for a known service, or null.
export function resolveService(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  if (SERVICE_BY_ID[raw]) return { id: raw, variant: '' };
  const key = raw.toLowerCase();
  const id = SERVICE_BY_ID[key] ? key : SERVICE_ALIASES[key];
  if (!id) return null;
  return { id, variant: key === 'flower-to-table' || key.startsWith('flower-to-table ') ? 'flower-to-table' : '' };
}

export const inquiryHref = (id, prefix = '') => `${prefix}inquire.html${id ? `?service=${encodeURIComponent(id)}` : ''}`;
