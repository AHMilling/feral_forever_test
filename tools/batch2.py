import simlib as s, json, copy
OUT = s.S + '/runs/batch2.json'
IT = 6000
def d(b, **kw): return s.dps(s.setup(b, iterations=IT, **kw))
res = {}
for b in ('cat', 'hybrid'):
    base = d(b); r = {'base': base, 'cons': {}, 'alts': {}, 'buffs': {}, 'adds': {}, 'balts': {}}
    r['noCons'] = base - d(b, cons={}, swap=s.SWAP)
    C = s.CONSUMABLES
    for k, v in C.items():
        items = v if isinstance(v, list) else [v]
        for it in items:
            c = copy.deepcopy(C)
            if isinstance(v, list): c[k] = [x for x in v if x != it]
            else: c[k] = None
            if k == 'mh_imbue': c['swap_mh_imbue'] = C['swap_mh_imbue']
            try: r['cons'][f'{k}:{it}'] = round(base - d(b, cons=c), 1)
            except RuntimeError as e: r['cons'][f'{k}:{it}'] = 'ERR ' + str(e)[:150]
    ALTS = {'flask': ['flask_of_natural_precision', 'flask_of_natural_swiftness', 'flask_of_distilled_wisdom'],
            'food': ['mightfish_steak', 'grilled_squid'],
            'offensive_pot': ['major_frenzy_potion'],
            'mh_imbue': ['elemental_sharpening_stone', 'dense_sharpening_stone'],
            'explosive': ['ez_thro_dynamite_ii', 'dense_dynamite', 'thorium_grenade'],
            'conjured': ['thistle_tea'],
            'elixir:elixir_of_the_mongoose': ['elixir_of_cunning', 'elixir_of_greater_agility'],
            'extra:juju_power': ['winterfall_firewater', 'scroll_of_strength_iv'],
            'extra:juju_might': ['winterfall_firewater']}
    for k, alts in ALTS.items():
        for a in alts:
            c = copy.deepcopy(C)
            if ':' in k:
                key, it = k.split(':'); c[key] = [a if x == it else x for x in c[key]]
            else:
                c[k] = a
                if k == 'mh_imbue': c['swap_mh_imbue'] = a
            try: r['alts'][f'{k}->{a}'] = round(d(b, cons=c) - base, 1)
            except RuntimeError as e: r['alts'][f'{k}->{a}'] = 'ERR ' + str(e)[:150]
    r['noBuffs'] = base - d(b, buffs=[], party=[], raid=[], debuffs=[])
    for sec, lst in (('buffs', s.BUFFS), ('party', s.PARTY), ('raid', s.RAID), ('debuffs', s.DEBUFFS)):
        for x in lst:
            kw = {sec: [y for y in lst if y != x]}
            try: r['buffs'][f'{sec}:{x}'] = round(base - d(b, **kw), 1)
            except RuntimeError as e: r['buffs'][f'{sec}:{x}'] = 'ERR ' + str(e)[:150]
    for sec, lst, add in (('debuffs', s.DEBUFFS, ['curse_of_recklessness', 'expose_armor', 'faerie_fire', 'curse_of_elements', 'judgement_of_light']),
                          ('raid', s.RAID, ['trueshot_aura', 'leader_of_the_pack'])):
        for x in add:
            try: r['adds'][f'{sec}:{x}'] = round(d(b, **{sec: lst + [x]}) - base, 1)
            except RuntimeError as e: r['adds'][f'{sec}:{x}'] = 'ERR ' + str(e)[:150]
    for a in ('greater_blessing_of_wisdom 1',):
        try: r['balts']['might->' + a] = round(d(b, buffs=['greater_blessing_of_kings', a]) - base, 1)
        except RuntimeError as e: r['balts']['might->' + a] = 'ERR ' + str(e)[:150]
    res[b] = r
    print(b, json.dumps(r, indent=0)[:3000])
json.dump(res, open(OUT, 'w'), indent=1)
