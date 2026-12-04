// Coverage lookup shared by the homepage area checker and the inquiry form.
// Listed towns come from content/service-areas.js; a ZIP is resolved to a
// place and coordinates by the server (/api/coverage) and then compared with
// the listed towns. Nothing here claims a service boundary: an unlisted
// place is answered with "ask about coverage", never with "not served".
import { AREA_BY_SLUG, SERVICE_AREAS, areaLabel, isZip, matchAreaByText, nearestArea } from '../content/service-areas.js';
import { SERVICE_BY_ID } from '../content/services.js';

export { AREA_BY_SLUG, SERVICE_AREAS, areaLabel };

const zipCache = new Map();

async function lookupZip(zip) {
  if (!zipCache.has(zip)) {
    zipCache.set(zip, (async () => {
      try {
        const response = await fetch(`/api/coverage?zip=${encodeURIComponent(zip)}`, { headers: { accept: 'application/json' } });
        if (response.ok) return await response.json();
        if (response.status !== 404 && response.status !== 405) {
          const body = await response.json().catch(() => ({}));
          throw Object.assign(new Error(body.error || 'ZIP lookup failed.'), { status: response.status });
        }
      } catch (error) {
        if (error?.status && error.status !== 404 && error.status !== 405) throw error;
      }
      const direct = await fetch(`https://api.zippopotam.us/us/${encodeURIComponent(zip)}`, { headers: { accept: 'application/json' } });
      if (!direct.ok) throw Object.assign(new Error(direct.status === 404 ? 'ZIP code not found.' : 'ZIP lookup failed.'), { status: direct.status });
      const data = await direct.json();
      const first = data?.places?.[0];
      if (!first) throw Object.assign(new Error('ZIP code not found.'), { status: 404 });
      return {
        zip,
        place: first['place name'] || '',
        state: first['state abbreviation'] || '',
        lat: Number(first.latitude),
        lon: Number(first.longitude),
      };
    })().catch(error => { zipCache.delete(zip); throw error; }));
  }
  return zipCache.get(zip);
}

// -> { kind: 'area', area } | { kind: 'nearest', place, nearest, miles } |
//    { kind: 'unknown', query } | { kind: 'error', message } | { kind: 'empty' }
export async function lookupCoverage(query) {
  const text = String(query || '').trim();
  if (!text) return { kind: 'empty' };
  if (isZip(text)) {
    try {
      const place = await lookupZip(text.slice(0, 5));
      const named = matchAreaByText(place.place);
      if (named && named.state === place.state) return { kind: 'area', area: named, place: `${place.place}, ${place.state}` };
      const { area, miles } = nearestArea(place.lat, place.lon);
      return { kind: 'nearest', place: `${place.place}, ${place.state}`, nearest: area, miles: Math.round(miles) };
    } catch (error) {
      return { kind: 'error', message: error.message };
    }
  }
  const area = matchAreaByText(text);
  return area ? { kind: 'area', area } : { kind: 'unknown', query: text };
}

export const serviceNames = ids => ids.map(id => SERVICE_BY_ID[id]?.name).filter(Boolean);

const listJoin = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

// Plain-language sentence for a lookup result, optionally about one service.
export function describeCoverage(result, serviceId = '') {
  const service = SERVICE_BY_ID[serviceId];
  const specific = service && serviceId !== 'not-sure';
  if (result.kind === 'area') {
    const { area } = result;
    const listed = serviceNames(area.services).map(name => name.toLowerCase());
    if (specific) {
      return area.services.includes(serviceId)
        ? `${areaLabel(area)} is listed for ${service.name.toLowerCase()}. Telah confirms availability for your dates.`
        : `${areaLabel(area)} isn’t listed for ${service.name.toLowerCase()} yet, but you can still ask. Listed there: ${listJoin(listed)}.`;
    }
    return `${areaLabel(area)} is listed for ${listJoin(listed)}.`;
  }
  if (result.kind === 'nearest') {
    return `${result.place} isn’t on the list. The nearest listed town is ${areaLabel(result.nearest)}, about ${result.miles} miles away. Send an inquiry and Telah will confirm coverage.`;
  }
  if (result.kind === 'unknown') return 'That town isn’t on the list. Send an inquiry and Telah will confirm coverage.';
  if (result.kind === 'error') return `${result.message}`;
  return '';
}
