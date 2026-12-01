#!/usr/bin/env python3
"""Writes guide/data/talents.js: the druid's three talent trees from Wowhead's Forever talent data, checked against the
sim's ui/sim/talents/trees/druid.json (names, positions, ranks). FD_WORK holds wh/talents.txt (a saved copy of
https://nether.wowhead.com/forever/data/talents-classic) and the sim checkout."""
import json, os, re
S = os.environ.get('FD_WORK', os.path.expanduser('~/feral-work'))
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'guide', 'data', 'talents.js')
TREES = [('283', 'Balance', 'bal'), ('281', 'Feral Combat', 'feral'), ('282', 'Restoration', 'resto')]


def clean(t):
    t = re.sub(r'<!--.*?-->', '', t)
    t = re.sub(r'<br\s*/?>', ' ', t)
    t = re.sub(r'<[^>]+>', '', t)
    return re.sub(r'\s+', ' ', t.replace('&nbsp;', ' ').replace('&amp;', '&')).strip()


text = open(os.path.join(S, 'wh', 'talents.txt')).read()
data, _ = json.JSONDecoder().raw_decode(text, text.index('{', text.index('setPageData(')))
sim = json.load(open(os.path.join(S, 'sim', 'ui', 'sim', 'talents', 'trees', 'druid.json')))
trees = []
for (tab, name, key), st in zip(TREES, sim):
    raw = sorted(data['talents'][tab].values(), key=lambda x: (x['row'], x['col']))
    a = [(x['name'], x['row'], x['col'], len(x['ranks'])) for x in raw]
    b = [(x['fancyName'], x['location']['rowIdx'], x['location']['colIdx'], x['maxPoints']) for x in st['talents']]
    if a != b:
        raise SystemExit(f'{name}: Wowhead and the sim disagree\n{a}\n{b}')
    pos = {x['id']: (x['row'], x['col']) for x in raw}
    talents = []
    for x in raw:
        rq = x['requires'][0] if x['requires'] else None
        talents.append({'row': x['row'], 'col': x['col'], 'max': len(x['ranks']), 'name': x['name'], 'icon': x['icon'],
                        'spell': x['ranks'][0], 'ranks': [clean(x['descriptions'][str(r + 1)]) for r in range(len(x['ranks']))],
                        'req': {'row': pos[rq['id']][0], 'col': pos[rq['id']][1], 'qty': rq['qty']} if rq else None,
                        'reqPoints': x['requiredPoints']})
    trees.append({'key': key, 'name': name, 'bg': f'https://wow.zamimg.com/images/wow/talents/backgrounds/tbc/{tab}.jpg', 'talents': talents})
with open(OUT, 'w') as f:
    f.write("// Druid talent trees from Wowhead's WoW Forever talent calculator, checked against WoWSims Forever's trees.\n")
    f.write('window.TALENTS = ' + json.dumps({'hashVersion': data['hashVersion'], 'trees': trees}, separators=(',', ':'), ensure_ascii=False) + ';\n')
print('wrote', OUT)
