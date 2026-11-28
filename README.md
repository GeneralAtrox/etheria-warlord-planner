# Etheria Warlord Planner

A build planner for Warlords in **Warlords IV: Heroes of Etheria**, version 1.06.

**Open it here: https://generalatrox.github.io/etheria-warlord-planner/**

It runs in the browser. Nothing is installed and nothing is sent anywhere.

## What it does

- Plan a Warlord pick by pick: class, favoured race, skills and capital buildings, level by level.
- Recommended builds for all 36 classes, in four play styles: balanced, spellcaster, army and economy.
- Every spell with what it really does and a rating, best first.
- Summon stats for every Gate level, so you can see what each summoning spell gives you.
- Retinue planner: unit stats, the turn each unit joins, and how level-ups work.
- What the computer Warlords will bring against you at each difficulty.
- A levelling forecast: how many wins a target level takes.
- Your chance of hero, ally and merchant offers each turn.
- Open one of your own Warlord files (.war) to load its build and retinue.
- Share a build as a short code, and compare two builds side by side.

## Where the numbers come from

The rules and numbers were worked out by reading the game's program, version 1.06. The game was not changed.
Ratings (Strong, Weak, the spell scores and the class ranking) are a judgement laid over those rules. The page
lists what is still unsure at the bottom.

It is made for a desktop browser.

## Building the page

`index.html` is the finished page. To rebuild it after changing the data or the files in `src`:

```
python builds.py
python build_page.py
```

Python 3.12 and nothing else is needed.

## Not affiliated

This is a fan-made tool. It is not made or endorsed by the developers or publishers of Warlords IV. The names of
the game's spells, units, skills and buildings belong to their owners.

## Licence

The planner code and its own text are under the MIT licence (see `LICENSE`). That does not cover the game itself or its names.
