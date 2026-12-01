/* Forever Druid guide: renders guide/data/guide.js and talents.js. */
{
  const G = window.GUIDE, T = window.TALENTS;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (n, size = 'medium') => `https://wow.zamimg.com/images/wow/icons/${size}/${n}.jpg`;
  const WH = 'https://www.wowhead.com/forever/';
  const fmt = v => (v == null ? '–' : (Math.round(v * 10) / 10).toFixed(1));
  const sign = v => (v > 0 ? '+' : '') + fmt(v);
  const FIGHTS = [[90, '1.5 min'], [180, '3 min'], [300, '5 min']];
  const SRC = [['bleeds', 'Bleeds: Rip and Rake', 'var(--green)'], ['builders', 'Shred or Claw', 'var(--accent)'],
    ['white', 'White hits and Windfury', 'var(--blue)'], ['bite', 'Ferocious Bite', 'var(--violet)'], ['other', 'Consumables and items', 'var(--dim)']];

  let state = { build: 'cat', fight: 180 };
  try { const s = JSON.parse(localStorage.getItem('fd-state') || '{}'); if (G.builds.some(b => b.id === s.build)) state.build = s.build; if (FIGHTS.some(f => f[0] === s.fight)) state.fight = s.fight; } catch (e) {}
  const save = () => { try { localStorage.setItem('fd-state', JSON.stringify(state)); } catch (e) {} };
  const build = () => G.builds.find(b => b.id === state.build);

  // [[Name]] -> icon + name, linked to Wowhead
  const ab = text => esc(text).replace(/\[\[(.+?)\]\]/g, (m, n) => {
    const name = n.replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const a = G.abilities[name];
    if (!a) return `<b>${n}</b>`;
    const href = a[2] ? `${WH}item=${a[2]}` : a[1] ? `${WH}spell=${a[1]}` : null;
    const inner = `<i class="ic sm" style="background-image:url(${icon(a[0], 'small')})"></i>${n}`;
    return href ? `<a class="ab" href="${href}" target="_blank" rel="noopener">${inner}</a>` : `<span class="ab">${inner}</span>`;
  });
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  function chips() {
    const html = G.builds.map(b => `<button data-build="${b.id}" aria-pressed="${b.id === state.build}">${esc(b.name)}</button>`).join('');
    $('#bbchips').innerHTML = html;
    $('#fights').innerHTML = FIGHTS.map(([s, l]) => `<button data-fight="${s}" aria-pressed="${s === state.fight}">${l}</button>`).join('');
  }

  function pick() {
    $('#builds').innerHTML = G.builds.map(b => `<button class="build" data-build="${b.id}" aria-pressed="${b.id === state.build}">
      <span class="bn">${esc(b.name)}</span><span class="bs">${esc(b.sub)}</span>
      <span class="bd">${Math.round(b.dps[state.fight])}<span>DPS · ${FIGHTS.find(f => f[0] === state.fight)[1]}</span></span>
      <span><span class="tag">${esc(b.difficulty)}</span></span></button>`).join('');
    const b = build(), tot = Object.values(b.sources).reduce((a, c) => a + c, 0);
    $('#picked').innerHTML = `<div>
        <h3 class="card-h">${esc(b.name)}</h3>
        <p>${esc(b.when)}</p>${b.notes.map(n => `<p class="small">${esc(n)}</p>`).join('')}
        <div class="dpsrow">${FIGHTS.map(([s, l]) => `<div><b>${fmt(b.dps[s])}</b><span>${l}</span></div>`).join('')}</div>
      </div>
      <div><h3 class="card-h">Where the damage comes from</h3>
        <div class="srcbar" role="img" aria-label="Damage sources">${SRC.map(([k, , c]) => `<i style="width:${(b.sources[k] / tot) * 100}%;background:${c}"></i>`).join('')}</div>
        <div class="srckey">${SRC.map(([k, l, c]) => `<div><i style="background:${c}"></i><span>${l}</span><b>${b.sources[k]} DPS · ${Math.round((b.sources[k] / tot) * 100)}%</b></div>`).join('')}</div>
      </div>`;
  }

  // talents
  let selTal = null;
  function pointsOf(str) {
    const parts = str.split('-');
    return T.trees.map((t, i) => t.talents.map((_, k) => +((parts[i] || '')[k] || 0)));
  }
  function ring(v) { if (v == null) return ''; return v >= 40 ? 'core' : v >= 10 ? 'good' : 'minor'; }
  function talents() {
    const b = build(), pts = pointsOf(b.talents), vals = b.talentValues;
    $('#trees').innerHTML = T.trees.map((t, i) => {
      const sum = pts[i].reduce((a, c) => a + c, 0);
      const cells = t.talents.map((x, k) => {
        const p = pts[i][k], v = vals[x.name];
        const cls = p ? ring(v ? v[0] : null) : 'off';
        return `<button class="tal ${cls}" style="grid-row:${x.row + 1};grid-column:${x.col + 1};background-image:url(${icon(x.icon)})" data-t="${i}:${k}" aria-label="${esc(x.name)} ${p}/${x.max}">
          ${p ? `<span class="pts">${p}/${x.max}</span>` : ''}${G.talentNotes[x.name] && p ? '<span class="idot">i</span>' : ''}</button>`;
      }).join('');
      return `<div class="tree" style="--bg-img:url(${t.bg})"><div class="tree-h">${esc(t.name)}<span>${sum}</span></div><div class="grid">${cells}</div></div>`;
    }).join('');
    $('#tstring').textContent = b.talents;
    $('#wowhead').href = `${WH}talent-calc/druid/${T.hashVersion}-${b.talents}`;
    showTal(selTal);
  }
  function showTal(key) {
    if (!key) { $('#talinfo').innerHTML = '<p class="small">Click a talent to see what it does and what it is worth in this build.</p>'; return; }
    selTal = key;
    const [i, k] = key.split(':').map(Number), x = T.trees[i].talents[k], b = build();
    const p = pointsOf(b.talents)[i][k], v = b.talentValues[x.name], note = G.talentNotes[x.name];
    let worth = '';
    if (p && v) {
      worth = `<p><span class="val">Worth ${fmt(v[0])} DPS</span>` + (p > 1 ? ` with all ${p} points` + (v[1] != null ? `; the last point alone ${fmt(v[1])}.` : '.') : '.') + ` <span class="small">Build DPS minus the same build without it, 3 min boss.</span></p>`;
    } else if (!p) worth = '<p class="small">Not taken in this build.</p>';
    $('#talinfo').innerHTML = `<h4><a href="${WH}spell=${x.spell}" target="_blank" rel="noopener">${esc(x.name)}</a> <span class="small">${p}/${x.max}</span></h4>
      <p class="small">${esc(x.ranks[Math.max(p, 1) - 1])}</p>${worth}${note && p ? `<p>${esc(note)}</p>` : ''}`;
  }

  // how to play
  function play() {
    const r = G.rotations[state.build];
    $('#loop').innerHTML = r.priority.map(s => {
      const a = G.abilities[s.cast];
      return `<li><i class="ic" style="background-image:url(${icon(a[0])})"></i><div><span class="nm">${esc(s.cast)}</span><br><span class="small">${ab(s.text)}</span></div></li>`;
    }).join('');
    $('#after').innerHTML = ab(r.after);
    $('#opener').innerHTML = r.opener.map(o => `<li><span class="ics">${o.cast.map(c => `<i class="ic" title="${esc(c)}" style="background-image:url(${icon(G.abilities[c][0])})"></i>`).join('')}</span>
      <span class="an">${esc(o.cast.join(' + '))}</span>${o.note ? `<span class="note">${esc(o.note)}</span>` : ''}</li>`).join('');
    $('#tips').innerHTML = r.tips.map(t => `<li>${ab(t.text)}</li>`).join('');
  }

  // before the pull
  function prep() {
    const P = G.prep, t = P.totals[state.build];
    $('#prepkey').innerHTML = ab(P.key);
    $('#consworth').textContent = '+' + Math.round(t.consumables);
    $('#buffworth').textContent = '+' + Math.round(t.buffs);
    const best = [...P.races.list].sort((a, b) => b.dps[state.build] - a.dps[state.build]);
    const gap = best[0].dps[state.build] - best[best.length - 1].dps[state.build];
    $('#racetip').textContent = `${best[0].name} leads, ${best[best.length - 1].name} is last: ${fmt(gap)} DPS apart on ${build().name} (${fmt(gap / best[0].dps[state.build] * 100)}%).`;
  }

  function stats() {
    const S = G.stats, w = S.weights[state.build], pc = S.pct[state.build];
    const max = Math.max(...w);
    $('#statsub').innerHTML = `Agility first. Compare items with this order: longer bar, better stat. Per 1%, crit (${fmt(pc.crit)} Agility) is worth more than hit (${fmt(pc.hit)}) or expertise (${fmt(pc.exp)}).`;
    $('#statlist').innerHTML = `<h3 class="card-h">Stat weights · ${esc(build().name)}</h3>` + S.rows.map((r, i) => `<div class="st"><span>${esc(r)}</span><span class="bar"><i style="width:${Math.max(0, w[i]) / max * 100}%"></i></span><b>${w[i].toFixed(2)}</b></div>`).join('') +
      `<p class="small">Agility = 1. Each stat added to the ${esc(build().name)} set, 20,000 fights each. One point of rating: hit and expertise 10 per 1%, crit 14 per 1%.</p>`;
    const hit = state.build === 'cat' ? 'Cat sits at 4% hit (2% from Don Julio\'s Band and Cutthroat\'s Signet, 2% from Nature\'s Reach), under the 8% cap.' :
      'Hybrid sits at 6% hit (2% from gear, 4% from Nature\'s Reach 2/2), under the 8% cap.';
    $('#statnotes').innerHTML = [hit, 'Hit and expertise both count in full: neither build reaches its cap (8% hit, 6.5% expertise).',
      'Strength is close behind Agility: in Cat Form both turn into attack power, and Agility adds crit.',
      'Your weapon\'s damage counts: The Unstoppable Force with Superior Impact and a Dense Weightstone, Manual Crowd Pummeler for the opener.',
      'Intellect and MP5 are worth next to nothing: Shifting Power runs on mana, but you never run out, even in a 5 minute fight.'].map(s => `<li>${esc(s)}</li>`).join('');
  }

  // modals
  function openModal(kind) {
    const P = G.prep, bs = ['cat', 'hybrid'];
    let title = '', body = '';
    const cell = v => `<td class="n ${v > 0 ? '' : 'neg'}">${typeof v === 'number' ? fmt(v) : esc(v)}</td>`;
    if (kind === 'prep') {
      title = 'Consumables and raid buffs';
      body = `<p class="small">${esc(P.intro)} 3 minute boss, 6000 fights each.</p>
      <div class="scroll"><table><thead><tr><th>Consumable</th><th class="n">Cat</th><th class="n">Hybrid</th></tr></thead><tbody>` +
        P.consumables.map(c => `<tr><td><a href="${WH}item=${c.item}" target="_blank" rel="noopener"><i class="ic sm" style="background-image:url(${icon(c.icon, 'small')})"></i> ${esc(c.name)}</a>
          <div class="what">${esc(c.what)}${c.note ? ' · ' + esc(c.note) : ''}</div>
          ${c.alts.map(a => `<div class="alt">Instead: ${esc(a.name)} ${sign(a.v.cat)} (${sign(a.v.hybrid)})</div>`).join('')}</td>${bs.map(b => cell(c.v[b])).join('')}</tr>`).join('') +
        `</tbody></table></div><p class="small">${esc(P.consumablesSmall)}</p>
      <h3 class="card-h" style="margin-top:18px">Raid buffs</h3>
      <div class="scroll"><table><thead><tr><th>Buff</th><th>From</th><th class="n">Cat</th><th class="n">Hybrid</th></tr></thead><tbody>` +
        P.buffs.map(c => `<tr><td><a href="${c.item ? WH + 'item=' + c.item : WH + 'spell=' + c.spell}" target="_blank" rel="noopener"><i class="ic sm" style="background-image:url(${icon(c.icon, 'small')})"></i> ${esc(c.name)}</a>
          <div class="what">${esc(c.what)}${c.note ? ' · ' + esc(c.note) : ''}</div></td><td>${esc(c.from)}</td>${bs.map(b => cell(c.v[b])).join('')}</tr>`).join('') +
        `</tbody></table></div><p class="small">${esc(P.buffAdds)}</p>`;
    } else if (kind === 'races') {
      title = 'Which race?';
      body = `<p>${md(P.races.note)}</p><div class="scroll"><table><thead><tr><th>Race</th><th>Racial that counts</th><th class="n">Cat</th><th class="n">Hybrid</th></tr></thead><tbody>` +
        P.races.list.map(r => {
          const tops = Object.fromEntries(bs.map(b => [b, Math.max(...P.races.list.map(x => x.dps[b]))]));
          return `<tr><td><i class="ic sm" style="background-image:url(${icon(r.icon, 'small')})"></i> ${esc(r.name)}<div class="what">${esc(r.faction)}</div></td>
          <td>${r.racials.map(x => `<a href="${WH}spell=${x.spell}" target="_blank" rel="noopener">${esc(x.name)}</a> <span class="what">${esc(x.what)}</span>`).join('<br>')}</td>
          ${bs.map(b => `<td class="n ${r.dps[b] === tops[b] ? 'best' : ''}">${fmt(r.dps[b])}</td>`).join('')}</tr>`;
        }).join('') + `</tbody></table></div><p class="small">${esc(P.races.foot)}</p>`;
    }
    $('#infotitle').textContent = title;
    $('#infobody').innerHTML = body;
    $('#infomodal').hidden = false;
    document.body.classList.add('modal-open');
  }
  function closeModal() { $('#infomodal').hidden = true; document.body.classList.remove('modal-open'); }

  function render() { chips(); pick(); talents(); play(); prep(); stats(); save(); }

  document.addEventListener('click', e => {
    const bt = e.target.closest('[data-build]');
    if (bt) { state.build = bt.dataset.build; render(); return; }
    const f = e.target.closest('[data-fight]');
    if (f) { state.fight = +f.dataset.fight; render(); return; }
    const t = e.target.closest('.tal');
    if (t) { showTal(t.dataset.t); return; }
    const m = e.target.closest('[data-modal]');
    if (m) { openModal(m.dataset.modal); return; }
    if (e.target.closest('.modal-close') || e.target.id === 'infomodal') closeModal();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  $('#copy').addEventListener('click', async () => {
    const toast = $('#toast');
    try { await navigator.clipboard.writeText(build().talents); toast.textContent = 'Talent string copied'; }
    catch (e) { toast.textContent = 'Copy failed: select the string beside the button'; }
    toast.hidden = false; setTimeout(() => { toast.hidden = true; }, 1800);
  });

  $('#simdate').textContent = `Simmed ${G.meta.simDate}`;
  $('#foot').innerHTML = `Every number is a WoWSims Forever sim (master ${esc(G.meta.forever)}, ${esc(G.meta.simDate)}): a Tauren with the build's preset gear, full raid buffs and the sim's feral consumables, one level 63 boss with no creature type, 250 ms reaction time, 3000 fights per number (consumables and buffs 6000, stat weights 20,000). Talent text and icons from Wowhead's WoW Forever database. Rotation from the sim's Adaptive Cat APL. Built in the style of the Forever Hunter guide.`;
  render();
}
