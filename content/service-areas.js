// Service areas: the ONE source for the homepage coverage lookup, the location
// pages, the FAQ answer, structured data, and the inquiry form.
// Plain data, no browser APIs, so build scripts (node) and pages both import it.
//
// `services` lists only what this site already published for each town (the
// region copy on the homepage and each location page). It is NOT a verified
// service boundary: `verified: false` until the owner confirms it
// (docs/OWNER_APPROVALS.md). Pages word it as "listed" and confirm with each
// inquiry; nothing here promises availability, travel fees, or minimums.

export const SERVICE_AREA_STATUS = { verified: false, source: 'Published site copy, v73 (homepage regions + locations/*.html)' };

export const AREA_GROUPS = [
  { id: 'capital-region', name: 'Capital Region' },
  { id: 'saratoga-lake-george', name: 'Saratoga & Lake George' },
  { id: 'catskills-hudson-valley', name: 'Catskills & Hudson Valley' },
  { id: 'berkshires-vermont', name: 'Berkshires & southern Vermont' },
];

// copy: the short line shown when a visitor picks the area (published v73 copy).
export const SERVICE_AREAS = [
  { slug: 'troy-ny', city: 'Troy', state: 'NY', county: 'Rensselaer County', lat: 42.7284, lon: -73.6918, group: 'capital-region', home: true, services: ['weekly-meals', 'private-dinners', 'catering'], copy: 'Home base. Weekly meal plans, delivery, dinner parties, and catering.' },
  { slug: 'albany-ny', city: 'Albany', state: 'NY', county: 'Albany County', lat: 42.6526, lon: -73.7562, group: 'capital-region', services: ['weekly-meals', 'private-dinners', 'catering'], copy: 'Weekly health-supportive meals, in-home private chef service, and catering.' },
  { slug: 'east-greenbush-ny', city: 'East Greenbush', state: 'NY', county: 'Rensselaer County', lat: 42.5904, lon: -73.7029, group: 'capital-region', services: ['weekly-meals', 'private-dinners', 'catering'], copy: 'Minutes from home base: weekly meals, dinner parties, and catering.' },
  { slug: 'colonie-ny', city: 'Colonie', state: 'NY', county: 'Albany County', lat: 42.7318, lon: -73.7698, group: 'capital-region', services: ['weekly-meals', 'private-dinners', 'catering'], copy: 'Weekly nourishment delivered, in-home private chef service, and catering.' },
  { slug: 'loudonville-ny', city: 'Loudonville', state: 'NY', county: 'Albany County', lat: 42.7114, lon: -73.7367, group: 'capital-region', services: ['weekly-meals', 'private-dinners'], copy: 'Seasonal dinner parties and weekly cooking, prepared in or delivered to your home.' },
  { slug: 'bethlehem-ny', city: 'Bethlehem', state: 'NY', county: 'Albany County', lat: 42.6206, lon: -73.8787, group: 'capital-region', services: ['weekly-meals', 'private-dinners'], copy: 'Seasonal weekly meals and intimate dinners for Delmar and Slingerlands tables.' },
  { slug: 'niskayuna-ny', city: 'Niskayuna', state: 'NY', county: 'Schenectady County', lat: 42.8143, lon: -73.8804, group: 'capital-region', services: ['weekly-meals', 'private-dinners'], copy: 'Weekly meal plans for families, and intimate dinners that make healthy eating feel easy.' },
  { slug: 'schenectady-ny', city: 'Schenectady', state: 'NY', county: 'Schenectady County', lat: 42.8142, lon: -73.9396, group: 'capital-region', services: ['weekly-meals', 'private-dinners'], copy: 'Seasonal meal prep, family menus, and intimate gatherings.' },
  { slug: 'clifton-park-ny', city: 'Clifton Park', state: 'NY', county: 'Saratoga County', lat: 42.8926, lon: -73.7648, group: 'capital-region', services: ['weekly-meals', 'private-dinners'], copy: 'Health-supportive weekly meals delivered, plus private dinners at home.' },
  { slug: 'country-knolls-ny', city: 'Country Knolls', state: 'NY', county: 'Saratoga County', lat: 42.9131, lon: -73.8040, group: 'capital-region', services: ['weekly-meals', 'private-dinners'], copy: 'Weekly meal plans delivered, plus family dinners and small celebrations.' },
  { slug: 'saratoga-springs-ny', city: 'Saratoga Springs', state: 'NY', county: 'Saratoga County', lat: 43.0831, lon: -73.7846, group: 'saratoga-lake-george', services: ['weekly-meals', 'private-dinners', 'retreats-classes'], copy: 'Dinner parties for track season, celebrations, and weekly nourishment in the Spa City.' },
  { slug: 'lake-george-ny', city: 'Lake George', state: 'NY', county: 'Warren County', lat: 43.4262, lon: -73.7123, group: 'saratoga-lake-george', services: ['weekly-meals', 'private-dinners'], copy: 'Summer lake-house dinners, flower-to-table evenings, and food for a houseful of guests.' },
  { slug: 'windham-ny', city: 'Windham', state: 'NY', county: 'Greene County', lat: 42.3076, lon: -74.2540, group: 'catskills-hudson-valley', services: ['private-dinners', 'retreats-classes'], copy: 'Mountain-house dinners and retreat cooking in the northern Catskills.' },
  { slug: 'catskills-ny', city: 'The Catskills', state: 'NY', county: 'Catskill Mountains', lat: 42.12, lon: -74.40, group: 'catskills-hudson-valley', services: ['private-dinners', 'retreats-classes'], copy: 'Retreats, classes, and long-table dinners across the Catskill Mountains.' },
  { slug: 'woodstock-ny', city: 'Woodstock', state: 'NY', county: 'Ulster County', lat: 42.0409, lon: -74.1182, group: 'catskills-hudson-valley', services: ['private-dinners', 'retreats-classes'], copy: 'Flower-to-table dinner parties and retreat cooking for Woodstock gatherings.' },
  { slug: 'rhinebeck-ny', city: 'Rhinebeck', state: 'NY', county: 'Dutchess County', lat: 41.9276, lon: -73.9176, group: 'catskills-hudson-valley', services: ['weekly-meals', 'private-dinners', 'retreats-classes'], copy: 'Hudson Valley dinner parties, weekend gatherings, and retreats.' },
  { slug: 'great-barrington-ma', city: 'Great Barrington', state: 'MA', county: 'Berkshire County', lat: 42.1951, lon: -73.3647, group: 'berkshires-vermont', services: ['private-dinners', 'retreats-classes'], copy: 'Berkshires dinner parties, weekend houses, and retreat cooking.' },
  { slug: 'manchester-vt', city: 'Manchester', state: 'VT', county: 'Bennington County', lat: 43.1637, lon: -73.0723, group: 'berkshires-vermont', services: ['private-dinners', 'retreats-classes'], copy: 'Green Mountain ski houses, foliage-season dinners, and retreat cooking.' },
];

export const AREA_BY_SLUG = Object.fromEntries(SERVICE_AREAS.map(area => [area.slug, area]));

export const areaLabel = area => (area.city.startsWith('The ') ? area.city : `${area.city}, ${area.state}`);

export function distanceMiles(lat1, lon1, lat2, lon2) {
  const radius = 3958.8;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function nearestArea(lat, lon) {
  return SERVICE_AREAS
    .map(area => ({ area, miles: distanceMiles(lat, lon, area.lat, area.lon) }))
    .sort((a, b) => a.miles - b.miles)[0];
}

const normalize = value => String(value || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').replace(/\b(ny|ma|vt|new york|massachusetts|vermont|the)\b/g, ' ').replace(/\s+/g, ' ').trim();

// Text match against listed towns ("troy", "Troy, NY", "saratoga").
// Returns the area or null; never guesses beyond the listed names.
export function matchAreaByText(text) {
  const query = normalize(text);
  if (query.length < 3) return null;
  return SERVICE_AREAS.find(area => normalize(area.city) === query)
    || SERVICE_AREAS.find(area => normalize(area.city).startsWith(query) || query.startsWith(normalize(area.city)))
    || null;
}

export const isZip = value => /^\d{5}(?:-\d{4})?$/.test(String(value || '').trim());
