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
