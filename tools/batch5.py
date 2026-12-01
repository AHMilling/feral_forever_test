"""Confirms every option that beat the set in batch4: 3 seeds x 10000 fights, paired against the set."""
import simlib as s, gearlib as g, json, statistics
b4 = json.load(open(s.S + '/runs/batch4.json'))
res = {}
for b in b4:
    base_rows = {k: g.parse_row(v) for k, v in s.GEAR[b].items()}
    def gear_with(ch):
        rows = {k: g.row(*v) for k, v in base_rows.items()}
        for k, v in ch.items(): rows[k] = g.row(*v)
        return rows
    for sl, rows in b4[b].items():
        for r in rows:
            if r['worn'] or r['d'] <= 1.0: continue
            ds = []
            for seed in (101, 202, 303):
                base = s.dps(s.setup(b, iterations=10000, seed=seed))
                alt = s.dps(s.setup(b, gear=gear_with({r['slot']: (r['id'], None, base_rows[r['slot']][2])}), iterations=10000, seed=seed))
                ds.append(alt - base)
            key = f"{b}:{sl}:{r['id']}"
            res[key] = {'mean': round(statistics.mean(ds), 2), 'runs': [round(x, 2) for x in ds]}
            print(key, g.ITEMS[r['id']]['name'], res[key], flush=True)
json.dump(res, open(s.S + '/runs/batch5.json', 'w'), indent=1)
