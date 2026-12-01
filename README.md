# Forever Feral Druid Guide

A feral (cat) druid guide for WoW Forever, built like the Forever Hunter guide:

- `guide/` — the class guide in five steps: pick a build (Cat or Hybrid Cat), talents, how to play, before the pull, gear stats.
- `prebis/` — pre-raid best in slot for both sets, slot by slot, with enchants, sources and the next options.

Open `index.html`, or serve the folder (`python3 -m http.server`) and open the printed address. Icons and links load from Wowhead.

## Where the numbers come from

Every number is a WoWSims Forever sim (master `1945367`, 2026-12-01): 180 s, one level 63 boss with no creature type,
a Tauren with full raid buffs and the sim's feral consumables, 250 ms reaction time, run on the sim's feral presets
(Cat and Hybrid gear and talents, Adaptive Cat rotation). The pre-raid page's Method tab lists the gear search.

## Rebuilding the data

`guide/data/guide.js`, `guide/data/talents.js` and `prebis/data.js` are generated; do not edit them by hand.
The scripts in `tools/` build a WoWSims Forever checkout's `wowsimcli`, run the sims and write the data files:

0. `build_talents.py` — the talent trees.
1. `batch1.py` — DPS at 90/180/300 s, damage sources, every talent's value, races.
2. `batch2.py` — consumables and buffs, one at a time.
3. `batch3.py` — stat weights.
4. `batch4.py` — the per-slot gear search.
5. `build_guide.py`, `build_prebis.py` — write the data files.

Set `FD_WORK` to a folder holding the `sim` checkout (with `bin/wowsimcli` built), `wh/talents.txt` (Wowhead's
Forever talent data) and a `runs` folder.
