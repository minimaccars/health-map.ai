// SPDX-FileCopyrightText: 2026 minimaccars
// SPDX-License-Identifier: MIT
import {distanceKm, loadMappedCare, rankFacilities} from './healthcare-data.js';

const copy = {
  en: {
    heading:'Nearby care', open:'Nearby care', close:'Close', language:'Language', map:'Search map centre',
    device:'Use my location', radius:'Search radius', all:'All facilities', hospital:'Hospitals', clinic:'Clinics',
    dispensary:'Dispensaries', category:'Facility type', mapArea:'Map centre', deviceArea:'Your location',
    loading:'Finding mapped facilities…', locating:'Getting your location…', locationFailed:'Location is unavailable. Search from the map centre.',
    empty:'No mapped facilities match this search. Try a larger radius or move the map.',
    unavailable:'The map data service is unavailable. Try searching again.', fallback:'Showing available Kollam listings. The map data service is unavailable.',
    distance:'Distances are straight-line. Confirm hours and services before visiting.', source:'Source', show:'Show on map', more:'Showing 50 closest results.',
    directory:'Wards & healthcare', wards:'Kollam wards & stays', wardsUnavailable:'The Kollam directory could not be loaded.',
  },
  ml: {
    heading:'സമീപത്തെ ചികിത്സാകേന്ദ്രങ്ങൾ', open:'സമീപത്തെ ചികിത്സ', close:'അടയ്ക്കുക', language:'ഭാഷ', map:'മാപ്പിന്റെ മധ്യത്തിൽ തിരയുക',
    device:'എന്റെ സ്ഥലം ഉപയോഗിക്കുക', radius:'തിരച്ചിൽ പരിധി', all:'എല്ലാ കേന്ദ്രങ്ങളും', hospital:'ആശുപത്രികൾ', clinic:'ക്ലിനിക്കുകൾ',
    dispensary:'ഡിസ്പെൻസറികൾ', category:'കേന്ദ്രത്തിന്റെ തരം', mapArea:'മാപ്പിന്റെ മധ്യം', deviceArea:'നിങ്ങളുടെ സ്ഥലം',
    loading:'ചികിത്സാകേന്ദ്രങ്ങൾ തിരയുന്നു…', locating:'നിങ്ങളുടെ സ്ഥലം കണ്ടെത്തുന്നു…', locationFailed:'സ്ഥലം ലഭ്യമല്ല. മാപ്പിന്റെ മധ്യത്തിൽ നിന്ന് തിരയുക.',
    empty:'ഈ തിരച്ചിലിൽ കേന്ദ്രങ്ങൾ കണ്ടെത്തിയില്ല. പരിധി കൂട്ടുകയോ മാപ്പ് നീക്കുകയോ ചെയ്യുക.',
    unavailable:'മാപ്പ് ഡാറ്റ സേവനം ലഭ്യമല്ല. വീണ്ടും തിരയുക.', fallback:'ലഭ്യമായ കൊല്ലം കേന്ദ്രങ്ങൾ കാണിക്കുന്നു. മാപ്പ് ഡാറ്റ സേവനം ലഭ്യമല്ല.',
    distance:'ദൂരം നേർരേഖയിലാണ്. പോകുന്നതിന് മുമ്പ് സമയവും സേവനങ്ങളും സ്ഥിരീകരിക്കുക.', source:'ഉറവിടം', show:'മാപ്പിൽ കാണുക', more:'ഏറ്റവും അടുത്ത 50 ഫലങ്ങൾ.',
    directory:'വാർഡുകളും ചികിത്സാകേന്ദ്രങ്ങളും', wards:'കൊല്ലം വാർഡുകളും താമസവും', wardsUnavailable:'കൊല്ലം ഡയറക്ടറി ലഭ്യമല്ല.',
  },
  hi: {
    heading:'आसपास की स्वास्थ्य सेवाएँ', open:'नज़दीकी सेवाएँ', close:'बंद करें', language:'भाषा', map:'मानचित्र के केंद्र से खोजें',
    device:'मेरा स्थान इस्तेमाल करें', radius:'खोज की दूरी', all:'सभी केंद्र', hospital:'अस्पताल', clinic:'क्लिनिक',
    dispensary:'औषधालय', category:'केंद्र का प्रकार', mapArea:'मानचित्र का केंद्र', deviceArea:'आपका स्थान',
    loading:'मानचित्र पर स्वास्थ्य केंद्र खोज रहे हैं…', locating:'आपका स्थान खोज रहे हैं…', locationFailed:'स्थान नहीं मिला। मानचित्र के केंद्र से खोजें।',
    empty:'इस खोज में कोई केंद्र नहीं मिला। दूरी बढ़ाएँ या मानचित्र खिसकाएँ।',
    unavailable:'मानचित्र डेटा सेवा उपलब्ध नहीं है। दोबारा खोजें।', fallback:'कोल्लम की उपलब्ध सूची दिखाई जा रही है। मानचित्र डेटा सेवा उपलब्ध नहीं है।',
    distance:'दूरी सीधी रेखा में है। जाने से पहले समय और सेवाओं की पुष्टि करें।', source:'स्रोत', show:'मानचित्र पर देखें', more:'सबसे नज़दीक के 50 नतीजे।',
    directory:'वार्ड और स्वास्थ्य सेवाएँ', wards:'कोल्लम वार्ड और ठहरने की जगहें', wardsUnavailable:'कोल्लम की निर्देशिका उपलब्ध नहीं है।',
  }
};

export function initHealthcare({getLocation, showOnMap, openWards, closeWards}) {
  const $ = selector => document.querySelector(selector);
  const panel = document.createElement('aside');
  panel.id = 'nearbyCare'; panel.className = 'panel'; panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'careHeading');
  panel.innerHTML = `
    <header class="care-header"><h2 id="careHeading" data-care="heading"></h2><button type="button" id="careClose" data-care="close"></button></header>
    <label class="care-language"><span data-care="language"></span><select id="careLanguage"><option value="en">English</option><option value="ml" lang="ml">മലയാളം</option><option value="hi" lang="hi">हिन्दी</option></select></label>
    <div class="care-actions"><button type="button" id="careMap" data-care="map"></button><button type="button" id="careDevice" data-care="device"></button></div>
    <div class="care-actions" id="careWardActions" hidden><button type="button" id="careWards" data-care="wards"></button></div>
    <div class="care-filters">
      <label><span data-care="category"></span><select id="careKind"><option value="all" data-care="all"></option><option value="hospital" data-care="hospital"></option><option value="clinic" data-care="clinic"></option><option value="dispensary" data-care="dispensary"></option></select></label>
      <label><span data-care="radius"></span><select id="careRadius"><option value="5">5 km</option><option value="15">15 km</option><option value="25">25 km</option></select></label>
    </div>
    <p id="careAnchor"></p><p id="careStatus" role="status"></p><p class="care-note" data-care="distance"></p>
    <ol id="careResults"></ol><p class="care-note" id="careMore" data-care="more" hidden></p>
    <p class="care-note"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> · <a href="https://ovp.dresel.systems/" target="_blank" rel="noopener">Overpass</a></p>`;
  document.body.append(panel);
  const trigger = document.createElement('button');
  trigger.id = 'careOpen'; trigger.type = 'button'; trigger.className = 'tg';
  trigger.setAttribute('aria-controls', panel.id);
  trigger.setAttribute('aria-expanded', 'false');
  $('#compass').after(trigger);
  const directoryTrigger = document.createElement('button');
  directoryTrigger.type = 'button';
  directoryTrigger.setAttribute('aria-controls', panel.id);
  directoryTrigger.setAttribute('aria-expanded', 'false');
  $('#tools').append(directoryTrigger);

  let language = 'en', anchor = null, status = '', rows = [], request = null, sequence = 0;
  let view = 'nearby', followTimer, lastPosition = '';
  let localListings;
  const cache = new Map();
  const label = key => copy[language][key];
  const kmFormat = () => new Intl.NumberFormat(language + '-IN', {style:'unit', unit:'kilometer', unitDisplay:'short', maximumFractionDigits:1});
  function setStatus(next) {
    status = next;
    $('#careStatus').textContent = status ? label(status) : '';
  }
  function render() {
    $('#careAnchor').textContent = anchor ? [label(anchor.mode === 'device' ? 'deviceArea' : 'mapArea'), anchor.name].filter(Boolean).join(' · ') : '';
    const filtered = rows.filter(row => $('#careKind').value === 'all' || $('#careKind').value === row.kind);
    $('#careStatus').textContent = status ? label(status) : filtered.length ? '' : label('empty');
    const results = $('#careResults');
    results.replaceChildren();
    const format = kmFormat();
    for (const row of filtered.slice(0, 50)) {
      const card = document.createElement('li');
      const title = document.createElement('button');
      title.type = 'button'; title.className = 'care-result-name';
      title.textContent = row.names?.[language] || row.name;
      title.title = label('show');
      title.onclick = () => { close(false); showOnMap(row.ll, title.textContent); };
      const meta = document.createElement('p');
      meta.textContent = label(row.kind) + ' · ' + format.format(row.distance);
      card.append(title, meta);
      if (row.address) {
        const address = document.createElement('p');
        address.textContent = row.address; card.append(address);
      }
      const phone = row.phone?.split(';')[0].trim();
      if (phone && /^\+?[\d ()-]{6,22}$/.test(phone)) {
        const call = document.createElement('a');
        call.href = 'tel:' + phone.replace(/[^+\d]/g, '');
        call.textContent = phone; card.append(call);
      }
      const source = document.createElement('a');
      source.href = row.source; source.target = '_blank'; source.rel = 'noopener';
      source.textContent = label('source'); card.append(source);
      results.append(card);
    }
    $('#careMore').hidden = filtered.length <= 50;
  }
  function setLanguage(next) {
    language = next;
    panel.lang = next;
    trigger.textContent = label('open');
    trigger.lang = next;
    directoryTrigger.textContent = label('directory');
    directoryTrigger.lang = next;
    panel.querySelectorAll('[data-care]').forEach(element => { element.textContent = label(element.dataset.care); });
    $('#careHeading').textContent = label(view === 'directory' ? 'directory' : 'heading');
    render();
  }
  function cancel() {
    sequence++;
    request?.abort();
    request = null;
  }
  function close(returnFocus = true) {
    cancel(); panel.hidden = true;
    clearInterval(followTimer);
    trigger.setAttribute('aria-expanded', 'false');
    directoryTrigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) (view === 'directory' ? directoryTrigger : trigger).focus();
  }
  function bundledListings() {
    localListings ||= fetch('data/facilities.json').then(response => {
      if (!response.ok) throw new Error('Kollam directory unavailable');
      return response.json();
    }).catch(() => []);
    return localListings;
  }
  async function search(nextAnchor) {
    cancel();
    const id = sequence;
    anchor = nextAnchor; rows = [];
    const radius = Number($('#careRadius').value);
    const key = anchor.ll.map(value => value.toFixed(2)).join(',') + '/' + radius;
    const cached = cache.get(key);
    request = new AbortController();
    const controller = request;
    const timeout = setTimeout(() => controller.abort(), 16000);
    setStatus('loading'); render();
    const [regional, local] = await Promise.allSettled([
      cached || loadMappedCare(anchor.ll, radius, controller.signal),
      bundledListings()
    ]);
    clearTimeout(timeout);
    if (id !== sequence) return;
    request = null;
    const fromMap = regional.status === 'fulfilled' ? regional.value : [];
    const fromKollam = local.status === 'fulfilled' ? local.value : [];
    rows = rankFacilities([...fromMap, ...fromKollam], anchor.ll, radius);
    if (regional.status === 'fulfilled') {
      if (cache.size >= 12) cache.delete(cache.keys().next().value);
      cache.set(key, fromMap);
      setStatus('');
    } else setStatus(rows.length ? 'fallback' : 'unavailable');
    render();
  }
  function mapAnchor() {
    const {lon, lat, name} = getLocation();
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
    return {ll:[lon,lat], name, mode:'map'};
  }
  function searchMap() {
    const position = mapAnchor();
    if (position) search(position);
    else setStatus('unavailable');
  }
  function followMap() {
    if (anchor?.mode !== 'map' || status === 'locating') return;
    const position = mapAnchor();
    if (!position) return;
    const key = position.ll.map(value => value.toFixed(3)).join(',');
    if (key === lastPosition && distanceKm(anchor.ll, position.ll) >= .75) search(position);
    lastPosition = key;
  }
  function searchDevice() {
    cancel();
    const id = sequence;
    if (!navigator.geolocation) { setStatus('locationFailed'); return; }
    setStatus('locating');
    navigator.geolocation.getCurrentPosition(({coords}) => {
      if (id === sequence) search({ll:[coords.longitude,coords.latitude], mode:'device'});
    }, () => { if (id === sequence) setStatus('locationFailed'); }, {timeout:12000, maximumAge:60000, enableHighAccuracy:false});
  }
  function open(nextView) {
    if (!panel.hidden && view === nextView) { close(); return; }
    clearInterval(followTimer);
    view = nextView;
    const isDirectory = view === 'directory';
    closeWards();
    $('#about').classList.remove('open');
    panel.hidden = false;
    panel.scrollTop = 0;
    trigger.setAttribute('aria-expanded', String(!isDirectory));
    directoryTrigger.setAttribute('aria-expanded', String(isDirectory));
    $('#careWardActions').hidden = !isDirectory;
    $('#careHeading').textContent = label(isDirectory ? 'directory' : 'heading');
    $('#careKind').value = isDirectory ? 'hospital' : 'all';
    $('#careClose').focus();
    searchMap();
    lastPosition = '';
    if (isDirectory) followTimer = setInterval(followMap, 1000);
  }
  trigger.onclick = () => open('nearby');
  directoryTrigger.onclick = () => open('directory');
  $('#careWards').onclick = () => {
    if (openWards()) close(false);
    else setStatus('wardsUnavailable');
  };
  $('#careClose').onclick = () => close();
  $('#careMap').onclick = searchMap;
  $('#careDevice').onclick = searchDevice;
  $('#careKind').onchange = render;
  $('#careRadius').onchange = () => { if (anchor) search(anchor); else searchMap(); };
  $('#careLanguage').onchange = event => setLanguage(event.target.value);
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.stopPropagation(); close(); }
  });
  setLanguage('en');
  return {close: () => close(false), openDirectory: () => open('directory')};
}
