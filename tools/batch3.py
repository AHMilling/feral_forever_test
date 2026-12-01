import simlib as s, json
IT = 20000
STEPS = {'agility': 50, 'strength': 50, 'attack_power': 100, 'intellect': 50, 'crit_rating': 28, 'hit_rating': -20,
         'hit_rating+': 20, 'haste_rating': 30, 'expertise_rating': -20, 'expertise_rating+': 20, 'armor_penetration': 100, 'mp5': 20, 'stamina': 50}
res = {}
for b in ('cat', 'hybrid'):
    base = s.dps(s.setup(b, iterations=IT))
    r = {}
    for k, v in STEPS.items():
        name = k.rstrip('+')
        dd = s.dps(s.setup(b, iterations=IT, bonus={name: v}))
        r[k] = (dd - base) / v
    agi = r['agility']
    res[b] = {'base': base, 'perPoint': r, 'norm': {k: round(v / agi, 2) for k, v in r.items()}}
    print(b, round(base, 1), res[b]['norm'])
json.dump(res, open(s.S + '/runs/batch3.json', 'w'), indent=1)
