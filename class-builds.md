# Warlords IV: what to pick, class by class

Every Warlord level gives one pick: +1 to a class skill, or one capital building. This file ranks those picks,
gives a build for each of the 36 classes, and looks at what custom classes would be strong.

**How to read it.** The effects are read from the game's code (version 1.06, `skills_verified.md`). The values
(0 to 100) are a judgement laid over those effects: how much one pick helps a normal game. They are set in
`builds.py`; change a value there and run it to get new builds. The builds take the best value per pick, counting
any prerequisite picks. Spells are not scored, so the class ranking compares picks only.

## Skill levels that are not worth a pick

| Skill | Levels to skip or delay | Why |
|---|---|---|
| Chaos | every even level | Enemy Morale drops only at odd levels. An even level only lowers the floor, so each -1 costs two picks, where Morale gives +1 per pick. |
| Archmage | 2-4, 6-8, 10 | Mana each turn rises only at 5 and 9. The other levels add 1 starting and 1 maximum mana. A mana building gives the same +1 a turn for one pick, so build those first. |
| Magic skill, same major and minor | 13 and 14 | Arcane research is 5 turns at +12, then 6 turns at +13 and +14, and 5 again at +15. Stop at +12. |
| Magic skill, major sphere | none dead, but common spells never get faster | Common research is already at its 2-turn floor. Odd points do nothing for rare spells. |
| Magic skill, minor sphere | 5 and 7 | No research gain. Points 2-4 remove the +4 summon surcharge near your capital; after that a point only helps beyond 20 tiles. |
| Gate | 7, 8, 9 | +1 Life each. Gate 5 (a summon level) and 6 (+1 Combat) are the strong ones. Gate 10 gives an Elemental Life and Warding, which only pays against towers. |
| Crusader | 2, 3, 5, 8 | Only the siege roll improves, and that needs a Siege unit in the attacking stack. Movement comes at 6 and 10, attack Life at 4, 7 and 9. |
| Weaponmaster | 1 | New units get no starting XP until level 2. Every class starts with it at 1. |
| Morale | any point past a total of 15 | Total Morale is capped at 15. Skill 10, capital 1 and two buildings already make 13. |
| Engineer | most levels | Only 4, 7 and 10 unlock a site upgrade. Levels 6 and 10 make upgrades cheaper; they do not raise the city. |

## Buildings: where each effect applies

- **Everywhere you are:** Mana Regeneration, Maximum Mana, Morale, Enemy Morale, Unit Movement, Hero Cost.
- **Only units produced in your capital:** Unit Combat +2, Unit Life, Production Time. Your summons, heroes and
  units from other cities get nothing.
- **Only the capital city:** Tower Damage (walls) and Tower Life (halls). These are the weakest picks, and are
  worth buying only where a hall unlocks something (Overseer and Rangers' Hall need the City Hall).
- **Income** is flat gold and is not multiplied by Merchant.

## Rules of thumb

1. Casters build every Mana Regeneration building first. Base mana is 1 a turn, so the first Spire doubles it.
2. Then the buildings that work everywhere: Morale, Enemy Morale, Unit Movement.
3. Morale is the best skill per pick: every point is worth the same, for every stack. Chaos costs twice as much for
   the same swing.
4. Raise a major magic skill to +4 early if you summon away from your capital, then leave it until the good
   buildings are done.
5. Fame, Glory, Engineer, Anti-Magic and Defender are fillers. Take them when nothing better is left.

## Not proven

- That the Weaponmaster bonus for new units is XP.
- What "Gold per defending unit" pays when the defender loses.
- Which spell tiers a minor sphere can research (the manual says common and rare).
- Whether a pick can be saved for a later level.

## Pick values used

| Skill | Level reached | Value | What it gives |
|---|---|---|---|
| Morale | any other | 72 | +1 Morale for every stack: 3% chance of an extra strike per point you lead by. Total Morale stops at 15. |
| Chaos | odd levels | 72 | -1 enemy Morale |
| Chaos | any other | 8 | No Morale change. It only lowers how far Chaos can push. |
| Weaponmaster | any other | 35 | +10% battle XP, and new units start with 1 more XP |
| Fame | any other | 25 | +4% ally offer chance and 5% off their cost |
| Glory | any other | 25 | +4% hero offer chance and 5% off their cost |
| Merchant | any other | 45 | +10% income (building gold is not multiplied), more and cheaper item offers |
| Anti-Magic | any other | 22 | +5% chance an enemy spell fails on your stacks |
| Engineer | any other | 15 | Cheaper city upgrades and +1 Tower Life |
| Engineer | +4 | 30 | Also lets you upgrade a Forge to a Foundry |
| Engineer | +6 | 20 | City upgrades are priced one city level lower |
| Engineer | +7 | 30 | Also lets you upgrade a Farm to an Inn |
| Engineer | +10 | 30 | Also lets you upgrade a Timbermill to a Windmill |
| Defender | odd levels | 32 | +1 unit Life when defending any city |
| Defender | any other | 26 | +1 Tower Damage in every city |
| Defender | +10 | 36 | +1 unit Life and +1 Tower Damage in every city |
| Crusader | any other | 10 | Only a better siege roll, which needs a Siege unit in the stack |
| Crusader | +4 | 40 | +1 unit Life when attacking |
| Crusader | +7 | 35 | +1 unit Life when attacking |
| Crusader | +9 | 35 | +1 unit Life when attacking |
| Crusader | +6 | 75 | +1 Movement |
| Crusader | +10 | 75 | +1 Movement |
| Archmage | any other | 12 | Only +1 starting and maximum mana |
| Archmage | +5 | 85 | +1 mana each turn |
| Archmage | +9 | 85 | +1 mana each turn |
| Gate | any other | 30 | +1 Life for summoned units |
| Gate | +5 | 65 | Summoned units arrive one level higher |
| Gate | +6 | 70 | +1 Combat for summoned units |
| Gate | +7 | 22 | +1 Life for summoned units |
| Gate | +8 | 22 | +1 Life for summoned units |
| Gate | +9 | 22 | +1 Life for summoned units |
| Gate | +10 | 40 | One more summon level. For an Elemental it goes to Life and Warding, good only against towers. |
| Magic skill, your major sphere | any other | 38 | Arcane spells research 1 turn faster |
| Magic skill, your major sphere | +2 | 50 | Faster arcane research, and summons away from the capital cost 1 less mana |
| Magic skill, your major sphere | +3 | 50 | Faster arcane research, and summons away from the capital cost 1 less mana |
| Magic skill, your major sphere | +4 | 50 | Faster arcane research, and summons away from the capital cost 1 less mana |
| Magic skill, major and minor the same | any other | 38 | Arcane spells research 1 turn faster |
| Magic skill, major and minor the same | +13 | 3 | Arcane research gets slower: 6 turns, from 5 at +12 |
| Magic skill, major and minor the same | +14 | 3 | Arcane research stays at 6 turns, slower than at +12 |
| Magic skill, major and minor the same | +15 | 10 | Arcane research returns to 5 turns, the same as +12 |
| Magic skill, your minor sphere | any other | 20 | Rare or common spells research 1 turn faster |
| Magic skill, your minor sphere | +2 | 35 | Rare spells 1 turn faster, summons away from the capital 1 mana cheaper |
| Magic skill, your minor sphere | +3 | 35 | Common spells 1 turn faster, summons away from the capital 1 mana cheaper |
| Magic skill, your minor sphere | +4 | 35 | Rare spells 1 turn faster, and the near-capital summon surcharge is gone |
| Magic skill, your minor sphere | +5 | 5 | No research gain. Only helps summons cast more than 20 tiles from the capital. |
| Magic skill, your minor sphere | +6 | 30 | Common and rare spells both 1 turn faster |
| Magic skill, your minor sphere | +7 | 5 | No research gain. Only helps summons cast more than 20 tiles from the capital. |

| Building effect | Value | Value with no magic | Where it applies |
|---|---|---|---|
| Mana Regeneration +1 | 90 | 25 | +1 mana every turn, wherever you are |
| Morale +1 | 72 | 72 | +1 Morale for every stack: 3% chance of an extra strike per point you lead by |
| Enemy Morale -1 | 70 | 70 | -1 Morale for every enemy |
| Unit Movement +1 | 70 | 70 | +1 Movement for every stack you own |
| Unit Combat +2 | 62 | 62 | +2 Combat, but only for units produced in your capital |
| Production Time -1 | 50 | 50 | Units in your capital are built 1 turn faster |
| Income +50 | 50 | 50 | +50 gold a turn |
| Income +40 | 44 | 44 | +40 gold a turn |
| Income +30 | 38 | 38 | +30 gold a turn |
| Unit Life +3 | 45 | 45 | +3 Life, but only for units produced in your capital |
| Unit Life +2 | 38 | 38 | +2 Life, but only for units produced in your capital |
| Quests | 40 | 40 | Lets you take quests |
| Maximum Mana | 28 | 5 | A bigger mana store, which rarely limits you |
| Hero Cost -20% | 28 | 28 | Heroes cost 20% less |
| Hero Cost -15% | 25 | 25 | Heroes cost 15% less |
| Gold per defending unit +20 | 14 | 14 | 20 gold per defending unit after a battle at one of your cities |
| Tower Damage +1 | 10 | 10 | +1 Tower Damage in your capital only |
| Tower Life | 10 | 10 | More Tower Life in your capital only |

## A build for each class

The build runs to level 20 (19 picks). "Hold at" is where each skill should rest until every pick worth 30 or more is bought. The score adds up the pick values; spells are scored in the ranking after these tables.

### Combat major

| Class | Minor | Picks to level 20, in order | Hold at | Score at 20 | at 40 |
|---|---|---|---|---|---|
| Warrior | Combat | Hovel, Morale to +10, Gateway of Thorns, Sty, Pit, Sink Hole, Vat, Grinder, Temple of War, Chaos to +3 | Morale +10, Weaponmaster +10, Chaos +9, Fame +1 | 1186 | 1909 |
| Templar | Divine Magic | Shaman Spire, Hovel, Morale to +10, Gateway of Thorns, Sty, Pit, Sink Hole, Vat, Grinder, Temple of War, Rock Quarry | Morale +10, Weaponmaster +10, Glory +1, Divine Magic +4 | 1234 | 1890 |
| Barbarian | Rune Magic | Shaman Spire, Hovel, Morale to +10, Gateway of Thorns, Sty, Pit, Sink Hole, Vat, Grinder, Temple of War, Rock Quarry | Morale +10, Weaponmaster +10, Engineer +1, Rune Magic +4 | 1234 | 1870 |
| Ranger | Nature Magic | Shaman Spire, Hovel, Morale to +10, Gateway of Thorns, Sty, Pit, Sink Hole, Vat, Grinder, Temple of War, Rock Quarry | Morale +10, Weaponmaster +10, Archmage +9, Nature Magic +4 | 1234 | 1905 |
| Flameknight | Summoning | Shaman Spire, Hovel, Morale to +10, Gateway of Thorns, Sty, Pit, Sink Hole, Vat, Grinder, Temple of War, Rock Quarry | Morale +10, Weaponmaster +10, Archmage +9, Summoning +4 | 1234 | 1905 |
| Blackguard | Necromancy | Shaman Spire, Hovel, Morale to +10, Gateway of Thorns, Sty, Pit, Sink Hole, Vat, Grinder, Temple of War, Rock Quarry | Morale +10, Weaponmaster +10, Archmage +9, Necromancy +4 | 1234 | 1905 |

### Divine Magic major

| Class | Minor | Picks to level 20, in order | Hold at | Score at 20 | at 40 |
|---|---|---|---|---|---|
| Paladin | Combat | Mage Spire, Mage Turret, Mage Tower, Stables, Bureau, Archery Range, Barracks, Divine Magic to +4, Armory, Temple, Chaos to +8 | Divine Magic +10, Crusader +10, Chaos +9, Fame +1 | 1005 | 1747 |
| Priest | Divine Magic | Mage Spire, Mage Turret, Mage Tower, Stables, Bureau, Archery Range, Barracks, Armory, Temple, Marketplace, Banking Center, Mint, Divine Magic to +12 | Divine Magic +12, Crusader +10, Glory +1 | 987 | 1568 |
| Cleric | Rune Magic | Mage Spire, Mage Turret, Mage Tower, Stables, Bureau, Archery Range, Barracks, Divine Magic to +4, Armory, Temple, Marketplace, Banking Center, Mint, Divine Magic to +8 | Divine Magic +10, Crusader +10, Engineer +1, Rune Magic +4 | 1023 | 1635 |
| Monk | Nature Magic | Mage Spire, Mage Turret, Mage Tower, Stables, Bureau, Archery Range, Barracks, Divine Magic to +4, Armory, Temple, Marketplace, Banking Center, Mint, Divine Magic to +8 | Divine Magic +10, Crusader +10, Archmage +9, Nature Magic +4 | 1023 | 1649 |
| Heretic | Summoning | Mage Spire, Mage Turret, Mage Tower, Stables, Bureau, Archery Range, Barracks, Divine Magic to +4, Armory, Temple, Marketplace, Banking Center, Mint, Divine Magic to +8 | Divine Magic +10, Crusader +10, Archmage +9, Summoning +4 | 1023 | 1649 |
| Deathpriest | Necromancy | Mage Spire, Mage Turret, Mage Tower, Stables, Bureau, Archery Range, Barracks, Divine Magic to +4, Armory, Temple, Marketplace, Banking Center, Mint, Divine Magic to +8 | Divine Magic +10, Crusader +10, Archmage +9, Necromancy +4 | 1023 | 1649 |

### Rune Magic major

| Class | Minor | Picks to level 20, in order | Hold at | Score at 20 | at 40 |
|---|---|---|---|---|---|
| Runelord | Combat | Rune Spire, Rune Turret, Rune Tower, Obelisk, Eyrie, Iron Works, Blast Furnace, Foundry, Quarry, Rune Magic to +4, Armory, Merchant to +7 | Rune Magic +10, Merchant +10, Chaos +9, Fame +1 | 1101 | 1900 |
| Runepriest | Divine Magic | Rune Spire, Rune Turret, Rune Tower, Obelisk, Eyrie, Iron Works, Blast Furnace, Foundry, Quarry, Rune Magic to +4, Armory, Merchant to +7 | Rune Magic +10, Merchant +10, Glory +1, Divine Magic +4 | 1101 | 1810 |
| Runemaster | Rune Magic | Rune Spire, Rune Turret, Rune Tower, Obelisk, Eyrie, Iron Works, Blast Furnace, Foundry, Quarry, Armory, Merchant to +10 | Rune Magic +12, Merchant +10, Engineer +1 | 1086 | 1678 |
| Runesmith | Nature Magic | Rune Spire, Rune Turret, Rune Tower, Obelisk, Eyrie, Iron Works, Blast Furnace, Foundry, Quarry, Rune Magic to +4, Armory, Merchant to +7 | Rune Magic +10, Merchant +10, Archmage +9, Nature Magic +4 | 1101 | 1802 |
| Seer | Summoning | Rune Spire, Rune Turret, Rune Tower, Obelisk, Eyrie, Iron Works, Blast Furnace, Foundry, Quarry, Rune Magic to +4, Armory, Merchant to +7 | Rune Magic +10, Merchant +10, Archmage +9, Summoning +4 | 1101 | 1802 |
| Gorgon | Necromancy | Rune Spire, Rune Turret, Rune Tower, Obelisk, Eyrie, Iron Works, Blast Furnace, Foundry, Quarry, Rune Magic to +4, Armory, Merchant to +7 | Rune Magic +10, Merchant +10, Archmage +9, Necromancy +4 | 1101 | 1802 |

### Nature Magic major

| Class | Minor | Picks to level 20, in order | Hold at | Score at 20 | at 40 |
|---|---|---|---|---|---|
| Beastmaster | Combat | Circle of Power, Adept Spire, Magic Pool, Workshop, Sylvan Fletcher, Forest Forge, Nature Magic to +4, Tree of Life, Sweetwater Well, Evergreen Shrine, Chaos to +8 | Nature Magic +10, Defender +1, Chaos +9, Fame +1 | 952 | 1648 |
| Heirophant | Divine Magic | Circle of Power, Adept Spire, Magic Pool, Workshop, Sylvan Fletcher, Forest Forge, Nature Magic to +4, Tree of Life, Sweetwater Well, Evergreen Shrine, Trade Center, Nature Magic to +10 | Nature Magic +10, Defender +1, Glory +1, Divine Magic +4 | 970 | 1567 |
| Alchemist | Rune Magic | Circle of Power, Adept Spire, Magic Pool, Workshop, Sylvan Fletcher, Forest Forge, Nature Magic to +4, Tree of Life, Sweetwater Well, Evergreen Shrine, Trade Center, Nature Magic to +10 | Nature Magic +10, Defender +1, Engineer +1, Rune Magic +4 | 970 | 1547 |
| Druid | Nature Magic | Circle of Power, Adept Spire, Magic Pool, Workshop, Sylvan Fletcher, Forest Forge, Tree of Life, Sweetwater Well, Evergreen Shrine, Trade Center, Nature Magic to +12, Archmage to +3 | Nature Magic +12, Defender +1, Archmage +9 | 882 | 1514 |
| Shaman | Summoning | Circle of Power, Adept Spire, Magic Pool, Workshop, Sylvan Fletcher, Forest Forge, Nature Magic to +4, Tree of Life, Sweetwater Well, Evergreen Shrine, Trade Center, Nature Magic to +10 | Nature Magic +10, Defender +1, Archmage +9, Summoning +4 | 970 | 1581 |
| Black Druid | Necromancy | Circle of Power, Adept Spire, Magic Pool, Workshop, Sylvan Fletcher, Forest Forge, Nature Magic to +4, Tree of Life, Sweetwater Well, Evergreen Shrine, Trade Center, Nature Magic to +10 | Nature Magic +10, Defender +1, Archmage +9, Necromancy +4 | 970 | 1581 |

### Summoning major

| Class | Minor | Picks to level 20, in order | Hold at | Score at 20 | at 40 |
|---|---|---|---|---|---|
| Battlemage | Combat | Occult Spire, Occult Turret, Stygian Shrine, Fumerole, Blood Altar, Cadaver Hall, Infernal Cloister, Portal of Hades, Gate of Ctharos, Summoning to +4, Gate to +6, Sacrificial Shrine, Chaos to +2 | Summoning +10, Gate +6, Chaos +9, Fame +1 | 1059 | 1807 |
| Mystic | Divine Magic | Occult Spire, Occult Turret, Stygian Shrine, Fumerole, Blood Altar, Cadaver Hall, Infernal Cloister, Portal of Hades, Gate of Ctharos, Summoning to +4, Gate to +6, Sacrificial Shrine, Vulcanic Mills | Summoning +10, Gate +6, Glory +1, Divine Magic +4 | 1089 | 1732 |
| Conjuror | Rune Magic | Occult Spire, Occult Turret, Stygian Shrine, Fumerole, Blood Altar, Cadaver Hall, Infernal Cloister, Portal of Hades, Gate of Ctharos, Summoning to +4, Gate to +6, Sacrificial Shrine, Vulcanic Mills | Summoning +10, Gate +6, Engineer +1, Rune Magic +4 | 1089 | 1707 |
| Elementalist | Nature Magic | Occult Spire, Occult Turret, Stygian Shrine, Fumerole, Blood Altar, Cadaver Hall, Infernal Cloister, Portal of Hades, Gate of Ctharos, Summoning to +4, Gate to +6, Sacrificial Shrine, Vulcanic Mills | Summoning +10, Gate +6, Archmage +9, Nature Magic +4 | 1089 | 1768 |
| Summoner | Summoning | Occult Spire, Occult Turret, Stygian Shrine, Fumerole, Blood Altar, Cadaver Hall, Infernal Cloister, Portal of Hades, Gate of Ctharos, Gate to +6, Sacrificial Shrine, Vulcanic Mills, Thralls' Quarters, Pool of Lethe, Summoning to +6 | Summoning +12, Gate +6, Archmage +9 | 1053 | 1671 |
| Sorceror | Necromancy | Occult Spire, Occult Turret, Stygian Shrine, Fumerole, Blood Altar, Cadaver Hall, Infernal Cloister, Portal of Hades, Gate of Ctharos, Summoning to +4, Gate to +6, Sacrificial Shrine, Vulcanic Mills | Summoning +10, Gate +6, Archmage +9, Necromancy +4 | 1089 | 1768 |

### Necromancy major

| Class | Minor | Picks to level 20, in order | Hold at | Score at 20 | at 40 |
|---|---|---|---|---|---|
| Death Knight | Combat | Dead Spire, Dead Turret, Necromantic Chamber, Lightning Spire, Cage, Graveyard, Mausoleum, Barrow, Dark Mills, Necromancy to +4, Death Shrine, Chaos to +7 | Necromancy +10, Anti-Magic +1, Chaos +9, Fame +1 | 1056 | 1696 |
| Plague Priest | Divine Magic | Dead Spire, Dead Turret, Necromantic Chamber, Lightning Spire, Cage, Graveyard, Mausoleum, Barrow, Dark Mills, Necromancy to +4, Death Shrine, Royal Tomb, Office of Blight, Necromancy to +8 | Necromancy +10, Anti-Magic +1, Glory +1, Divine Magic +4 | 1044 | 1594 |
| Cabalist | Rune Magic | Dead Spire, Dead Turret, Necromantic Chamber, Lightning Spire, Cage, Graveyard, Mausoleum, Barrow, Dark Mills, Necromancy to +4, Death Shrine, Royal Tomb, Office of Blight, Necromancy to +8 | Necromancy +10, Anti-Magic +1, Engineer +1, Rune Magic +4 | 1044 | 1554 |
| Warlock | Nature Magic | Dead Spire, Dead Turret, Necromantic Chamber, Lightning Spire, Cage, Graveyard, Mausoleum, Barrow, Dark Mills, Necromancy to +4, Death Shrine, Royal Tomb, Office of Blight, Necromancy to +8 | Necromancy +10, Anti-Magic +1, Archmage +9, Nature Magic +4 | 1044 | 1633 |
| Ghoul | Summoning | Dead Spire, Dead Turret, Necromantic Chamber, Lightning Spire, Cage, Graveyard, Mausoleum, Barrow, Dark Mills, Necromancy to +4, Death Shrine, Royal Tomb, Office of Blight, Necromancy to +8 | Necromancy +10, Anti-Magic +1, Archmage +9, Summoning +4 | 1044 | 1633 |
| Necromancer | Necromancy | Dead Spire, Dead Turret, Necromantic Chamber, Lightning Spire, Cage, Graveyard, Mausoleum, Barrow, Dark Mills, Death Shrine, Royal Tomb, Office of Blight, Necromancy to +12 | Necromancy +12, Anti-Magic +1, Archmage +9 | 1008 | 1518 |

### Classes ranked, spells included

The spell score is the average rating of the six best spells the class can research (ratings in spells_verified.md). Summons count 15% less for a class without the Gate skill. Overall is the average pick value to level 20 and the spell score, weighted equally.

| Rank | Class | Major / minor | Overall | Picks at 20 | Spells | Six best spells |
|---|---|---|---|---|---|---|
| 1 | Conjuror | Summoning / Rune Magic | 69 | 1089 | 80 | Gate, Strength, Pyrohydra, Doombat, Altar of Fire, Doomstones |
| 2 | Elementalist | Summoning / Nature Magic | 69 | 1089 | 80 | Gate, Pyrohydra, Doombat, Thorns, Altar of Fire, Bounty |
| 3 | Sorceror | Summoning / Necromancy | 69 | 1089 | 81 | Gate, Skeleton Horde, Pyrohydra, Doombat, Raise Dead, Altar of Fire |
| 4 | Mystic | Summoning / Divine Magic | 68 | 1089 | 79 | Gate, Pyrohydra, Doombat, Heal, Altar of Fire, Inspiration |
| 5 | Runesmith | Rune Magic / Nature Magic | 65 | 1101 | 72 | Strength, Thorns, Doomstones, Bounty, Meteor Storm, Venom |
| 6 | Battlemage | Summoning / Combat | 65 | 1059 | 74 | Gate, Pyrohydra, Doombat, Altar of Fire, Soulharvest, Hellfire |
| 7 | Summoner | Summoning / Summoning | 65 | 1053 | 74 | Gate, Pyrohydra, Doombat, Altar of Fire, Soulharvest, Hellfire |
| 8 | Cleric | Divine Magic / Rune Magic | 65 | 1023 | 76 | Strength, Altar of Battle, Heal, Archangel, Inspiration, Doomstones |
| 9 | Ranger | Combat / Nature Magic | 64 | 1234 | 63 | Thorns, Bounty, Venom, Growth, Heroic Expertise, Pegasus |
| 10 | Runepriest | Rune Magic / Divine Magic | 64 | 1101 | 71 | Strength, Heal, Inspiration, Doomstones, Meteor Storm, Prosperity |
| 11 | Gorgon | Rune Magic / Necromancy | 64 | 1101 | 70 | Strength, Skeleton Horde, Doomstones, Meteor Storm, Deathplague, Raise Dead |
| 12 | Cabalist | Necromancy / Rune Magic | 64 | 1044 | 73 | Strength, Legion of Doom, Skeleton Horde, Doomstones, Deathplague, Raise Dead |
| 13 | Monk | Divine Magic / Nature Magic | 64 | 1023 | 75 | Altar of Battle, Thorns, Heal, Archangel, Inspiration, Bounty |
| 14 | Heirophant | Nature Magic / Divine Magic | 64 | 970 | 76 | Tentacles, Thorns, Heal, Nature's Feast, Call of Kargoth, Inspiration |
| 15 | Alchemist | Nature Magic / Rune Magic | 64 | 970 | 77 | Strength, Tentacles, Thorns, Nature's Feast, Call of Kargoth, Doomstones |
| 16 | Templar | Combat / Divine Magic | 63 | 1234 | 62 | Heal, Inspiration, Prosperity, Endurance, Heroic Expertise, Paladin |
| 17 | Barbarian | Combat / Rune Magic | 63 | 1234 | 62 | Strength, Doomstones, Earth Spirit, Pathfinding, Heroic Expertise, Heroic Presence |
| 18 | Seer | Rune Magic / Summoning | 63 | 1101 | 68 | Strength, Doomstones, Pyrohydra, Meteor Storm, Earth Spirit, Pathfinding |
| 19 | Plague Priest | Necromancy / Divine Magic | 63 | 1044 | 71 | Legion of Doom, Heal, Skeleton Horde, Inspiration, Deathplague, Raise Dead |
| 20 | Warlock | Necromancy / Nature Magic | 63 | 1044 | 72 | Legion of Doom, Thorns, Skeleton Horde, Bounty, Deathplague, Venom |
| 21 | Heretic | Divine Magic / Summoning | 63 | 1023 | 72 | Altar of Battle, Heal, Archangel, Inspiration, Pyrohydra, Prosperity |
| 22 | Deathpriest | Divine Magic / Necromancy | 63 | 1023 | 73 | Altar of Battle, Heal, Archangel, Skeleton Horde, Inspiration, Deathplague |
| 23 | Shaman | Nature Magic / Summoning | 63 | 970 | 75 | Tentacles, Thorns, Nature's Feast, Call of Kargoth, Pyrohydra, Bounty |
| 24 | Black Druid | Nature Magic / Necromancy | 63 | 970 | 75 | Tentacles, Thorns, Nature's Feast, Skeleton Horde, Call of Kargoth, Bounty |
| 25 | Blackguard | Combat / Necromancy | 62 | 1234 | 59 | Skeleton Horde, Deathplague, Raise Dead, Heroic Expertise, Unholy Armor, Heroic Presence |
| 26 | Ghoul | Necromancy / Summoning | 62 | 1044 | 69 | Legion of Doom, Skeleton Horde, Pyrohydra, Deathplague, Raise Dead, Bane |
| 27 | Beastmaster | Nature Magic / Combat | 62 | 952 | 74 | Tentacles, Thorns, Nature's Feast, Call of Kargoth, Bounty, Venom |
| 28 | Runelord | Rune Magic / Combat | 61 | 1101 | 65 | Strength, Doomstones, Meteor Storm, Earth Spirit, Pathfinding, Altar of Stone |
| 29 | Runemaster | Rune Magic / Rune Magic | 61 | 1086 | 65 | Strength, Doomstones, Meteor Storm, Earth Spirit, Pathfinding, Altar of Stone |
| 30 | Death Knight | Necromancy / Combat | 61 | 1056 | 66 | Legion of Doom, Skeleton Horde, Deathplague, Raise Dead, Bane, Heroic Expertise |
| 31 | Paladin | Divine Magic / Combat | 61 | 1005 | 70 | Altar of Battle, Heal, Archangel, Inspiration, Prosperity, Endurance |
| 32 | Priest | Divine Magic / Divine Magic | 61 | 987 | 70 | Altar of Battle, Heal, Archangel, Inspiration, Prosperity, Endurance |
| 33 | Flameknight | Combat / Summoning | 60 | 1234 | 56 | Pyrohydra, Hellfire, Heroic Expertise, Soulharvest, Ring of Fire, Heroic Presence |
| 34 | Necromancer | Necromancy / Necromancy | 60 | 1008 | 66 | Legion of Doom, Skeleton Horde, Deathplague, Raise Dead, Bane, Heroic Expertise |
| 35 | Druid | Nature Magic / Nature Magic | 60 | 882 | 74 | Tentacles, Thorns, Nature's Feast, Call of Kargoth, Bounty, Venom |
| 36 | Warrior | Combat / Combat | 56 | 1186 | 49 | Heroic Expertise, Heroic Presence, Heroes Feast, Heroes Mount, Heroic Strike |

## Custom classes

A real class is fixed: the major gives its tree and two skills, and the minor gives two more, one of which is
always a second magic skill, or Chaos and Fame for a Combat minor. A custom class here is any one tree with any
four skills. The tables below this text score every such class the same way as the real ones.

**Why custom classes score higher.** Real classes carry at least one filler skill (Fame, Glory, Engineer,
Anti-Magic, Defender, or a minor magic skill that is spent after +4). A custom class swaps the fillers for Morale
and Merchant, which pay on every point.

**Niche classes worth building**

| Name | Tree | Skills | What it does best | Closest real class, and what that lacks |
|---|---|---|---|---|
| Gatekeeper | Summoning | Gate, Morale, Summoning, Necromancy | The best spell list in the game with Morale behind it: Gate, Pyrohydra and Doombat from Summoning, Skeleton Horde and Raise Dead from Necromancy, all summoned with the Gate bonus. Top of the table once spells are counted. | Sorceror, which has Anti-Magic and Archmage instead of Morale. |
| Runecaller | Rune | Gate, Rune Magic, Morale, Archmage | Summon army. Three mana buildings and Archmage 9 give 7 mana a turn, Earth Spirit costs 9, and Gate 6 gives each Elemental an extra level and +2 Combat. Obelisk and Morale lift the whole stack. | Conjuror has Gate but a tree with two mana buildings and no Rune major. Seer has the Rune tree but no Gate. |
| Dread Lord | Necromancy | Morale, Chaos, Necromancy, Weaponmaster | The widest Morale gap. Your Morale is capped at 15, so the only way further is to lower theirs: two Enemy Morale buildings and Chaos 9 take 7 off every enemy. | Death Knight has Chaos and the tree but no Morale skill. |
| Warhost | Combat | Morale, Chaos, Weaponmaster, Merchant | A unit army with no magic. Three Unit Combat buildings (+6 for capital units), two Morale buildings, Morale 10, and income to keep producing. | Warrior, which carries Fame instead of Merchant. |
| Outrider | Divine | Crusader, Morale, Merchant, Divine Magic | Speed. Two Movement buildings and Crusader 10 give every stack +5 Movement, with three mana buildings for Divine spells. | Paladin, which has Chaos and Fame in place of Morale and Merchant. |
| Hero Court | Rune | Glory, Fame, Merchant, Rune Magic | Heroes and allies. Lodge and Refectory take 35% off heroes, Glory 10 takes 50% and adds 40% to the offer chance, and the tree has 130 gold of income. How the two discounts combine is not proven. | Runepriest, which has Glory but no Fame. |
| Warden | Nature | Defender, Engineer, Anti-Magic, Nature Magic | Holding cities. It is the weakest niche, because none of its skills does anything unless you are attacked. | Alchemist. |

**What the tables show**

- Morale is in almost every top class. Once spells are counted, Gate and two magic skills take the other slots:
  a second sphere adds its common and rare spells, and Gate lifts every summon.
- Merchant drops out of the very top. It still wins on picks alone, but a second sphere's spells are worth more
  than 10% income a level.
- Summoning is the best tree for a custom class with spells counted. On picks alone Rune is best: three mana
  buildings, a Morale building, a Movement building and the most income.
- Gate is worth nothing to a class with no summon spell worth casting.
- The spell score looks only at a class's six best spells. It does not count how much mana the class has to cast
  them, so a class with few mana buildings is flattered.


### Top custom classes at level 40, spells included

Any tree with any four skills. A class researches the tree's sphere in full only with that sphere's magic skill; any other magic skill gives common and rare spells. Overall is scored as for real classes, at level 40. The best real class scores 63.2.

| Overall | Picks at 40 | Spells | Tree | Skills |
|---|---|---|---|---|
| 68.0 | 2146 | 81 | Summoning | Gate, Morale, Summoning, Necromancy |
| 67.5 | 2146 | 80 | Summoning | Gate, Morale, Rune Magic, Summoning |
| 67.5 | 2146 | 80 | Summoning | Gate, Morale, Nature Magic, Summoning |
| 67.3 | 2126 | 80 | Necromancy | Gate, Morale, Rune Magic, Necromancy |
| 67.0 | 2146 | 79 | Summoning | Gate, Morale, Divine Magic, Summoning |
| 66.5 | 2105 | 79 | Divine Magic | Gate, Morale, Divine Magic, Necromancy |
| 66.3 | 2126 | 78 | Necromancy | Gate, Morale, Divine Magic, Necromancy |
| 66.3 | 2126 | 78 | Necromancy | Gate, Morale, Nature Magic, Necromancy |
| 66.1 | 2038 | 80 | Nature Magic | Gate, Morale, Rune Magic, Nature Magic |
| 66.1 | 2038 | 80 | Nature Magic | Gate, Morale, Nature Magic, Necromancy |
| 66.0 | 2105 | 78 | Divine Magic | Gate, Morale, Divine Magic, Rune Magic |
| 66.0 | 2105 | 78 | Divine Magic | Gate, Morale, Divine Magic, Nature Magic |
| 65.9 | 2134 | 77 | Nature Magic | Gate, Merchant, Morale, Nature Magic |
| 65.8 | 2126 | 77 | Necromancy | Gate, Morale, Summoning, Necromancy |
| 65.6 | 2152 | 76 | Divine Magic | Merchant, Morale, Divine Magic, Rune Magic |

### How often each skill appears in the 200 best custom classes

| Skill | Appears in |
|---|---|
| Morale | 171 |
| Nature Magic | 100 |
| Gate | 88 |
| Rune Magic | 73 |
| Divine Magic | 70 |
| Summoning | 70 |
| Necromancy | 60 |
| Merchant | 41 |
| Chaos | 32 |
| Weaponmaster | 20 |
| Defender | 12 |
| Crusader | 12 |
| Fame | 11 |
| Glory | 11 |
| Archmage | 11 |
| Anti-Magic | 10 |
| Engineer | 8 |

### Best custom class in each tree, at level 40

| Overall | Picks at 40 | Spells | Tree | Skills |
|---|---|---|---|---|
| 62.1 | 1921 | 75 | Combat | Gate, Morale, Rune Magic, Necromancy |
| 66.5 | 2105 | 79 | Divine Magic | Gate, Morale, Divine Magic, Necromancy |
| 65.1 | 2153 | 75 | Rune Magic | Gate, Morale, Rune Magic, Necromancy |
| 66.1 | 2038 | 80 | Nature Magic | Gate, Morale, Rune Magic, Nature Magic |
| 68.0 | 2146 | 81 | Summoning | Gate, Morale, Summoning, Necromancy |
| 67.3 | 2126 | 80 | Necromancy | Gate, Morale, Rune Magic, Necromancy |
