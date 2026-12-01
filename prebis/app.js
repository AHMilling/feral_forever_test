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
  const tabs = ['gear', 'list', 'all', 'howto', 'method'];
  // Items you have: item ids, saved in this browser only.
  let have = new Set();
  try { have = new Set(JSON.parse(localStorage.getItem('fd-have') || '[]')); } catch (e) {}
  const saveHave = () => { try { localStorage.setItem('fd-have', JSON.stringify([...have])); } catch (e) {} };
  const owned = k => have.has(item(k).id);
  // A set slot is done when you have its item, or an option for it that is as good or better.
  const better = (sl, w, idx) => sl ? sl.opts.filter(o => owned(o.item) && o.d >= 0 && (!o.replaces || o.replaces === w.item)
    && !sl.worn.some((x, j) => j !== idx && item(x.item).id === item(o.item).id)).sort((a, b) => b.d - a.d)[0] : null;
  const done = (sl, w, idx) => owned(w.item) || !!better(sl, w, idx);
  const box = k => `<label class="have" title="I have this"><input type="checkbox" data-have="${item(k).id}" ${owned(k) ? 'checked' : ''}><span>Have</span></label>`;
  if (tabs.includes(location.hash.slice(1))) state.tab = location.hash.slice(1);

  const item = k => D.items[k];
  const name = (k, cls = '') => { const it = item(k); return `<a class="q${it.q} ${cls}" href="${WH}${it.id}" target="_blank" rel="noopener">${esc(it.name)}</a> <span class="lab">ilvl ${it.ilvl}</span>`; };
  const ic = (k, sz = 'medium') => `<i class="ic" style="background-image:url(${icon(item(k).icon, sz)})"></i>`;

  function slotRow(label, w) {
    const it = item(w.item);
    return `<div class="slotrow ${owned(w.item) ? 'got' : ''}">${ic(w.item)}<div><div class="lab">${esc(label)}${box(w.item)}</div><div class="nm">${name(w.item)}</div>
      ${it.stats.length ? `<div class="stl">${esc(it.stats.join(' · '))}</div>` : ''}
      ${w.enchant ? `<div class="ench">${esc(w.enchant.name)}${w.enchant.what ? ' · ' + esc(w.enchant.what) : ''}</div>` : ''}
      <div class="srcl">${esc(it.src.join(' · '))}</div>${w.note ? `<div class="srcl">${esc(w.note)}</div>` : ''}</div></div>`;
  }

  function doll() {
    const S = D.sets[state.set], rows = [];
    S.slots.forEach(sl => sl.worn.forEach((w, i) => rows.push([sl.worn.length > 1 ? `${sl.label.replace(/s$/, '')} ${i + 1}` : sl.label, w, sl, i])));
    const half = Math.ceil((rows.length + 1) / 2);
    const left = rows.slice(0, half), right = rows.slice(half);
    const all = rows.length + 1, got = rows.filter(r => done(r[2], r[1], r[3])).length + (owned(S.swap.item) ? 1 : 0);
    $('#doll').innerHTML = `<div class="dhead"><h2>${esc(S.name)}</h2><span>${esc(S.pieces)} · ${S.dps.toFixed(1)} DPS on a 3 minute boss · talents <code>${esc(S.talents)}</code></span>
      <div class="prog"><b>${got} / ${all}</b> collected<span class="pbar"><i style="width:${got / all * 100}%"></i></span><button class="btn ghost" data-tab="list">What's missing →</button></div></div>
      <div>${left.map(r => slotRow(r[0], r[1])).join('')}</div>
      <div>${right.map(r => slotRow(r[0], r[1])).join('')}${slotRow('Swap · MCP opener', S.swap)}</div>`;
  }

  function cards() {
    const S = D.sets[state.set];
    const lead = state.set === 'hybrid' ? '<p class="sub" style="grid-column:1/-1;margin:0">Hybrid lists rank by DPS only: the Cat pieces win here, but they give up the Stamina and Armor Hybrid wears to tank.</p>' : '';
    $('#cards').innerHTML = lead + S.slots.map(sl => {
      const worn = sl.worn.map(w => `<div class="opt worn ${owned(w.item) ? 'got' : ''}">${ic(w.item, 'small')}<div>${name(w.item)} ${box(w.item)}<div class="srcl">${esc(item(w.item).src[0] || '')}</div></div><div class="d">worn</div></div>`).join('');
      const opts = sl.opts.map(o => `<div class="opt ${owned(o.item) ? 'got' : ''}">${ic(o.item, 'small')}<div>${name(o.item)} ${box(o.item)}<div class="srcl">${esc(item(o.item).src.join(' · '))}</div>
        ${o.replaces ? `<div class="srcl">in place of ${esc(item(o.replaces).name)}</div>` : ''}</div><div class="d ${o.d > 2 ? 'gain' : o.d < -2 ? 'loss' : ''}">${fmt(o.d)}</div></div>`).join('');
      return `<div class="card scard"><h3>${esc(sl.label)}<span>Δ DPS</span></h3>${worn}${opts}</div>`;
    }).join('');
  }

  // Where an item comes from, for grouping: the place in brackets, else the source itself.
  function place(it) {
    const s = it.src[0] || 'Unknown';
    if (s.startsWith('Alterac Valley')) return 'Alterac Valley';
    const m = s.match(/\(([^,)]+)/);
    if (m) return m[1];
    return s.replace(/^Quest: 1200 Tickets.*/, 'Darkmoon Faire').replace(/^(Crafted: \w+).*/, '$1');
  }
  function checklist() {
    const S = D.sets[state.set], miss = {}, got = [];
    let total = 0, lost = 0;
    const one = (label, w, sl, idx) => {
      total++;
      if (owned(w.item)) { got.push([label, w.item]); return; }
      const up = better(sl, w, idx);
      if (up) { got.push([label, up.item, `instead of ${item(w.item).name}: ${fmt(up.d)} DPS`]); return; }
      let alt = null;
      if (sl) {
        const cands = sl.opts.filter(o => owned(o.item) && (!o.replaces || o.replaces === w.item) && !sl.worn.some((x, j) => j !== idx && item(x.item).id === item(o.item).id));
        alt = cands.sort((a, b) => b.d - a.d)[0] || null;
        if (alt) lost += Math.min(0, alt.d);
      }
      const p = place(item(w.item));
      (miss[p] = miss[p] || []).push({ label, w, alt });
    };
    S.slots.forEach(sl => sl.worn.forEach((w, i) => one(sl.worn.length > 1 ? `${sl.label.replace(/s$/, '')} ${i + 1}` : sl.label, w, sl, i)));
    one('Swap · MCP opener', S.swap, null, 0);
    const groups = Object.entries(miss).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
    const n = total - got.length;
    $('#checklist').innerHTML = `<div class="card dhead lhead"><h2>${esc(S.name)}: ${got.length} / ${total} collected</h2>
        <span class="pbar big"><i style="width:${got.length / total * 100}%"></i></span>
        <p class="small">Tick what you have here, in the gear list, or on an alternative you wear instead. Ticks are saved in this browser only and count for both sets.</p>
        <div class="actions"><button class="btn" id="copylist">Copy missing list</button><button class="btn ghost" id="clearhave">Clear all ticks</button></div></div>` +
      (n ? `<h2 class="h-sm" style="margin-top:24px">Still to get · ${n} item${n > 1 ? 's' : ''}, by where to go</h2><div class="cards">` +
        groups.map(([p, list]) => `<div class="card scard"><h3>${esc(p)}<span>${list.length}</span></h3>` + list.map(x => `<div class="opt">${ic(x.w.item, 'small')}
          <div>${name(x.w.item)} ${box(x.w.item)}<div class="srcl">${esc(x.label)} · ${esc(item(x.w.item).src.join(' · '))}</div>
          ${x.alt ? `<div class="srcl">Until then you wear ${esc(item(x.alt.item).name)}</div>` : ''}</div>
          <div class="d ${x.alt ? (x.alt.d < -2 ? 'loss' : '') : 'loss'}">${x.alt ? fmt(x.alt.d) : ''}</div></div>`).join('') + '</div>').join('') + '</div>'
        : '<p class="say" style="margin-top:24px">You have the whole set.</p>') +
      (lost < 0 ? `<p class="small">The stand-ins you have cost about ${(-lost).toFixed(1)} DPS against the full set, counted slot by slot.</p>` : '') +
      (got.length ? `<h2 class="h-sm" style="margin-top:24px">You have</h2><div class="card">${got.map(([l, k, note]) => `<div class="opt got">${ic(k, 'small')}<div>${name(k)} ${box(k)}<div class="srcl">${esc(l)}${note ? ' · ' + esc(note) : ''}</div></div><div></div></div>`).join('')}</div>` : '');
  }

  function missingText() {
    const S = D.sets[state.set], out = [];
    S.slots.forEach(sl => sl.worn.forEach((w, i) => { if (!done(sl, w, i)) out.push(`${sl.label}: ${item(w.item).name} (${item(w.item).src[0] || ''})`); }));
    if (!owned(S.swap.item)) out.push(`MCP swap: ${item(S.swap.item).name} (${item(S.swap.item).src[0] || ''})`);
    return `${S.name} pre-raid BiS, still missing ${out.length}:\n` + out.join('\n');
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
    doll(); cards(); checklist(); matrix(); howto();
    try { localStorage.setItem('fd-bis', JSON.stringify({ set: state.set })); } catch (e) {}
  }

  document.addEventListener('click', e => {
    const s = e.target.closest('[data-set]');
    if (s) { state.set = s.dataset.set; render(); return; }
    const t = e.target.closest('[data-tab]');
    if (t) { state.tab = t.dataset.tab; history.replaceState(null, '', '#' + state.tab); render(); }
  });
  document.addEventListener('change', e => {
    const c = e.target.closest('[data-have]');
    if (!c) return;
    const id = +c.dataset.have;
    if (c.checked) have.add(id); else have.delete(id);
    saveHave(); render();
  });
  document.addEventListener('click', async e => {
    if (e.target.id === 'clearhave') { have.clear(); saveHave(); render(); }
    if (e.target.id === 'copylist') {
      try { await navigator.clipboard.writeText(missingText()); e.target.textContent = 'Copied'; }
      catch (err) { e.target.textContent = 'Copy failed'; }
      setTimeout(() => { e.target.textContent = 'Copy missing list'; }, 1600);
    }
  });
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (tabs.includes(h)) { state.tab = h; render(); } });

  $('#lede').textContent = 'WoW Forever · Phase 1 · the simulator\'s two feral sets, Cat and Hybrid Cat, with every slot\'s next options and where each item comes from.';
  $('#method').innerHTML = D.method;
  $('#foot').textContent = `Simmed with WoWSims Forever on ${D.meta.simDate} (master ${D.meta.forever}). Item data from the sim's database, built from the game files; links and icons go to Wowhead.`;
  render();
}
