import simlib as s, json, subprocess
OUT = s.S + '/runs/batch1.json'
t = open(s.S + '/wh/talents.txt').read(); i = t.index('{', t.index('setPageData('))
wh, _ = json.JSONDecoder().raw_decode(t, i)
trees = [sorted(wh['talents'][tab].values(), key=lambda x: (x['row'], x['col'])) for tab in ('283', '281', '282')]

def spells(build, iters=3000, **kw):
    setup = f'{s.CACHE}/sp_{build}_{kw.get("duration",180)}.siml'; open(setup, 'w').write(s.setup(build, iterations=iters, **kw))
    apl = s.FC + '/apls/adaptive.apl.siml'
    req = {'siml': open(apl).read(), 'path': apl, 'settingsFile': setup, 'iterations': iters, 'seed': 1}
    p = subprocess.run([s.SIM + '/bin/wowsimcli', 'siml', 'sim'], input=json.dumps(req), capture_output=True, text=True, cwd=s.SIM)
    return json.loads(p.stdout)

res = {}
for b in ('cat', 'hybrid'):
    r = {'dps': {}, 'talents': {}, 'races': {}}
    for d in (90, 180, 300):
        r['dps'][d] = s.dps(s.setup(b, duration=d))
    sp = spells(b)
    r['spells'] = [(x.get('name'), json.loads(x['id']) if isinstance(x['id'], str) else x['id'], x['dps'], x['casts']) for x in sp['spells']]
    r['spellsTotal'] = sp['dps']['mean']
    base = r['dps'][180]
    trees_str = s.TALENTS[b].split('-')
    for ti, tree in enumerate(trees):
        digits = list(trees_str[ti].ljust(len(tree), '0'))
        for k, tal in enumerate(tree):
            pts = int(digits[k])
            if not pts:
                continue
            vals = []
            for new in (0, pts - 1):
                if new == 0 and vals:  # one-rank talent: same as all points
                    break
                dd = digits.copy(); dd[k] = str(new)
                parts = trees_str.copy(); parts[ti] = ''.join(dd).rstrip('0')
                try:
                    vals.append(round(base - s.dps(s.setup(b, talents='-'.join(parts))), 1))
                except RuntimeError as e:
                    vals.append(str(e)[:200])
            r['talents'][tal['name']] = {'pts': pts, 'max': len(tal['ranks']), 'all': vals[0], 'last': vals[1] if pts > 1 and len(vals) > 1 else None}
    for race in ('night_elf', 'tauren', 'high_order_skyborne', 'windshaper_skyborne'):
        r['races'][race] = s.dps(s.setup(b, race=race))
    res[b] = r
    print(b, r['dps'], r['races'])
json.dump(res, open(OUT, 'w'), indent=1)
