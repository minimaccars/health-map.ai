// SPDX-FileCopyrightText: 2026 minimaccars
// SPDX-License-Identifier: MIT
import {buildWards} from './city.js';

export async function initDirectory({T, scene, flyTo, onBack}) {
  const [wards, resorts] = await Promise.all(['ward-details', 'resorts'].map(async name => {
    const response = await fetch(`data/${name}.json`);
    if (!response.ok) throw new Error('Kollam directory data unavailable');
    return response.json();
  }));
  const panel = document.createElement('aside');
  panel.id = 'directoryPanel';
  panel.className = 'panel';
  panel.style.cssText = 'display:none;right:18px;top:76px;width:min(390px,94vw);max-height:74vh;overflow:auto;padding:18px;z-index:10';
  panel.innerHTML = `
    <button id="dirClose" style="float:right">Close ✕</button>
    <h2>Kollam wards &amp; stays</h2>
    <button id="dirBack">← Wards &amp; healthcare</button>
    <select id="dirKind" aria-label="Directory category"><option value="ward">Ward boundaries</option><option value="resort">Resorts</option></select>
    <select id="dirBody" aria-label="Local body"></select>
    <input id="dirSearch" aria-label="Search listings" placeholder="Search name or ward number">
    <p id="dirNote"></p><div id="dirResults"></div>`;
  document.body.append(panel);
  const $ = selector => panel.querySelector(selector);
  const kind = $('#dirKind'), body = $('#dirBody'), search = $('#dirSearch'), list = $('#dirResults');
  for (const name of [...new Set(wards.map(ward => ward.lb))].sort()) body.add(new Option(name, name));
  body.value = 'Kollam';
  let layer;
  function clearLayer() {
    if (!layer) return;
    scene.remove(layer);
    layer.geometry.dispose();
    layer.material.dispose();
    layer = null;
  }
  function render() {
    const showWards = kind.value === 'ward';
    body.style.display = showWards ? 'block' : 'none';
    clearLayer();
    const entries = showWards ? wards.filter(ward => ward.lb === body.value) : resorts;
    if (showWards) {
      layer = buildWards(entries, T);
      layer.visible = true;
      scene.add(layer);
    }
    const query = search.value.toLowerCase();
    const rows = entries.filter(row => `${row.name} ${row.no || ''} ${row.address || ''}`.toLowerCase().includes(query));
    $('#dirNote').textContent = showWards
      ? `${rows.length} wards · 2024 delimitation source; may differ from notified boundaries.`
      : `${rows.length} mapped stays.`;
    list.replaceChildren();
    for (const row of rows.slice(0, 100)) {
      const card = document.createElement('div');
      card.style.cssText = 'padding:12px 0;border-bottom:1px solid #ffffff22';
      const title = document.createElement('button');
      title.textContent = row.no ? `${row.no} · ${row.name}` : row.name;
      title.style.cssText = 'color:#e9b872;text-align:left;font-size:15px';
      title.onclick = () => flyTo({ll:row.ll,d:showWards ? 2200 : 1000,h:62,t:68});
      const details = document.createElement('p');
      details.textContent = row.address || row.lb || '';
      const source = document.createElement('a');
      source.href = row.source || 'https://github.com/madpk/kerala-ward-map';
      source.target = '_blank';
      source.rel = 'noopener';
      source.textContent = 'Source';
      card.append(title, details);
      if (row.phone) {
        const phone = document.createElement('a');
        phone.href = 'tel:' + row.phone;
        phone.textContent = row.phone;
        card.append(phone);
      }
      card.append(source);
      list.append(card);
    }
  }
  function close() {
    panel.style.display = 'none';
    clearLayer();
  }
  $('#dirClose').onclick = close;
  $('#dirBack').onclick = onBack;
  kind.onchange = render;
  body.onchange = render;
  search.oninput = render;
  return {
    open() { panel.style.display = 'block'; render(); $('#dirClose').focus(); },
    close
  };
}
