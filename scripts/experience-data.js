const fallbackExperiences = [
  {
    slug: 'weekly-meal-plans',
    name: 'Health-supportive weekly meal plans',
    season: 'Year-round / every season',
    shortDescription: 'Ongoing, practical cooking designed to bring more ease and nourishment to real life.',
    experience: 'A thoughtful rhythm of seasonal meals, prepared with care and shaped around the way your household actually eats.',
    idealFor: 'People looking for a steadier, more nourishing kitchen routine.',
    seasonalConnection: 'Year-round nourishment, with warming food in winter and fresh produce in summer.',
    brings: 'Personalized planning, seasonal cooking, and food that is ready to live with you.',
    cta: 'Inquire about weekly cooking',
    link: '#booking',
    imageKey: 'service_meal_plans',
    image: 'assets/experiences/meal-plans.webp',
    alt: 'A colorful bowl of cooked seasonal vegetables',
    displayOrder: 3,
    published: true,
  },
  {
    slug: 'flower-to-table',
    name: 'Flower-to-table dinner parties',
    season: 'Year-round / intimate gatherings',
    shortDescription: 'Seasonal food, flowers, and a beautiful table brought together for an evening worth lingering over.',
    experience: 'A warm, intimate dinner shaped around your people, your home, and the feeling you want the evening to hold.',
    idealFor: 'Celebrations, intimate dinners, and gatherings that call for a little more beauty, in any season.',
    seasonalConnection: 'Summer opens the door to flowers, abundant produce, and long evenings around the table.',
    brings: 'A considered menu, a sense of occasion, and hospitality that feels personal rather than formal.',
    cta: 'Create a flower-to-table dinner',
    link: '#booking',
    imageKey: 'service_flower_table',
    image: 'assets/photos/service_flower_table.jpg',
    alt: 'A dining table set beside a jar of fresh yellow flowers',
    displayOrder: 1,
    published: true,
  },
  {
    slug: 'year-round-catering',
    name: 'Year-round catering',
    season: 'Autumn / seasonal gatherings',
    shortDescription: 'Flexible, seasonal cooking for gatherings, celebrations, and private occasions throughout the year.',
    experience: 'A menu that meets the shape of your gathering, from generous shared plates to a more intimate table.',
    idealFor: 'Private events and seasonal occasions that want food with a clear point of view.',
    seasonalConnection: 'Autumn brings a natural spirit of gathering, generous tables, and food made to share.',
    brings: 'Thoughtful menu planning, beautiful food, and a calm presence around the details that matter.',
    cta: 'Inquire about catering',
    link: '#booking',
    imageKey: 'service_catering',
    image: 'assets/photos/service_catering.jpg',
    alt: 'Plated dishes set out along the table at a catered event',
    displayOrder: 4,
    published: true,
  },
  {
    slug: 'retreats-classes',
    name: 'Retreats & classes',
    season: 'Spring / cooking and learning',
    shortDescription: 'A seasonal space for cooking, nourishment, gathering, and learning together.',
    experience: 'A slower kind of gathering where food becomes a way to practice attention, share knowledge, and enjoy the season.',
    idealFor: 'People who want to learn, cook, and spend meaningful time around food.',
    seasonalConnection: 'Spring invites fresh starts, generous learning, and the energy of coming together.',
    brings: 'Seasonal perspective, approachable technique, and an atmosphere that leaves room to participate.',
    cta: 'Ask about retreats & classes',
    link: '#booking',
    imageKey: 'service_retreats',
    image: 'assets/photos/service_retreats.jpg',
    alt: 'A slice of dark cake with crumble and cream',
    displayOrder: 2,
    published: true,
  },
];

const imageFallbacks = {
  service_meal_plans: 'assets/experiences/meal-plans.webp',
  service_flower_table: 'assets/photos/service_flower_table.jpg',
  service_catering: 'assets/photos/service_catering.jpg',
  service_retreats: 'assets/photos/service_retreats.jpg',
  recipe1: 'assets/photos/recipe1.jpg',
  recipe2: 'assets/textures/recipe2.png',
  recipe3: 'assets/textures/recipe3.png',
  recipe4: 'assets/textures/recipe4.png',
  recipe5: 'assets/textures/hero-beets.jpg',
};

function normalizeExperiences(value, includeUnpublished = false) {
  if (!Array.isArray(value)) return [];
  return value
    .filter(item => item && typeof item === 'object' && (includeUnpublished || item.published !== false))
    .map((item, index) => ({
      ...item,
      image: item.image || imageFallbacks[item.imageKey] || 'assets/photos/recipe1.jpg',
      displayOrder: Number(item.displayOrder) || index + 1,
      published: item.published !== false,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function loadExperiences() {
  let experiences = fallbackExperiences;
  try {
    const response = await fetch('/content/experiences.json', { credentials: 'same-origin' });
    if (response.ok) experiences = normalizeExperiences(await response.json());
  } catch (error) {
    console.warn('[Healthier Chef experiences] static fallback unavailable', error);
  }
  try {
    const response = await fetch('/api/site-experiences', { credentials: 'same-origin' });
    if (response.ok) {
      const body = await response.json();
      const live = normalizeExperiences(body.experiences);
      if (live.length) experiences = live;
    }
  } catch (error) {
    console.warn('[Healthier Chef experiences] live service unavailable', error);
  }
  return experiences;
}

export async function getAdminExperiences() {
  const response = await fetch('/api/site-experiences', { credentials: 'same-origin' });
  if (!response.ok) throw new Error('The experience editor is unavailable right now.');
  return normalizeExperiences((await response.json()).experiences, true);
}

export async function saveExperience(slug, experience) {
  const response = await fetch(`/api/site-experiences/${encodeURIComponent(slug)}`, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(experience),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'The experience could not be saved.');
  return result.experience;
}

export { fallbackExperiences };
