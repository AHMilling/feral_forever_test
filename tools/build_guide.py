#!/usr/bin/env python3
"""Writes guide/data/guide.js for the Forever Druid guide from the sim runs (runs/batch1-3.json)."""
import json, os, sys
S = os.environ.get('FD_WORK', os.path.expanduser('~/feral-work'))
OUT = sys.argv[1] if len(sys.argv) > 1 else '' + os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/guide/data/guide.js'
b1 = json.load(open(S + '/runs/batch1.json'))
b2 = json.load(open(S + '/runs/batch2.json'))
b3 = json.load(open(S + '/runs/batch3.json'))
db = json.load(open(S + '/sim/assets/database/db.json'))
NAMES = json.load(open(S + '/sim/sim/siml/names.json'))['items']
ICON = {x['id']: x['icon'] for x in db['itemIcons']}
ICON.update({i['id']: i.get('icon') for i in db['items'] if i.get('icon')})
r1 = lambda x: round(x, 1)
B = ('cat', 'hybrid')


def sources(b):
    g = {'builders': 0, 'bleeds': 0, 'bite': 0, 'white': 0, 'other': 0}
    for name, sid, dps, casts in b1[b]['spells']:
        if sid.get('tag') == 1 and sid.get('itemId') in (12662, 10646):
            continue  # damage you deal to yourself: not part of DPS
        if name in ('Shred', 'Claw'): g['builders'] += dps
        elif name in ('Rip', 'Rake'): g['bleeds'] += dps
        elif name == 'Ferocious Bite': g['bite'] += dps
        elif sid.get('otherId') == 'OtherActionAttack' or name == 'Windfury Totem': g['white'] += dps
        else: g['other'] += dps
    return {k: round(v) for k, v in g.items()}


def tv(b):
    return {k: [v['all'], v['last']] for k, v in b1[b]['talents'].items()}


cons_ids = lambda n: NAMES[n]
G = {
    'meta': {'simDate': '2026-12-01', 'forever': '1945367', 'iterations': 3000},
    'builds': [
        {'id': 'cat', 'main': True, 'name': 'Cat', 'sub': '4-piece Feralheart, full damage', 'difficulty': 'Medium',
         'talents': '050021-53200032123012125001-055', 'gear': 'Cat',
         'dps': {d: r1(b1['cat']['dps'][str(d)]) for d in (90, 180, 300)}, 'sources': sources('cat'),
         'when': 'Pure damage in Cat Form. Shred from behind the boss, keep Rake and Rip up, Ferocious Bite while Rip has time left. The build for any boss where someone else tanks.',
         'notes': [], 'talentValues': tv('cat')},
        {'id': 'hybrid', 'main': True, 'name': 'Hybrid Cat', 'sub': '6-piece Feralheart, ready to tank', 'difficulty': 'Easy',
         'talents': '050012-50230302123110125011-055', 'gear': 'Hybrid',
         'dps': {d: r1(b1['hybrid']['dps'][str(d)]) for d in (90, 180, 300)}, 'sources': sources('hybrid'),
         'when': 'Cat damage with the talents and gear to switch to Bear Form and tank when the raid needs it. Claw instead of Shred (no Shredding Attacks), so you can hit from any side.',
         'notes': [f"Costs {round(b1['cat']['dps']['180'] - b1['hybrid']['dps']['180'])} DPS against Cat on a 3 minute boss: the price of Stamina, Armor and the bear talents."],
         'talentValues': tv('hybrid')},
    ],
    'talentNotes': {
        'Shifting Power': f"The biggest talent you have: {r1(b1['cat']['talents']['Shifting Power']['all'])} DPS on Cat, {r1(b1['hybrid']['talents']['Shifting Power']['all'])} on Hybrid. It turns mana into 40 Energy, so it is your Energy cooldown: the sim presses it when you are at 53 Energy or less.",
        'Naturalist': f"+10% to all damage, so it counts on every hit: {r1(b1['cat']['talents']['Naturalist']['all'])} DPS on Cat. The reason both builds start in Restoration.",
        'Rend and Tear': f"+15% to your melee damage on a bleeding target: {r1(b1['cat']['talents']['Rend and Tear']['all'])} DPS on Cat. The sim counts the boss as always bleeding (another raid member's bleed keeps it up). Your own Rake and Rip are bleeds too, so keep them up.",
        'Shredding Attacks': f"All or nothing. At 3/3 Shred costs 18 less and becomes your builder. Dropping only the last point costs more ({r1(b1['cat']['talents']['Shredding Attacks']['last'])}) than dropping all three ({r1(b1['cat']['talents']['Shredding Attacks']['all'])}): without the talent the rotation switches to Claw, which beats an expensive Shred.",
        'Sharpened Claws': f"+6% crit in Cat Form: {r1(b1['cat']['talents']['Sharpened Claws']['all'])} DPS on Cat.",
        'Natural Instinct': f"+20% crit damage on your abilities: {r1(b1['cat']['talents']['Natural Instinct']['all'])} DPS on Cat.",
        'Blood Frenzy': f"Crits from Shred, Claw and Rake give an extra combo point: {r1(b1['cat']['talents']['Blood Frenzy']['all'])} DPS on Cat. Hybrid skips it.",
        "Nature's Reach": "On Forever this Balance talent also gives hit: +2% a point. Both builds are under the 8% hit cap, so the hit counts in full.",
        'Leader of the Pack': f"Worth {r1(b1['cat']['talents']['Leader of the Pack']['all'])} DPS to you alone, and +3% crit to everyone in your party. Always take it.",
        'Furor': 'Does no damage here: the sim never leaves Cat Form. The points are a path to the next row.',
        'Feral Swiftness': 'Run speed and dodge: no damage, but the run speed helps on the way in and on movement fights.',
        'Feral Charge': 'No damage. Take it as the path point, and use the Cat version to leap behind a boss.',
        'Predatory Discipline': 'Ferocious Bite no longer spends extra Energy and still hits as if it did. The sim Bites while Rip has time left.',
        'Thick Hide': 'Armor for tanking: the reason Hybrid can switch to Bear Form. No damage.',
        'Feral Instinct': 'Swipe damage and Prowl: for Bear Form. No damage on one boss.',
        'Lacerate': 'A bear ability for tanking. No damage in Cat Form.',
        'Primal Bite': 'A bear ability for tanking. No damage in Cat Form.',
    },
    'abilities': {
        'Rake': ['ability_druid_disembowel', 9904], 'Shred': ['spell_shadow_vampiricaura', 9830], 'Claw': ['ability_druid_rake', 9850],
        'Rip': ['ability_ghoulfrenzy', 9896], 'Ferocious Bite': ['ability_druid_ferociousbite', 22829],
        'Faerie Fire': ['spell_nature_faeriefire', 9907], 'Shifting Power': ['spell_druid_displacement', 1322605],
        'Prowl': ['ability_ambush', 9913], 'Dash': ['ability_druid_dash', 9821], 'Cat Form': ['ability_druid_catform', 768],
        'Ravage': ['ability_druid_ravage', 9867], 'Innervate': ['spell_nature_lightning', 29166],
        "Elune's Light": ['spell_nature_moonglow', 1259799],
        'Manual Crowd Pummeler': ['inv_mace_14', None, 9449], 'The Unstoppable Force': ['inv_hammer_13', None, 19323],
        'Mighty Rage Potion': ['inv_potion_41', None, 13442], 'Goblin Sapper Charge': ['spell_fire_selfdestruct', None, 10646],
        'Major Mana Potion': ['inv_potion_76', None, 13444], 'Demonic Rune': ['inv_misc_rune_04', None, 12662],
        'Thistle Tea': ['inv_drink_milk_05', None, 7676], 'Run in': ['ability_druid_dash', None],
    },
    'rotations': {
        'cat': {
            'opener': [
                {'cast': ['Manual Crowd Pummeler'], 'note': 'equip it 30+ s before the pull'},
                {'cast': ['Prowl', 'Dash'], 'note': 'just before the pull'},
                {'cast': ['Faerie Fire'], 'note': 'at the pull, from range'},
                {'cast': ['Run in']},
                {'cast': ['Manual Crowd Pummeler', 'Mighty Rage Potion', 'Goblin Sapper Charge'], 'note': 'in melee'},
                {'cast': ['Rake']},
                {'cast': ['Shred']},
                {'cast': ['Shifting Power'], 'note': 'at 53 Energy or less'},
                {'cast': ['Shred']},
                {'cast': ['Rip'], 'note': 'at 4-5 combo points'},
                {'cast': ['The Unstoppable Force'], 'note': 'after the 30 s haste'},
            ],
            'priority': [
                {'cast': 'Faerie Fire', 'text': "Whenever it isn't on the boss. You keep it up for the raid."},
                {'cast': 'Ferocious Bite', 'text': 'With 4+ combo points (Blood Frenzy), 4+ s left on [[Rip]] and 65 Energy (60 at 5 points, 45 with Clearcasting).'},
                {'cast': 'Shifting Power', 'text': 'At 53 Energy or less.'},
                {'cast': 'Shred', 'text': 'Spend Clearcasting on it.'},
                {'cast': 'Rip', 'text': "At 4-5 combo points, once it has fallen off. Not in the last 8 s of the fight."},
                {'cast': 'Rake', 'text': "Once it has fallen off. Not in the last 3 s."},
                {'cast': 'Shred', 'text': 'Your builder. Hold Energy back when a Bite is coming.'},
            ],
            'after': 'Then back to step 1. In the last seconds, Bite away your combo points.',
            'tips': [
                {'text': 'Open with [[Manual Crowd Pummeler]]: equip it more than 30 s before the pull, use it in melee for 30 s of haste, then swap back to [[The Unstoppable Force]]. Both carry Superior Impact and a Dense Weightstone.'},
                {'text': '[[Ravage]] only opens when someone else has [[Faerie Fire]] on the boss as you arrive. Otherwise drop Prowl and open with [[Rake]].'},
                {'text': '[[Shred]] needs you behind the boss. Can\'t get behind? Play the Hybrid build, which builds with [[Claw]].'},
                {'text': f"[[Thistle Tea]] beats [[Demonic Rune]] for Cat: {r1(b2['cat']['alts']['conjured->thistle_tea'])} DPS more on a 3 minute boss. The sim uses it at 15 Energy or less."},
                {'text': '[[Innervate]] yourself when mana runs low, at 30 Energy or less. Shifting Power runs on mana.'},
            ],
        },
        'hybrid': {
            'opener': [
                {'cast': ['Manual Crowd Pummeler'], 'note': 'equip it 30+ s before the pull'},
                {'cast': ['Prowl', 'Dash'], 'note': 'just before the pull'},
                {'cast': ['Faerie Fire'], 'note': 'at the pull, from range'},
                {'cast': ['Run in']},
                {'cast': ['Manual Crowd Pummeler', 'Mighty Rage Potion', 'Goblin Sapper Charge'], 'note': 'in melee'},
                {'cast': ['Rake']},
                {'cast': ['Claw']},
                {'cast': ['Shifting Power'], 'note': 'at 53 Energy or less'},
                {'cast': ['Claw']},
                {'cast': ['Rip'], 'note': 'at 4-5 combo points'},
                {'cast': ['The Unstoppable Force'], 'note': 'after the 30 s haste'},
            ],
            'priority': [
                {'cast': 'Faerie Fire', 'text': "Whenever it isn't on the boss."},
                {'cast': 'Ferocious Bite', 'text': 'With 5 combo points, 4+ s left on [[Rip]] and 60 Energy (45 with Clearcasting).'},
                {'cast': 'Shifting Power', 'text': 'At 53 Energy or less (48 in some longer fights).'},
                {'cast': 'Shred', 'text': 'Only with Clearcasting: it is free.'},
                {'cast': 'Rip', 'text': 'At 4-5 combo points, once it has fallen off. Not in the last 8 s of the fight.'},
                {'cast': 'Rake', 'text': 'Once it has fallen off. Not in the last 3 s.'},
                {'cast': 'Claw', 'text': 'Your builder, from any side. At 4+ combo points, only with 60+ Energy, so a Bite stays funded.'},
            ],
            'after': 'Then back to step 1.',
            'tips': [
                {'text': 'Same opener as Cat: [[Manual Crowd Pummeler]] in melee for 30 s, then back to [[The Unstoppable Force]].'},
                {'text': '[[Claw]] works from the front: no need to get behind the boss.'},
                {'text': 'Need to tank? The Hybrid talents and gear are built for Bear Form: Thick Hide, Feral Instinct, Lacerate and Primal Bite do nothing in Cat Form.'},
                {'text': f"[[Thistle Tea]] over [[Demonic Rune]] gains {r1(b2['hybrid']['alts']['conjured->thistle_tea'])} DPS here."},
            ],
        },
    },
    'prep': {
        'intro': 'Each value is what you lose without that one thing, with everything else on. "Instead" rows are the change from swapping in that item (Hybrid in brackets).',
        'key': f"Agility and Strength first: [[Elixir of the Mongoose]] ({r1(b2['cat']['cons']['elixir:elixir_of_the_mongoose'])}), [[Juju Power]] ({r1(b2['cat']['cons']['extra:juju_power'])}), [[Ground Scorpok Assay]] ({r1(b2['cat']['cons']['extra:ground_scorpok_assay'])}), [[Flask of Natural Aggression]] ({r1(b2['cat']['cons']['flask:flask_of_natural_aggression'])}), [[Swiftstrike Steak]] ({r1(b2['cat']['cons']['food:swiftstrike_steak'])}) and [[Dense Weightstone]] on your weapon ({r1(b2['cat']['cons']['mh_imbue:dense_weightstone'])}). Bring [[Thistle Tea]]: it beats Demonic Rune.",
        'totals': {b: {'base': r1(b2[b]['base']), 'consumables': r1(b2[b]['noCons']), 'buffs': r1(b2[b]['noBuffs'])} for b in B},
        'races': {
            'note': '**Race barely matters: play the one you like.** All four races finish within about 1% of each other. Night Elf leads by a hair through Elune\'s Light; Tauren is last.',
            'foot': 'One sim per race, same gear and buffs. A gap under about 1 DPS is a tie.',
            'list': [
                {'name': 'Night Elf', 'faction': 'Alliance', 'icon': 'achievement_character_nightelf_male',
                 'racials': [{'name': "Elune's Light", 'spell': 1259799, 'icon': 'spell_nature_moonglow', 'what': '+10% crit for 15 s, every 3 min'}],
                 'dps': {b: r1(b1[b]['races']['night_elf']) for b in B}},
                {'name': 'High Order Skyborne', 'faction': 'Alliance', 'icon': 'inv_misc_volatileair',
                 'racials': [{'name': 'Wind Blessed', 'spell': 1259710, 'icon': 'inv_misc_volatileair', 'what': '+2% haste'}],
                 'dps': {b: r1(b1[b]['races']['high_order_skyborne']) for b in B}},
                {'name': 'Windshaper Skyborne', 'faction': 'Horde', 'icon': 'inv_elemental_primal_air',
                 'racials': [{'name': 'Wind Blessed', 'spell': 1259710, 'icon': 'inv_misc_volatileair', 'what': '+2% haste'}],
                 'dps': {b: r1(b1[b]['races']['windshaper_skyborne']) for b in B}},
                {'name': 'Tauren', 'faction': 'Horde', 'icon': 'achievement_character_tauren_male',
                 'racials': [{'name': 'Endurance', 'spell': 20550, 'icon': 'spell_nature_unyeildingstamina', 'what': '+5% health'}],
                 'dps': {b: r1(b1[b]['races']['tauren']) for b in B}},
            ],
        },
    },
}


def cv(key):
    return {b: b2[b]['cons'][key] for b in B}


def av(key):
    return {b: b2[b]['alts'][key] for b in B}


def item(name, iid, what, key, note=None, alts=()):
    return {'name': name, 'item': iid, 'icon': ICON.get(iid), 'what': what, 'v': cv(key), 'note': note,
            'alts': [{'name': n, 'item': i, 'icon': ICON.get(i), 'v': av(k)} for n, i, k in alts]}


G['prep']['consumables'] = [
    item('Elixir of the Mongoose', 13452, '+25 Agility, +2% crit', 'elixir:elixir_of_the_mongoose', 'The best single consumable.',
         [('Elixir of Cunning', 250328, 'elixir:elixir_of_the_mongoose->elixir_of_cunning'),
          ('Elixir of Greater Agility', 9187, 'elixir:elixir_of_the_mongoose->elixir_of_greater_agility')]),
    item('Juju Power', 12451, '+30 Strength', 'extra:juju_power', 'Scroll of Strength IV takes the same slot and does less.',
         [('Scroll of Strength IV', 10310, 'extra:juju_power->scroll_of_strength_iv')]),
    item('Ground Scorpok Assay', 8412, '+25 Agility', 'extra:ground_scorpok_assay', 'Stacks with your elixir.'),
    item('Flask of Natural Aggression', 274274, '+30 Stamina, +2% crit in Hyjal and the Barrow Deeps', 'flask:flask_of_natural_aggression',
         "The crit only counts in Hyjal and the Barrow Deeps; the sim counts it. Anywhere else it's Stamina.",
         [('Flask of Natural Precision', 274275, 'flask->flask_of_natural_precision'),
          ('Flask of Natural Swiftness', 274276, 'flask->flask_of_natural_swiftness')]),
    item('Swiftstrike Steak', 250072, '+20 Agility', 'food:swiftstrike_steak', None,
         [('Mightfish Steak', 13934, 'food->mightfish_steak'), ('Grilled Squid', 13928, 'food->grilled_squid')]),
    item('Dense Weightstone', 12643, '+8 weapon damage', 'mh_imbue:dense_weightstone', 'On The Unstoppable Force. Put one on Manual Crowd Pummeler too.',
         [('Elemental Sharpening Stone', 18262, 'mh_imbue->elemental_sharpening_stone')]),
    item('Juju Might', 12460, '+40 attack power', 'extra:juju_might', 'Same slot as Winterfall Firewater.'),
    item('Mighty Rage Potion', 13442, '+60 Strength for 20 s, 2 min potion cooldown', 'offensive_pot:mighty_rage_potion', 'Drink it with Manual Crowd Pummeler.',
         [('Major Frenzy Potion', 250943, 'offensive_pot->major_frenzy_potion')]),
    item('Dragonbreath Chili', 12217, 'Your melee hits can breathe fire', 'extra:dragonbreath_chili', 'The sim stacks it with your food.'),
    item('Goblin Sapper Charge', 10646, 'Fire damage around you, own cooldown', 'extra:goblin_sapper_charge', 'Usable in Cat Form.'),
    item('Demonic Rune', 12662, 'Mana for health, own cooldown', 'conjured:demonic_rune', 'Thistle Tea takes the same slot and does more.',
         [('Thistle Tea', 7676, 'conjured->thistle_tea')]),
]
G['prep']['consumablesSmall'] = 'Worth under 2.5 DPS each in the sim: Elixir of Minor Force ({}), Greater Arcane Elixir ({}), Greater Mageblood Elixir ({}), Elixir of Fire Power ({}). Nothing at all: Elixir of the Phalanx, Rumsey Rum Black Label, Major Mana Potion, and EZ-Thro Dark Bomb, where EZ-Thro Dynamite II adds {}.'.format(
    *[f"{b2['cat']['cons'][k]} ({b2['hybrid']['cons'][k]})" for k in ('elixir:elixir_of_minor_force', 'elixir:greater_arcane_elixir', 'elixir:greater_mageblood_elixir', 'elixir:elixir_of_fire_power')],
    b2['cat']['alts']['explosive->ez_thro_dynamite_ii'])


def bv(key):
    return {b: b2[b]['buffs'][key] for b in B}


def buff(name, spell, icon, frm, what, key, note=None, item=None):
    return {'name': name, 'spell': spell, 'item': item, 'icon': icon, 'from': frm, 'what': what, 'v': bv(key), 'note': note}


G['prep']['buffs'] = [
    buff('Sunder Armor', 11597, 'ability_warrior_sunder', 'Warrior', '5 stacks: less armor on the boss', 'debuffs:sunder_armor', 'By far the biggest: physical damage is all you do.'),
    buff('Windfury Totem', 10614, 'spell_nature_windfury', 'Shaman', 'Melee swings can strike again', 'raid:windfury_totem', "A party totem: get into the shaman's group."),
    buff('Grace of Air Totem', 25359, 'spell_nature_invisibilitytotem', 'Shaman', '+Agility', 'raid:grace_of_air_totem 1', "A party totem: get into the shaman's group."),
    buff('Greater Blessing of Kings', 25898, 'spell_magic_greaterblessingofkings', 'Paladin', '+10% to all stats', 'buffs:greater_blessing_of_kings'),
    buff('Battle Shout', 25289, 'ability_warrior_battleshout', 'Warrior', '+melee attack power', 'raid:battle_shout 1', 'A party buff.'),
    buff('Greater Blessing of Might', 25916, 'spell_holy_greaterblessingofkings', 'Paladin', '+attack power', 'buffs:greater_blessing_of_might 1',
         f"Blessing of Wisdom in its place costs {abs(b2['cat']['balts']['might->greater_blessing_of_wisdom 1'])}."),
    buff('Strength of Earth Totem', 25361, 'spell_nature_earthbindtotem', 'Shaman', '+Strength', 'raid:strength_of_earth_totem 1'),
    buff('Mark of the Wild', 21850, 'spell_nature_regeneration', 'Druid', '+all stats', 'raid:mark_of_the_wild'),
    buff('Judgement of Wisdom', 20355, 'spell_holy_righteousnessaura', 'Paladin', 'Your hits can return mana', 'debuffs:judgement_of_wisdom', 'Mana for Shifting Power.'),
    buff('Gift of Arthas', None, 'inv_potion_28', 'Tank', 'The tank drinks it: each physical hit on the boss does a little more', 'debuffs:gift_of_arthas', item=9088),
    buff('Mana Spring Totem', 10497, 'spell_nature_manaregentotem', 'Shaman', 'Mana every 2 s', 'party:mana_spring_totem'),
    buff('Arcane Intellect', 23028, 'spell_holy_arcaneintellect', 'Mage', '+Intellect', 'raid:arcane_intellect'),
]
G['prep']['buffAdds'] = 'Not in the sim\'s default raid, and worth little on top: Faerie Fire from another druid or Curse of Recklessness +{}, Expose Armor +{}, Curse of the Elements +{}. You bring Leader of the Pack and Faerie Fire yourself. Power Word: Fortitude, Prayer of Spirit and Vindication add nothing to your damage.'.format(
    b2['cat']['adds']['debuffs:curse_of_recklessness'], b2['cat']['adds']['debuffs:expose_armor'], b2['cat']['adds']['debuffs:curse_of_elements'])

ROWS = [('Agility', 'agility'), ('Strength', 'strength'), ('Attack Power', 'attack_power'), ('Crit rating', 'crit_rating'),
        ('Hit rating (under the cap)', 'hit_rating'), ('Expertise rating (under the cap)', 'expertise_rating'), ('Haste rating', 'haste_rating'),
        ('Armor penetration', 'armor_penetration'), ('Intellect', 'intellect')]
G['stats'] = {'rows': [r[0] for r in ROWS], 'weights': {b: [b3[b]['norm'][k] for _, k in ROWS] for b in B},
              'pct': {b: {'crit': round(b3[b]['norm']['crit_rating'] * 14, 1), 'hit': round(b3[b]['norm']['hit_rating'] * 10, 1),
                          'exp': round(b3[b]['norm']['expertise_rating'] * 10, 1)} for b in B}}

with open(OUT, 'w') as f:
    f.write('// Generated by tools/build_guide.py from WoWSims Forever runs. Do not edit by hand.\n')
    f.write('// Each build: Tauren, its preset gear, full raid buffs and the sim\'s feral consumables, one level 63 boss with no creature type,\n')
    f.write('// 180 s unless noted, 250 ms reaction, 3000 iterations on seed 1 (consumables and buffs 6000, stat weights 20000).\n')
    f.write('window.GUIDE = ' + json.dumps(G, indent=1, ensure_ascii=False) + ';\n')
print('wrote', OUT)
