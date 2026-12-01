"""Builds feral cat SIML setups and runs them with wowsimcli."""
import json, os, subprocess, hashlib, tempfile
S = os.environ.get('FD_WORK', os.path.expanduser('~/feral-work'))
SIM = S + '/sim'
CACHE = S + '/runs/cache'
os.makedirs(CACHE, exist_ok=True)
FC = SIM + '/ui/specs/druid/feralcat'

def gear_rows(name):
    rows = {}
    for l in open(f'{FC}/gear_sets/{name}.gear.siml').read().splitlines()[1:]:
        if l.strip():
            slot, rest = l.split(None, 1)
            rows[slot] = rest.strip()
    return rows

TALENTS = {'cat': '050021-53200032123012125001-055', 'hybrid': '050012-50230302123110125011-055'}
GEAR = {'cat': gear_rows('cat'), 'hybrid': gear_rows('hybrid')}
CONSUMABLES = {
    'flask': 'flask_of_natural_aggression', 'food': 'swiftstrike_steak', 'conjured': 'demonic_rune',
    'explosive': 'ez_thro_dark_bomb', 'mh_imbue': 'dense_weightstone', 'swap_mh_imbue': 'dense_weightstone',
    'extra': ['juju_might', 'ground_scorpok_assay', 'goblin_sapper_charge', 'juju_power', 'rumsey_rum_black_label', 'dragonbreath_chili'],
    'elixir': ['elixir_of_the_mongoose', 'elixir_of_the_phalanx', 'greater_mageblood_elixir', 'gift_of_arthas',
               'elixir_of_minor_force', 'greater_arcane_elixir', 'elixir_of_fire_power'],
    'resource_pot': 'major_mana_potion', 'offensive_pot': 'mighty_rage_potion',
}
BUFFS = ['greater_blessing_of_kings', 'greater_blessing_of_might 1']
PARTY = ['mana_spring_totem']
RAID = ['arcane_intellect', 'prayer_of_spirit', 'mark_of_the_wild', 'power_word_fortitude',
        'strength_of_earth_totem 1', 'grace_of_air_totem 1', 'windfury_totem', 'battle_shout 1']
DEBUFFS = ['judgement_of_wisdom', 'sunder_armor', 'gift_of_arthas', 'vindication']
SWAP = 'manual_crowd_pummeler + enchant_2h_weapon_superior_impact'

def setup(build='cat', talents=None, race='tauren', duration=180, cons=None, buffs=None, party=None, raid=None,
          debuffs=None, gear=None, swap=SWAP, iterations=3000, seed=1, mob_type=None, bonus=None, settings_extra=(), apl=None):
    talents = talents or TALENTS[build]
    gear = dict(gear or GEAR[build])
    cons = CONSUMABLES if cons is None else cons
    L = ['siml 1', 'spec feral_cat_druid', f'talents "{talents}"', f'use "{apl or FC + "/apls/adaptive.apl.siml"}"', '',
         'settings:', f'  race {race}', '  profession1 engineering', '  profession2 enchanting', '  reaction_time 250ms',
         '  distance_from_target 25', '  assume_bleed_active', *['  ' + s for s in settings_extra], '', 'gear:']
    for slot in ['head', 'neck', 'shoulder', 'back', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet', 'finger1',
                 'finger2', 'trinket1', 'trinket2', 'main_hand', 'ranged']:
        if gear.get(slot):
            L.append(f'  {slot} {gear[slot]}')
    if bonus:
        L.append('  bonus_stats(stats(' + ', '.join(f'{k}={v}' for k, v in bonus.items()) + '))')
    if swap:
        L += ['  enable_item_swap', '', 'item_swap:', f'  main_hand {swap}']
    L += ['', 'consumables:']
    for k, v in cons.items():
        if v:
            L.append(f'  {k} ' + (', '.join(v) if isinstance(v, list) else v))
    for sec, vals in (('buffs', BUFFS if buffs is None else buffs), ('party_buffs', PARTY if party is None else party),
                      ('raid_buffs', RAID if raid is None else raid), ('debuffs', DEBUFFS if debuffs is None else debuffs)):
        if vals:
            L += ['', sec + ':'] + ['  ' + v for v in vals]
    L += ['', 'sim:', f'  iterations {iterations}', f'  fixed_rng_seed {seed}', '', 'encounter:', f'  duration {duration}',
          '  duration_variation 5', '  execute_proportion_20 0.2', '  execute_proportion_35 0.35',
          '  targets(id=31146,', '      name="Raid Target",', '      level=63,']
    if mob_type:
        L.append(f'      mob_type={mob_type},')
    L += ['      stats(attack_power=320, block_value=54, armor=3731, health=1428900),', '      min_base_damage=2601,',
          '      damage_spread=0.5,', '      swing_speed=2,', '      parry_haste,', '      can_crush)', '']
    return '\n'.join(L)

def run(text, keep=False):
    h = hashlib.sha1(text.encode()).hexdigest()[:16]
    out = f'{CACHE}/{h}.json'
    if not os.path.exists(out):
        src = f'{CACHE}/{h}.siml'
        open(src, 'w').write(text)
        p = subprocess.run([SIM + '/bin/wowsimcli', 'sim', '--infile', src, '--outfile', out], capture_output=True, text=True)
        if p.returncode or not os.path.exists(out):
            raise RuntimeError(p.stdout[-2000:] + p.stderr[-2000:])
    r = json.load(open(out))
    if r.get('error'):
        raise RuntimeError(json.dumps(r['error'])[:2000])
    return r

def dps(text):
    return run(text)['raidMetrics']['dps']['avg']

def player(r):
    return r['raidMetrics']['parties'][0]['players'][0]
