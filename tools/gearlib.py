import json, os
S = os.environ.get('FD_WORK', os.path.expanduser('~/feral-work'))
db = json.load(open(S + '/sim/assets/database/db.json'))
NAMES = json.load(open(S + '/sim/sim/siml/names.json'))
ITEMS = {i['id']: i for i in db['items']}
ENCH = {e['effectId']: e for e in db['enchants']}
ZONES = {z['id']: z['name'] for z in db['zones']}
NPCS = {n['id']: n for n in db['npcs']}
FACS = {f['id']: f['name'] for f in db['factions']}
SUFFIX = {s['id']: s for s in db['randomSuffixes']}
ID_OF = NAMES['items']; ENCH_ID = {k: v['effectId'] for k, v in NAMES['enchants'].items()}
SLOT_TYPE = {'head': 1, 'neck': 2, 'shoulder': 3, 'back': 4, 'chest': 5, 'wrist': 6, 'hands': 7, 'waist': 8, 'legs': 9,
             'feet': 10, 'finger1': 11, 'finger2': 11, 'trinket1': 12, 'trinket2': 12, 'main_hand': 13, 'ranged': 14}
# Sim's CatEp per point (ui/specs/druid/feral_ep.ts); stat index -> weight
EP = {0: .5977, 1: .6774, 3: .0512, 13: .0214, 14: .2448, 16: .2448, 17: .5751, 18: .5303, 19: .2071, 20: .0826, 21: .5498, 39: .0717}
PROF = {1: 'Alchemy', 2: 'Blacksmithing', 3: 'Enchanting', 4: 'Engineering', 8: 'Leatherworking', 11: 'Tailoring'}
REP = {4: 'Neutral', 5: 'Friendly', 6: 'Honored', 7: 'Revered', 8: 'Exalted'}

def parse_row(rest):
    """'feralheart_cap + lesser_arcane_amalgamation_1508' -> (id, suffix, enchant)"""
    ench = None
    if '+' in rest:
        rest, e = [x.strip() for x in rest.split('+')]
        ench = ENCH_ID[e]
    parts = rest.split()
    suffix = NAMES['suffixes'][parts[1]] if len(parts) > 1 else None
    return ID_OF[parts[0]], suffix, ench

NAME_OF = {}
for _n, _i in NAMES['items'].items(): NAME_OF.setdefault(_i, _n)
ENCH_NAME = {}
for _n, _i in ENCH_ID.items(): ENCH_NAME.setdefault(_i, _n)
SUF_NAME = {}
for _n, _i in NAMES['suffixes'].items(): SUF_NAME.setdefault(_i, _n)

def row(iid, suffix=None, ench=None):
    r = NAME_OF[iid]
    if suffix: r += ' ' + SUF_NAME[suffix]
    if ench: r += ' + ' + ENCH_NAME[ench]
    return r

def stats(it):
    so = (it.get('scalingOptions') or {}).get('0', {})
    return {int(k): v for k, v in (so.get('stats') or {}).items()}

def ep(it):
    st = stats(it); v = sum(EP.get(k, 0) * x for k, x in st.items())
    so = (it.get('scalingOptions') or {}).get('0', {})
    if it.get('type') == 13 and so.get('unroundedDps'):
        v += 2.168 * so['unroundedDps']
    return v

def ilvl(it):
    return (it.get('scalingOptions') or {}).get('0', {}).get('ilvl', 0)

def usable(it, slot):
    if it.get('type') != SLOT_TYPE[slot] or it.get('phase', 1) != 1: return False
    if it.get('classAllowlist') and 11 not in it['classAllowlist']: return False
    if it.get('armorType', 0) not in (0, 1, 2): return False
    if slot == 'main_hand' and not (it.get('handType') == 4 and it.get('weaponType') in (4, 6, 8)): return False
    if slot == 'ranged' and it.get('rangedWeaponType') != 6: return False
    srcs = it.get('sources') or []
    if not srcs or all('pvp' in s for s in srcs): return False
    return it.get('quality', 0) >= 2

def source_text(it):
    out = []
    for s in it.get('sources') or []:
        k, v = next(iter(s.items()))
        if k == 'drop':
            who = NPCS.get(v.get('npcId'), {}).get('name') or v.get('otherName') or ''
            z = ZONES.get(v.get('zoneId'), '')
            out.append(f"Drop: {who} ({z})" if who and z else f"Drop: {who or z or 'world drop'}")
        elif k == 'quest':
            out.append(f"Quest: {v.get('name')}" + (f" ({ZONES[v['zoneId']]})" if v.get('zoneId') in ZONES else ''))
        elif k == 'soldBy':
            z = ZONES.get(v.get('zoneId'), ''); f = {1: ', Alliance', 2: ', Horde'}.get(v.get('faction'), '')
            out.append(f"Vendor: {v.get('npcName')}" + (f" ({z}{f})" if z else ''))
        elif k == 'crafted':
            out.append('Crafted: ' + PROF.get(v.get('profession'), 'profession'))
        elif k == 'rep':
            out.append(f"Reputation: {FACS.get(v.get('repFactionId'), '')} {REP.get(v.get('repLevel'), '')}".strip())
        elif k == 'pvp':
            out.append('PvP')
    seen = []
    for o in out:
        if o not in seen: seen.append(o)
    return seen
