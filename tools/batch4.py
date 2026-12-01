import simlib as s, gearlib as g, json, sys
OUT = s.S + '/runs/batch4.json'
res = {}
SLOTS = ['head', 'neck', 'shoulder', 'back', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet', 'finger', 'trinket', 'main_hand', 'ranged']
for b in ('cat', 'hybrid'):
    base_rows = {k: g.parse_row(v) for k, v in s.GEAR[b].items()}
    worn = {k: v[0] for k, v in base_rows.items()}
    def gear_with(changes):
        rows = {k: g.row(*v) for k, v in base_rows.items()}
        for k, v in changes.items(): rows[k] = g.row(*v)
        return rows
    def run(changes, it, seed):
        return s.dps(s.setup(b, gear=gear_with(changes), iterations=it, seed=seed))
    out = {}
    for slot in SLOTS:
        keys = [slot + '1', slot + '2'] if slot in ('finger', 'trinket') else [slot]
        cands = [it for it in g.ITEMS.values() if g.usable(it, keys[0]) and g.ilvl(it) >= 45 and not it.get('randomSuffixOptions')]
        cands.sort(key=lambda it: -g.ep(it))
        pick = cands[:16]
        if slot in ('trinket', 'ranged', 'main_hand'):
            pick += [it for it in cands if it.get('itemEffects') and it not in pick][:20]
        ids = {it['id'] for it in pick} | {worn[k] for k in keys}
        base_s = run({}, 2000, 11)
        screen = []
        for iid in ids:
            best = None
            for k in keys:
                if iid in worn.values() and worn[k] != iid: continue
                if iid in worn.values() and worn[k] == iid: d = base_s
                else:
                    try: d = run({k: (iid, None, base_rows[k][2])}, 2000, 11)
                    except RuntimeError as e: print('ERR', iid, str(e)[:120]); continue
                if best is None or d > best[0]: best = (d, k)
            if best: screen.append((best[0] - base_s, iid, best[1]))
        screen.sort(reverse=True)
        conf_base = run({}, 6000, 22)
        top = screen[:8]
        for k in keys:
            if all(x[1] != worn[k] for x in top): top.append(next(x for x in screen if x[1] == worn[k]))
        rows = []
        for d0, iid, k in top:
            d = 0.0 if iid == worn[k] else run({k: (iid, None, base_rows[k][2])}, 6000, 22) - conf_base
            rows.append({'id': iid, 'slot': k, 'd': round(d, 1), 'screen': round(d0, 1), 'worn': iid in worn.values()})
        rows.sort(key=lambda r: -r['d'])
        out[slot] = rows
        print(b, slot, [(g.ITEMS[r['id']]['name'], r['d']) for r in rows[:6]], flush=True)
    res[b] = out
    json.dump(res, open(OUT, 'w'), indent=1)
