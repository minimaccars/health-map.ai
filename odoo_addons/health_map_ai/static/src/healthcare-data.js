// SPDX-FileCopyrightText: 2026 minimaccars
// SPDX-License-Identifier: MIT
const endpoint = 'https://ovp.dresel.systems/api-as/interpreter';
const radians = Math.PI / 180;

export function distanceKm([lonA, latA], [lonB, latB]) {
  const h = Math.sin((latB - latA) * radians / 2) ** 2
    + Math.cos(latA * radians) * Math.cos(latB * radians) * Math.sin((lonB - lonA) * radians / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function mappedFacility(element) {
  const tags = element.tags || {};
  const name = tags.name || tags['name:en'] || tags['name:ml'] || tags['name:hi'];
  const point = element.center || element;
  if (!name || !Number.isFinite(point.lon) || !Number.isFinite(point.lat)) return null;
  const kinds = [tags.healthcare, tags.amenity];
  let kind = kinds.includes('hospital') ? 'hospital' : null;
  if (!kind && (kinds.includes('dispensary') || /dispensar|ഡിസ്പെൻസറി|औषधालय|डिस्पेंसरी/iu.test(name))) kind = 'dispensary';
  if (!kind && kinds.includes('clinic')) kind = 'clinic';
  if (!kind || !['node','way','relation'].includes(element.type) || !Number.isSafeInteger(element.id)) return null;
  return {
    name, kind, ll: [point.lon, point.lat],
    names: {en: tags['name:en'], ml: tags['name:ml'], hi: tags['name:hi']},
    address: tags['addr:full'] || [tags['addr:street'], tags['addr:city']].filter(Boolean).join(', '),
    phone: tags['contact:phone'] || tags.phone,
    source: 'https://www.openstreetmap.org/' + element.type + '/' + element.id
  };
}

export async function loadMappedCare([lon, lat], radiusKm, signal) {
  // Query a coarse area and calculate distances from the actual point locally.
  const area = `(around:${(radiusKm + 1) * 1000},${lat.toFixed(2)},${lon.toFixed(2)})`;
  const types = '"^(hospital|clinic|dispensary)$"';
  const query = `[out:json][timeout:12];(nwr[amenity~${types}][name]${area};nwr[healthcare~${types}][name]${area};);out center;`;
  const url = new URL(endpoint);
  url.searchParams.set('data', query);
  const response = await fetch(url, {signal, referrerPolicy: 'no-referrer'});
  if (!response.ok) throw new Error('Healthcare lookup returned HTTP ' + response.status);
  const data = await response.json();
  if (data.remark || !Array.isArray(data.elements)) throw new Error('Healthcare lookup did not finish');
  return data.elements.map(mappedFacility).filter(Boolean);
}

export function rankFacilities(facilities, anchor, radiusKm) {
  const ranked = facilities
    .filter(row => Array.isArray(row.ll) && row.ll.length === 2 && row.ll.every(Number.isFinite))
    .map(row => ({...row, distance: distanceKm(anchor, row.ll)}))
    .filter(row => row.distance <= radiusKm)
    .sort((a,b) => a.distance - b.distance);
  const seen = new Map();
  return ranked.filter(row => {
    const key = row.kind + ':' + row.name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');
    const points = seen.get(key) || [];
    if (points.some(point => distanceKm(point, row.ll) < .2)) return false;
    points.push(row.ll);
    seen.set(key, points);
    return true;
  });
}
