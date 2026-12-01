/* Forever Druid pre-raid BiS: renders prebis/data.js. */
{
  const D = window.BIS;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (n, size = 'medium') => `https://wow.zamimg.com/images/wow/icons/${size}/${n}.jpg`;
  const WH = 'https://www.wowhead.com/forever/item=';
  const fmt = v => (v > 0 ? '+' : '') + v.toFixed(1);
  const SETS = Object.keys(D.sets);
  let state = { set: 'cat', tab: 'gear' };
  try { const s = JSON.parse(localStorage.getItem('fd-bis') || '{}'); if (SETS.includes(s.set)) state.set = s.set; } catch (e) {}
  const tabs = ['gear', 'all', 'howto', 'method'];
  if (tabs.includes(location.hash.slice(1))) state.tab = location.hash.slice(1);

  const item = k => D.items[k];
  const name = (k, cls = '') => { const it = item(k); return `<a class="q${it.q} ${cls}" href="${WH}${it.id}" target="_blank" rel="noopener">${esc(it.name)}</a> <span class="lab">ilvl ${it.ilvl}</span>`; };
  const ic = (k, sz = 'medium') => `<i class="ic" style="background-image:url(${icon(item(k).icon, sz)})"></i>`;

  function slotRow(label, w) {
    const it = item(w.item);
    return `<div class="slotrow">${ic(w.item)}<div><div class="lab">${esc(label)}</div><div class="nm">${name(w.item)}</div>
      ${it.stats.length ? `<div class="stl">${esc(it.stats.join(' · '))}</div>` : ''}
      ${w.enchant ? `<div class="ench">${esc(w.enchant.name)}${w.enchant.what ? ' · ' + esc(w.enchant.what) : ''}</div>` : ''}
      <div class="srcl">${esc(it.src.join(' · '))}</div>${w.note ? `<div class="srcl">${esc(w.note)}</div>` : ''}</div></div>`;
  }

  function doll() {
    const S = D.sets[state.set], rows = [];
    S.slots.forEach(sl => sl.worn.forEach((w, i) => rows.push([sl.worn.length > 1 ? `${sl.label.replace(/s$/, '')} ${i + 1}` : sl.label, w])));
    const half = Math.ceil((rows.length + 1) / 2);
    const left = rows.slice(0, half), right = rows.slice(half);
    $('#doll').innerHTML = `<div class="dhead"><h2>${esc(S.name)}</h2><span>${esc(S.pieces)} · ${S.dps.toFixed(1)} DPS on a 3 minute boss · talents <code>${esc(S.talents)}</code></span></div>
      <div>${left.map(r => slotRow(...r)).join('')}</div>
      <div>${right.map(r => slotRow(...r)).join('')}${slotRow('Swap · MCP opener', S.swap)}</div>`;
  }

  function cards() {
    const S = D.sets[state.set];
    const lead = state.set === 'hybrid' ? '<p class="sub" style="grid-column:1/-1;margin:0">Hybrid lists rank by DPS only: the Cat pieces win here, but they give up the Stamina and Armor Hybrid wears to tank.</p>' : '';
    $('#cards').innerHTML = lead + S.slots.map(sl => {
      const worn = sl.worn.map(w => `<div class="opt worn">${ic(w.item, 'small')}<div>${name(w.item)}<div class="srcl">${esc(item(w.item).src[0] || '')}</div></div><div class="d">worn</div></div>`).join('');
      const opts = sl.opts.map(o => `<div class="opt">${ic(o.item, 'small')}<div>${name(o.item)}<div class="srcl">${esc(item(o.item).src.join(' · '))}</div>
        ${o.replaces ? `<div class="srcl">in place of ${esc(item(o.replaces).name)}</div>` : ''}</div><div class="d ${o.d > 2 ? 'gain' : o.d < -2 ? 'loss' : ''}">${fmt(o.d)}</div></div>`).join('');
      return `<div class="card scard"><h3>${esc(sl.label)}<span>Δ DPS</span></h3>${worn}${opts}</div>`;
    }).join('');
  }

  function matrix() {
    const A = D.sets.cat, B = D.sets.hybrid;
    let rows = '';
    A.slots.forEach((sl, i) => sl.worn.forEach((w, j) => {
      const o = B.slots[i].worn[j], same = item(w.item).id === item(o.item).id && (w.enchant || {}).name === (o.enchant || {}).name;
      const cell = x => `${name(x.item)}${x.enchant ? `<div class="ench">${esc(x.enchant.name)}</div>` : ''}`;
      rows += `<tr class="${same ? 'same' : ''}"><td>${esc(sl.worn.length > 1 ? sl.label.replace(/s$/, '') + ' ' + (j + 1) : sl.label)}</td><td>${cell(w)}</td><td>${cell(o)}</td></tr>`;
    }));
    $('#matrix').innerHTML = `<thead><tr><th>Slot</th><th>Cat · ${A.dps.toFixed(1)} DPS</th><th>Hybrid Cat · ${B.dps.toFixed(1)} DPS</th></tr></thead><tbody>${rows}</tbody>`;
  }

  function howto() {
    const gains = [];
    D.sets.cat.slots.forEach(sl => sl.opts.filter(o => o.d > 2).forEach(o => gains.push(`<li><b>${esc(sl.label)}:</b> ${name(o.item)} ${fmt(o.d)} DPS over ${o.replaces ? esc(item(o.replaces).name) : 'the set\'s item'}.</li>`)));
    $('#howto').innerHTML = D.howto + (gains.length ? `<h2>Where the search beats the preset</h2><p>The sets are WoWSims Forever's own feral presets. One pass of the slot search found these upgrades over the Cat set, each on its own:</p><ul>${gains.join('')}</ul>`
      : '<h2>Where the search beats the preset</h2><p>Nowhere by more than 2 DPS: every slot\'s best item for Cat is the one the preset wears.</p>') + '<p>Hybrid Cat is left out on purpose: its lists rank items by DPS only, so the Cat pieces come out ahead there. Hybrid wears Stamina and Armor to be able to tank; take a DPS piece only if you never need to.</p>';
  }

  function render() {
    $('#setseg').innerHTML = SETS.map(k => `<button data-set="${k}" aria-pressed="${k === state.set}">${esc(D.sets[k].name)}</button>`).join('');
    document.querySelectorAll('[role=tab]').forEach(t => t.setAttribute('aria-selected', t.dataset.tab === state.tab));
    document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== state.tab; });
    doll(); cards(); matrix(); howto();
    try { localStorage.setItem('fd-bis', JSON.stringify({ set: state.set })); } catch (e) {}
  }

  document.addEventListener('click', e => {
    const s = e.target.closest('[data-set]');
    if (s) { state.set = s.dataset.set; render(); return; }
    const t = e.target.closest('[data-tab]');
    if (t) { state.tab = t.dataset.tab; history.replaceState(null, '', '#' + state.tab); render(); }
  });
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (tabs.includes(h)) { state.tab = h; render(); } });

  $('#lede').textContent = 'WoW Forever · Phase 1 · the simulator\'s two feral sets, Cat and Hybrid Cat, with every slot\'s next options and where each item comes from.';
  $('#method').innerHTML = D.method;
  $('#foot').textContent = `Simmed with WoWSims Forever on ${D.meta.simDate} (master ${D.meta.forever}). Item data from the sim's database, built from the game files; links and icons go to Wowhead.`;
  render();
}
