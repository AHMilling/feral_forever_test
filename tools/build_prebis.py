#!/usr/bin/env python3
"""Writes prebis/data.js: the two preset sets, each slot's options from the per-slot search (runs/batch4.json)."""
import json, os, sys
import gearlib as g, simlib as s
S = s.S
OUT = sys.argv[1] if len(sys.argv) > 1 else '' + os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/prebis/data.js'
b1 = json.load(open(S + '/runs/batch1.json'))
b4 = json.load(open(S + '/runs/batch4.json'))
extra = json.load(open(S + '/runs/batch5.json')) if __import__('os').path.exists(S + '/runs/batch5.json') else {}

STAT = {0: 'Strength', 1: 'Agility', 2: 'Stamina', 3: 'Intellect', 13: 'Spirit', 14: 'Attack Power', 16: 'Feral Attack Power',
        27: 'Armor', 28: 'Armor', 39: 'MP5'}
RATING = {17: ('hit', 10), 18: ('crit', 14), 19: ('haste', 10), 21: ('expertise', 10)}
LABEL = {'head': 'Head', 'neck': 'Neck', 'shoulder': 'Shoulders', 'back': 'Back', 'chest': 'Chest', 'wrist': 'Wrists',
         'hands': 'Hands', 'waist': 'Waist', 'legs': 'Legs', 'feet': 'Feet', 'finger': 'Rings', 'trinket': 'Trinkets',
         'main_hand': 'Two-hander', 'ranged': 'Idol'}
ORDER = ['head', 'neck', 'shoulder', 'back', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet', 'finger', 'trinket', 'main_hand', 'ranged']
# Vendor reputation the game files don't carry: the Alterac Valley quartermasters sell these at Exalted.
AV_EXALTED = {19323, 19325}


def stat_line(it, suffix=None):
    st = dict(g.stats(it))
    if suffix and isinstance(g.SUFFIX.get(suffix, {}).get('stats'), list):
        rpp = (it.get('scalingOptions') or {}).get('0', {}).get('randPropPoints', 0)
        for i, v in enumerate(g.SUFFIX[suffix]['stats']):
            if v: st[i] = st.get(i, 0) + round(rpp * v / 10000)
    out = []
    so = (it.get('scalingOptions') or {}).get('0', {})
    if it.get('type') == 13 and so.get('weaponDamageMin'):
        out.append(f"{so['weaponDamageMin']}–{so['weaponDamageMax']} damage, {it.get('weaponSpeed')} speed ({so['unroundedDps']:.1f} DPS)")
    for k in (1, 0, 14, 16, 2, 3, 13, 39):
        if st.get(k): out.append(f"+{st[k]} {STAT[k]}")
    for k, (n, per) in RATING.items():
        if st.get(k): out.append(f"+{st[k] / per:g}% {n}")
    arm = st.get(27, 0) + st.get(28, 0)
    if arm and not out: out.append(f"{arm} Armor")
    elif st.get(28): out.append(f"+{st[28]} bonus Armor")
    if it.get('itemEffects'): out.append('Equip, use or proc effect')
    return out


def src(it):
    t = g.source_text(it)
    if it['id'] in AV_EXALTED:
        t = ['Alterac Valley quartermaster, Exalted (Frostwolf Clan or Stormpike Guard)']
    return t


items = {}


def add(iid, suffix=None):
    it = g.ITEMS[iid]
    key = f'{iid}' + (f':{suffix}' if suffix else '')
    if key not in items:
        name = it['name'] + (' ' + g.SUFFIX[suffix]['name'] if suffix else '')
        items[key] = {'id': iid, 'name': name, 'icon': it.get('icon'), 'q': it.get('quality'), 'stats': stat_line(it, suffix),
                      'src': src(it), 'ilvl': g.ilvl(it), 'set': it.get('setName'), 'side': it.get('factionRestriction', 0)}
    return key


SLOTWORD = {'neck': 'Necklace', 'wrist': 'Bracer', 'feet': 'Boots', 'back': 'Cloak', 'chest': 'Chest', 'hands': 'Gloves', 'main_hand': '2H Weapon'}
ENAMES = {}
for _e in g.db['enchants']: ENAMES.setdefault(_e['effectId'], []).append(_e)
SN = {0: 'Strength', 1: 'Agility', 2: 'Stamina', 3: 'Intellect', 13: 'Spirit', 28: 'Armor'}


def ench_name(e, slot=None):
    if not e: return None
    cands = ENAMES.get(e, [g.ENCH[e]])
    word = SLOTWORD.get((slot or '').rstrip('12'))
    prim = g.ENCH[e]
    pick = prim if not word or f'Enchant {word} -' in prim['name'] or not prim['name'].startswith('Enchant ') else next((c for c in cands if f'Enchant {word} -' in c['name']), prim)
    st = {i: v for i, v in enumerate(pick.get('stats') or []) if v}
    if len(st) == 5 and len(set(st.values())) == 1: what = f"+{list(st.values())[0]} all stats" if 0 in st else f"+{list(st.values())[0]} all resistances"
    else: what = ', '.join(f"+{v} {SN.get(i, '')}".strip() for i, v in st.items())
    if pick.get('weaponDamage'): what = f"+{pick['weaponDamage']} weapon damage"
    if e == 911: what = '+8% run speed'
    return {'name': pick['name'].replace('Enchant ', ''), 'what': what}


sets = {}
for b in ('cat', 'hybrid'):
    rows = {k: g.parse_row(v) for k, v in s.GEAR[b].items()}
    slots = []
    for sl in ORDER:
        keys = [sl + '1', sl + '2'] if sl in ('finger', 'trinket') else [sl]
        worn = [{'item': add(rows[k][0], rows[k][1]), 'enchant': ench_name(rows[k][2], k)} for k in keys]
        opts = []
        for r in b4[b][sl]:
            if r['worn']:
                continue
            c = extra.get(f"{b}:{sl}:{r['id']}")
            opts.append({'item': add(r['id']), 'd': c['mean'] if c else r['d'], 'conf': bool(c),
                         'replaces': add(rows[r['slot']][0], rows[r['slot']][1]) if len(keys) > 1 else None})
        opts.sort(key=lambda o: -o['d'])
        slots.append({'slot': sl, 'label': LABEL[sl], 'worn': worn, 'opts': opts[:6]})
    sets[b] = {'name': 'Cat' if b == 'cat' else 'Hybrid Cat', 'pieces': '4-piece Feralheart' if b == 'cat' else '6-piece Feralheart',
               'dps': round(b1[b]['dps']['180'], 1), 'talents': s.TALENTS[b], 'slots': slots,
               'swap': {'item': add(9449), 'enchant': ench_name(1896, 'main_hand'), 'note': 'Weapon swap for the opener: 30 s of haste, then back to the two-hander.'}}

import html as H
b2 = json.load(open(S + '/runs/batch2.json'))
b3 = json.load(open(S + '/runs/batch3.json'))


def ench_table():
    rows = ''
    for sl in ORDER:
        if sl in ('finger', 'trinket', 'ranged'): continue
        cells = []
        for b in ('cat', 'hybrid'):
            w = next(x for x in sets[b]['slots'] if x['slot'] == sl)['worn'][0]['enchant']
            cells.append(f"{H.escape(w['name'])} <span class='srcl'>{H.escape(w['what'])}</span>" if w else '–')
        rows += f"<tr><td>{LABEL[sl]}</td><td>{cells[0]}</td><td>{cells[1]}</td></tr>"
    return f"<div class='card scroll'><table><thead><tr><th>Slot</th><th>Cat</th><th>Hybrid Cat</th></tr></thead><tbody>{rows}</tbody></table></div>"


howto = f"""
<h2>The two sets</h2>
<p><b>Cat</b> is the damage set: 4 pieces of Feralheart (head, shoulders, wrists, feet), Timbermaw leather, Shifter's Belt and Agility everywhere else. <b>Hybrid Cat</b> wears 6 pieces of Feralheart, Stamina and Armor enchants and tank trinkets, so you can switch to Bear Form: {round(b1['cat']['dps']['180'] - b1['hybrid']['dps']['180'])} DPS less on a 3 minute boss.</p>
<h2>Feralheart Raiment</h2>
<p>Sold by Mokvar in Orgrimmar (Horde) and Deliana in Ironforge (Alliance). Pieces from all four Feralheart versions (caster, healer, melee and tank) count toward the same set bonus. What the sim gives each bonus:</p>
<ul><li><b>2 pieces:</b> +8 all resistances.</li><li><b>3 pieces:</b> +8 mana every 5 s.</li>
<li><b>4 pieces:</b> your melee swings can restore Energy over 5 s, your spells mana, and hits you take in a bear form Rage.</li>
<li><b>5 pieces:</b> Wild Heart: a hit you take can give +10% run speed for 8 s.</li><li><b>6 pieces:</b> +40 attack power.</li></ul>
<h2>Hit, crit and expertise</h2>
<p>The hit cap is 8%, and neither set reaches it: Cat has 4% (Don Julio's Band and Cutthroat's Signet, plus Nature's Reach 1/2), Hybrid 6% (Don Julio's Band and Stalwart Cloak, plus Nature's Reach 2/2). So hit counts in full, but per 1% crit is still worth more: {round(b3['cat']['norm']['crit_rating'] * 14, 1)} Agility for 1% crit against {round(b3['cat']['norm']['hit_rating'] * 10, 1)} for 1% hit on Cat. Expertise (cap 6.5%) is worth about as much as hit per point.</p>
<h2>The weapons</h2>
<p>The Unstoppable Force (Alterac Valley, Exalted) with Superior Impact and a Dense Weightstone. Manual Crowd Pummeler (Gnomeregan) is the opener: equip it 30+ s before the pull, use it for 30 s of haste, then swap back. It wears the same enchant and stone; the stone on it is worth {b2['cat']['cons']['swap_mh_imbue:dense_weightstone']} DPS.</p>
<p>Horde and Alliance versions of the same item (Darkspear and Theramore, Raider and Theramore gloves, Defiler's and Highlander's) have the same stats and show up side by side in the lists.</p>
<h2>Enchants</h2>
{ench_table()}
"""

method = f"""
<h2>How these were found</h2>
<p>Every number comes from WoWSims Forever (master 1945367, 2026-12-01): a 180 s fight against one level 63 boss with no creature type and no biome; a Tauren druid with full raid buffs and the sim's feral consumables (Flask of Natural Aggression, Elixir of the Mongoose, Juju Power, Juju Might, Ground Scorpok Assay, Swiftstrike Steak, Dense Weightstone, Mighty Rage Potion and the rest of the preset); a 250 ms reaction time; the sim's Adaptive Cat rotation.</p>
<p>The two sets are the sim's own feral presets, Cat and Hybrid, with their talents. They were not searched again from scratch: each slot was searched once against the finished set.</p>
<p>The candidates for each slot: every Phase 1 item a druid can wear in that slot (cloth or leather, a two-hand mace, polearm or staff, an idol), item level 45 or higher, except PvP rank gear and random-suffix items. Of those, the 16 with the most of the sim's own Cat stat weights, and for trinkets, idols and the two-hander up to 20 more with an equip, use or proc effect, since stat weights miss those.</p>
<p>Each candidate was simmed in the set at 2,000 fights, with every other slot unchanged and the set's enchant on it; rings and trinkets were tried in place of each of the two worn ones. The best eight were then run again at 6,000 fights on another seed against the set on that seed. Δ DPS is that second run. A gap under about 2 DPS is a tie. Every option that beat the set's item was run again on three more seeds at 10,000 fights each, and its Δ is the mean of those three.</p>
<p>Not covered: one-handers with an off-hand item (both presets use a two-hander), random-suffix items, biome and creature-type bonuses, and the Max/Cheap budgets of the hunter guide.</p>
<p>Item names, stats and sources come from the sim's item database, built from the game files. Vendor reputation is not in the game files: The Unstoppable Force and Don Julio's Band need Exalted with your Alterac Valley faction.</p>
"""

data = {'meta': {'simDate': '2026-12-01', 'forever': '1945367'}, 'sets': sets, 'items': items, 'howto': howto, 'method': method}
with open(OUT, 'w') as f:
    f.write('// Generated by tools/build_prebis.py from WoWSims Forever runs and its item database. Do not edit by hand.\n')
    f.write('window.BIS = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('wrote', OUT, len(items), 'items')
