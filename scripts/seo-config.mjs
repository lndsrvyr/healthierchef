// Single source of truth for search and AI-answer metadata. Edit here, then
// run `node scripts/build-seo.mjs` to rewrite every page's head, structured
// data, pre-rendered content, sitemap, robots.txt, and llms.txt.
import { SERVICE_AREAS, AREA_GROUPS, SERVICE_AREA_STATUS, areaLabel } from '../content/service-areas.js';
import { SERVICES } from '../content/services.js';
import { CONTACT } from '../content/contact.js';

// OWNER APPROVALS for machine-readable business facts (JSON-LD, llms.txt).
// Page copy is unchanged; these only control what structured data asserts.
// Flip each to true once the owner confirms it (docs/OWNER_APPROVALS.md).
export const APPROVED = {
  email: CONTACT.emailConfirmed,  // C1: hello@handmadeorganic.com is monitored
  credentials: false,             // B3: certifications as listed
  areaServed: SERVICE_AREAS_VERIFIED(), // A1: listed towns are real service areas
  sameAs: true,                   // B5: confirmed by owner 2026-12-01 (see SOCIAL below)
};
function SERVICE_AREAS_VERIFIED() { return SERVICE_AREA_STATUS.verified; }

const areasIn = group => SERVICE_AREAS.filter(area => area.group === group).map(area => area.city);
const areaSentence = () => AREA_GROUPS.map(group => `${group.name} (${areasIn(group.id).join(', ')})`).join('; ');

export const SITE = {
  name: 'Healthier Chef',
  // OWNER DECISION: the approved public host (e.g. 'https://healthierchef.com').
  // Empty = staging: every page gets <meta name="robots" content="noindex">,
  // robots.txt disallows everything, and canonical URLs, og:url/og:image, and
  // sitemap.xml are left out. Setting it makes the build emit all of those
  // for that host only. (Websim also sends `x-robots-tag: noindex`.)
  origin: '',
  // Public contact details. Empty values are omitted everywhere.
  email: CONTACT.emailConfirmed ? CONTACT.email : '',
  telephone: '+1-646-662-2371',
  founder: 'Telah Quemere',
  locality: 'Troy',
  region: 'NY',
  shareImage: 'assets/textures/hero-salmon.jpg',
  logo: 'assets/logo/logo.png',
  sameAs: ['https://healthierchef.blogspot.com/', 'https://www.instagram.com/handmadeorganicbytelah/', 'https://www.instagram.com/selfhealingwithtelah/'],
  description: 'Holistic private chef Telah Quemere cooks gluten-free, whole-food, anti-inflammatory meals in Troy, NY: weekly meal plans delivered, in-home private chef dinners, dinner parties, catering, retreats, and classes across the Capital Region, Saratoga, the Catskills, the Hudson Valley, the Berkshires, and southern Vermont.',
  areaServed: SERVICE_AREAS.map(area => (area.city.startsWith('The ') ? `${area.city}, ${area.state}` : areaLabel(area))),
  services: SERVICES.map(service => service.longName),
  credentials: ['Institute for Integrative Nutrition (2004)', 'Certified Drugless Practitioner', 'Certified Natural Health Professional (CNHP)', 'Quantum Reflex Analysis I & II'],
};

// Answers use only facts already published on the site. `home: true`
// questions also appear on the homepage; all appear on faq.html.
export const FAQ = [
  { home: true, question: 'What does Healthier Chef do?', answer: 'Healthier Chef is the holistic private chef service of Telah Quemere, based in Troy, NY. Telah plans, shops for, cooks, and delivers health-supportive weekly meals, and cooks in-home for private dinners, dinner parties, catering, retreats, and classes.' },
  { home: true, question: 'What areas does Healthier Chef serve?', answer: `Healthier Chef is based in Troy, NY. Listed areas: ${areaSentence()}. Which services are listed varies by town; availability and any travel cost are confirmed with each inquiry, including for towns not on the list.` },
  { home: true, question: 'Can you accommodate dietary needs and allergies?', answer: 'Yes. Cooking is gluten-free, whole-food, and anti-inflammatory by default, with vegan meals or organic animal protein, and no processed ingredients, GMOs, refined oils, or added salt. Menus are planned around each client, including vegetarian, dairy-free, and other needs discussed during your inquiry.' },
  { home: true, question: 'How do weekly meal plans work?', answer: 'After a consultation, Telah writes a menu for you or your family, shops at co-ops, quality stores, and farmers’ markets, cooks, and delivers ready-to-heat meals. She recommends at least three months, since the plan works best as a regular way of eating.' },
  { home: true, question: 'How much does a private chef cost?', answer: 'Pricing depends on the service, the number of people, how often you would like meals, and travel. Send an inquiry with your occasion, location, and dietary needs, and Telah will reply with a quote.' },
  { question: 'Do you cook in my home or deliver?', answer: 'Both. Weekly meal plans are cooked and delivered. Private dinners, dinner parties, and special occasions are cooked and served in your home or venue.' },
  { question: 'Do you cater events, retreats, and classes?', answer: 'Yes. Healthier Chef caters gatherings and celebrations year-round, cooks for wellness retreats, and teaches cooking classes, with gluten-free, whole-food menus planned around your group.' },
  { question: 'Who is Telah Quemere?', answer: 'Telah is a holistic private chef with 25 years of experience: two decades in Brooklyn, now based in Troy, NY. She trained at the Institute for Integrative Nutrition (2004), is a Certified Drugless Practitioner and Certified Natural Health Professional, and has completed Quantum Reflex Analysis I and II.' },
  { question: 'How far ahead should I book?', answer: 'For the best seasonal availability, reach out two to four weeks ahead. Shorter-notice requests are welcome when the calendar allows.' },
  { question: 'How do I book?', answer: 'Start an inquiry: choose a service (or “I’m not sure yet”), tell Telah your town and what you have in mind, and she will reply by email about availability and a quote. An inquiry does not book anything until you both agree.' },
  { question: 'Is Healthier Chef the same as Handmade Organic?', answer: 'Yes. Handmade Organic was the name of Telah’s service in Brooklyn; Healthier Chef is the same kitchen and the same chef, now based in Troy, NY.' },
  { question: 'Is this medical advice?', answer: 'No. Telah is a holistic chef and certified natural health professional, not a physician. Her cooking and writing are meant to support a healthy way of eating, not to diagnose or treat any condition. Please talk with your doctor before changing your diet to manage a health condition.' },
];

// The rice ball recipe published on the homepage.
export const FEATURED_RECIPE = {
  name: 'Japanese Rice Balls with Miso Ginger Dipping Sauce',
  description: 'Nori-wrapped rice balls filled with steamed kabocha squash or shredded chicken, served with a blended miso, ginger, and garlic dipping sauce.',
  image: 'assets/textures/rice-balls.jpg',
  recipeCuisine: 'Japanese',
  keywords: 'onigiri, rice balls, kabocha squash, miso ginger sauce, gluten-free',
  suitableForDiet: 'https://schema.org/GlutenFreeDiet',
  recipeIngredient: ['1 cup white rice or sushi rice', '1½ cups water', '1 cup steamed kabocha squash (or acorn squash), or 1 cup steamed shredded chicken breast', '2 sheets nori seaweed', '2 dashes ume plum vinegar or rice vinegar', '1½ tablespoons miso paste', '1 teaspoon shredded ginger', '4–5 tablespoons filtered water', '1 garlic clove (3 if making chicken)', '½ teaspoon honey (optional)', 'Coconut aminos (for chicken)', 'Green onion, for garnish'],
  recipeInstructions: ['Steam the rice. Steam the squash or roast it in the oven, then let cool.', 'Slow cook or steam the chicken breast until it is soft and shreds apart. Season with 3 tablespoons coconut aminos, garlic, ginger, and dried red pepper.', 'Season the rice with vinegar. Take a good handful of rice and fill the center with squash or chicken.', 'Once the ball is formed, cut 4-inch strips of nori and wrap them around the rice ball.', 'For the sauce, blend the miso paste, water, honey, shredded ginger, and garlic.', 'Garnish the plate with green onions and serve the sauce in a little bowl alongside.'],
};

// Per-page metadata. `title` is left out for index.html on purpose: its
// <title> is also the websim project name and must stay short.
export const PAGES = {
  'index.html': { description: 'Holistic private chef in Troy, NY. Gluten-free weekly meal plans delivered, dinner parties, and catering across Albany, Saratoga, the Catskills, and the Hudson Valley.', type: 'website', priority: '1.0' },
  'blog.html': { title: 'Healthy Recipes & Wellness Journal | Healthier Chef', description: 'Gluten-free recipes, detox and immune-support notes, and holistic wellness writing from private chef Telah Quemere.', priority: '0.8' },
  'faq.html': { title: 'Private Chef FAQ: Diets, Pricing & Areas | Healthier Chef', description: 'Answers about Healthier Chef’s weekly meal plans, dietary needs, pricing, booking, and the towns served from Troy, NY.', priority: '0.8' },
  'author/telah.html': { title: 'Telah Quemere, Holistic Private Chef | Healthier Chef', description: 'Meet Telah Quemere: 25 years as a holistic private chef in Brooklyn and Troy, NY, trained at the Institute for Integrative Nutrition.', type: 'profile', priority: '0.7' },
  'blog/tag/recipes.html': { title: 'Healthy Recipes | Healthier Chef Journal', description: 'Gluten-free, whole-food recipes from Healthier Chef: soups, pestos, smoothies, elixirs, and energy balls.', priority: '0.6' },
  'inquire.html': { title: 'Start an Inquiry | Healthier Chef', description: 'Ask Healthier Chef about availability for weekly meal plans, private dinners, catering, retreats, or classes in Troy, NY and nearby towns.', type: 'website', priority: '0.9' },
  ...Object.fromEntries(SERVICES.map(service => [service.page, { title: `${service.longName} | Healthier Chef`, type: 'website', priority: '0.9' }])),
  'shop.html': { title: 'Private Chef Services | Healthier Chef', description: 'Weekly meal plans delivered, in-home private chef, flower-to-table dinner parties, catering, retreats and classes from holistic chef Telah Quemere in Troy, NY.', priority: '0.8' },
  'sitemap.html': { title: 'Site Map | Healthier Chef', description: 'Every page on the Healthier Chef site: services, service areas, journal, FAQ, and policies.', priority: '0.3' },
  'privacy.html': { title: 'Privacy Policy | Healthier Chef', description: 'How Healthier Chef collects, uses, and protects the information you share in inquiries and on this site.', priority: '0.2' },
  'terms.html': { title: 'Terms of Service | Healthier Chef', description: 'The terms for using the Healthier Chef website and requesting private chef services.', priority: '0.2' },
  '404.html': { robots: 'noindex,follow' },
  'admin.html': { robots: 'noindex,nofollow' },
};

// Contact and social links shown in every page footer (owner-supplied 2026-12-01).
// The Facebook page's exact URL is unknown, so it opens a Facebook search for
// the page name; swap in the page URL once known.
export const CONNECT_HTML = '<div class="footer-connect"><p class="footer-connect-name">Telah Quemere, CNHP, AADP <span>Holistic Chef</span></p>'
  + '<nav aria-label="Contact and social"><a href="tel:+16466622371">646-662-2371</a>'
  + '<a href="https://healthierchef.com" target="_blank" rel="noopener">Healthierchef.com</a>'
  + '<a href="https://www.facebook.com/search/top?q=Handmade%20Organic%20by%20Telah" target="_blank" rel="noopener">Facebook: Handmade Organic by Telah</a>'
  + '<a href="https://www.instagram.com/handmadeorganicbytelah/" target="_blank" rel="noopener">Instagram: @handmadeorganicbytelah</a>'
  + '<a href="https://www.instagram.com/selfhealingwithtelah/" target="_blank" rel="noopener">Instagram: @selfhealingwithtelah</a></nav></div>';

// Shown in page footers and under every journal post.
export const DISCLAIMER = 'Healthier Chef shares food and wellness information for general education only. It is not medical advice and is not meant to diagnose, treat, or cure any condition. Please consult your healthcare provider before making changes to manage a health concern.';
