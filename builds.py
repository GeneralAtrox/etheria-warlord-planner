"""Score every Warlord pick, generate a build per class, rank custom classes.

Writes builds.json (read by build_page.py) and class-builds.md. The scores are a judgement laid over
numbers proven in the game's code (skills_verified.md); change them here and run again.
"""
import itertools
import json
from pathlib import Path

from spell_score import score as spell_score

HERE = Path(__file__).parent
raw = json.loads((HERE / "w4_planner_data.json").read_text(encoding="utf-8"))
SK = {s["id"]: s for s in raw["skills"]}
TREES = [t["major"] for t in raw["trees"]]
BLD = [[] for _ in TREES]
for b in sorted(raw["buildings"], key=lambda b: (b["tree"], b["slot"])):
    req = int("".join(ch for ch in b["requires"] if ch.isdigit())) if b["requires"] else None
    BLD[b["tree"]].append({"slot": b["slot"], "name": b["name"], "effect": b["effect"], "req": req,
                           "start": b["builtAtStart"]})
WEAK = 30  # a pick whose value per level falls under this is filler

# ---- value of each skill level: {level reached: (score, why)}; "*" is the default ---------------
MORALE = "+1 Morale for every stack: 3% chance of an extra strike per point you lead by"
SKILL_VAL = {
    "Morale": {"*": (72, MORALE + ". Total Morale stops at 15.")},
    "Chaos": {"odd": (72, "-1 enemy Morale"), "*": (8, "No Morale change. It only lowers how far Chaos can push.")},
    "Weaponmaster": {"*": (35, "+10% battle XP, and new units start with 1 more XP")},
    "Fame": {"*": (25, "+4% ally offer chance and 5% off their cost")},
    "Glory": {"*": (25, "+4% hero offer chance and 5% off their cost")},
    "Merchant": {"*": (45, "+10% income (building gold is not multiplied), more and cheaper item offers")},
    "Anti-Magic": {"*": (22, "+5% chance an enemy spell fails on your stacks")},
    "Engineer": {"*": (15, "Cheaper city upgrades and +1 Tower Life"), 4: (30, "Also lets you upgrade a Forge to a Foundry"),
                 6: (20, "City upgrades are priced one city level lower"), 7: (30, "Also lets you upgrade a Farm to an Inn"),
                 10: (30, "Also lets you upgrade a Timbermill to a Windmill")},
    "Defender": {"odd": (32, "+1 unit Life when defending any city"), "*": (26, "+1 Tower Damage in every city"),
                 10: (36, "+1 unit Life and +1 Tower Damage in every city")},
    "Crusader": {"*": (10, "Only a better siege roll, which needs a Siege unit in the stack"),
                 4: (40, "+1 unit Life when attacking"), 7: (35, "+1 unit Life when attacking"),
                 9: (35, "+1 unit Life when attacking"), 6: (75, "+1 Movement"), 10: (75, "+1 Movement")},
    "Archmage": {"*": (12, "Only +1 starting and maximum mana"), 5: (85, "+1 mana each turn"), 9: (85, "+1 mana each turn")},
    "Gate": {"*": (30, "+1 Life for summoned units"), 5: (65, "Summoned units arrive one level higher"),
             6: (70, "+1 Combat for summoned units"), 7: (22, "+1 Life for summoned units"),
             8: (22, "+1 Life for summoned units"), 9: (22, "+1 Life for summoned units"),
             10: (40, "One more summon level. For an Elemental it goes to Life and Warding, good only against towers.")},
    "magic-major": {"*": (38, "Arcane spells research 1 turn faster"),
                    2: (50, "Faster arcane research, and summons away from the capital cost 1 less mana"),
                    3: (50, "Faster arcane research, and summons away from the capital cost 1 less mana"),
                    4: (50, "Faster arcane research, and summons away from the capital cost 1 less mana")},
    "magic-same": {"*": (38, "Arcane spells research 1 turn faster"),
                   13: (3, "Arcane research gets slower: 6 turns, from 5 at +12"),
                   14: (3, "Arcane research stays at 6 turns, slower than at +12"),
                   15: (10, "Arcane research returns to 5 turns, the same as +12")},
    "magic-minor": {"*": (20, "Rare or common spells research 1 turn faster"),
                    2: (35, "Rare spells 1 turn faster, summons away from the capital 1 mana cheaper"),
                    3: (35, "Common spells 1 turn faster, summons away from the capital 1 mana cheaper"),
                    4: (35, "Rare spells 1 turn faster, and the near-capital summon surcharge is gone"),
                    5: (5, "No research gain. Only helps summons cast more than 20 tiles from the capital."),
                    6: (30, "Common and rare spells both 1 turn faster"),
                    7: (5, "No research gain. Only helps summons cast more than 20 tiles from the capital.")},
}
# ---- value of each building effect: (score, score for a class with no magic, where it applies) --
BLD_VAL = {
    "Mana Regeneration +1": (90, 25, "+1 mana every turn, wherever you are"),
    "Morale +1": (72, 72, MORALE),
    "Enemy Morale -1": (70, 70, "-1 Morale for every enemy"),
    "Unit Movement +1": (70, 70, "+1 Movement for every stack you own"),
    "Unit Combat +2": (62, 62, "+2 Combat, but only for units produced in your capital"),
    "Production Time -1": (50, 50, "Units in your capital are built 1 turn faster"),
    "Income +50": (50, 50, "+50 gold a turn"), "Income +40": (44, 44, "+40 gold a turn"), "Income +30": (38, 38, "+30 gold a turn"),
    "Unit Life +3": (45, 45, "+3 Life, but only for units produced in your capital"),
    "Unit Life +2": (38, 38, "+2 Life, but only for units produced in your capital"),
    "Quests": (40, 40, "Lets you take quests"),
    "Maximum Mana": (28, 5, "A bigger mana store, which rarely limits you"),
    "Hero Cost -20%": (28, 28, "Heroes cost 20% less"), "Hero Cost -15%": (25, 25, "Heroes cost 15% less"),
    "Gold per defending unit +20": (14, 14, "20 gold per defending unit after a battle at one of your cities"),
    "Tower Damage +1": (10, 10, "+1 Tower Damage in your capital only"),
    "Tower Life": (10, 10, "More Tower Life in your capital only"),
}


# ---- play styles: a multiplier on every skill or building effect whose name starts with the key ---
STYLES = {
    "caster": {"magic": 1.5, "Gate": 1.5, "Archmage": 1.3, "Mana Regeneration": 1.2, "Maximum Mana": 1.5, "Morale": 0.8},
    "war": {"Morale": 1.3, "Chaos": 1.3, "Enemy Morale": 1.3, "Weaponmaster": 1.5, "Crusader": 1.4, "Unit": 1.4,
            "Production Time": 1.4, "magic": 0.6, "Archmage": 0.6, "Mana Regeneration": 0.6, "Maximum Mana": 0.6},
    "economy": {"Merchant": 1.8, "Income": 1.8, "Hero Cost": 1.5, "Glory": 1.5, "Fame": 1.5, "Engineer": 1.5,
                "Production Time": 1.4},
}
STYLE = {}  # the style in force while a plan is made; empty is the balanced build


def mult(key):
    return next((m for name, m in STYLE.items() if key.startswith(name)), 1)


def skill_val(key, level):
    table = SKILL_VAL[key]
    score, why = table.get(level) or (table["odd"] if "odd" in table and level % 2 else table["*"])
    return score * mult(key), why


def bld_val(effect, caster):
    key = effect if effect in BLD_VAL else effect.rsplit(" ", 1)[0]
    score, plain, why = BLD_VAL[key]
    return (score if caster else plain) * mult(key), why


def role(skill_id, major, minor):
    sphere = SK[skill_id].get("classSphere")
    if sphere is None:
        return SK[skill_id]["name"]
    return "magic-same" if major == minor == sphere else "magic-major" if major == sphere else "magic-minor"


def plan(tree, skills, limit=None):
    """skills: list of (skill id, value key, start, cap). Greedy on value per pick, prerequisites counted."""
    caster = any(key.startswith("magic") for _, key, _, _ in skills)
    level = {sid: start for sid, _, start, _ in skills}
    built = {b["slot"] for b in BLD[tree] if b["start"]}
    picks = []
    while limit is None or len(picks) < limit:
        best = None
        for b in BLD[tree]:
            chain, cur = [], b
            while cur["slot"] not in built:
                chain.insert(0, cur)
                if cur["req"] is None:
                    break
                cur = BLD[tree][cur["req"]]
            if chain:
                ratio = sum(bld_val(x["effect"], caster)[0] for x in chain) / len(chain)
                if best is None or ratio > best[0]:
                    best = (ratio, "b%d" % chain[0]["slot"], bld_val(chain[0]["effect"], caster)[0])
        for sid, key, _, cap in skills:
            total = 0
            for target in range(level[sid] + 1, cap + 1):
                total += skill_val(key, target)[0]
                ratio = total / (target - level[sid])
                if best is None or ratio > best[0] + 1e-9:
                    best = (ratio, "s%d" % sid, skill_val(key, level[sid] + 1)[0])
        if best is None:
            break
        n = int(best[1][1:])
        if best[1][0] == "s":
            level[n] += 1
        else:
            built.add(n)
        picks.append({"p": best[1], "ratio": best[0], "score": best[2], "after": level.get(n)})
    weak = next((i for i, x in enumerate(picks) if x["ratio"] < WEAK), len(picks))
    return picks, weak


def class_skills(c):
    by_name = {SK[i]["name"]: i for i in SK}
    return [(sid, role(sid, c["major"], c["minor"]), c["startingSkills"][SK[sid]["name"]], c["skillMax"][SK[sid]["name"]])
            for sid in c["skills"]] if by_name else []


def describe(tree, picks):
    out, i = [], 0
    while i < len(picks):
        p = picks[i]
        if p["p"][0] == "b":
            out.append(BLD[tree][int(p["p"][1:])]["name"])
            i += 1
            continue
        j = i
        while j + 1 < len(picks) and picks[j + 1]["p"] == p["p"]:
            j += 1
        out.append("%s to +%d" % (SK[int(p["p"][1:])]["name"], picks[j]["after"]))
        i = j + 1
    return ", ".join(out)


builds, rows, spell = {}, [], {}
SPH = [t.replace(" Magic", "") for t in TREES]
GATE = next(i for i in SK if SK[i]["name"] == "Gate")
for c in sorted(raw["classes"], key=lambda c: c["id"]):
    skills = class_skills(c)
    picks, weak = plan(c["major"], skills)
    builds[c["id"]] = {"picks": [x["p"] for x in picks], "weakAt": weak}
    levels = {sid: start for sid, _, start, _ in skills}
    for x in picks[:weak]:
        if x["p"][0] == "s":
            levels[int(x["p"][1:])] += 1
    stops = ", ".join("%s +%d" % (SK[sid]["name"], levels[sid]) for sid, _, _, _ in skills)
    s20 = sum(x["score"] for x in picks[:19])
    sp, top = spell_score(SPH[c["major"]] if c["major"] else None,
                          frozenset([SPH[c["minor"]]] if c["minor"] else []), GATE in c["skills"])
    spell[c["id"]] = {"score": sp, "top": list(top), "overall": round((s20 / 19 + sp) / 2)}
    rows.append((c, picks, weak, stops, s20, sum(x["score"] for x in picks[:39])))
for n, r in enumerate(sorted(rows, key=lambda r: (-spell[r[0]["id"]]["overall"], -r[4])), 1):
    spell[r[0]["id"]]["rank"] = n

styles = {}
for name, table in STYLES.items():
    STYLE.update(table)
    styles[name] = {c["id"]: "".join(chr((97 if x["p"][0] == "s" else 65) + int(x["p"][1:]))
                                     for x in plan(c["major"], class_skills(c))[0]) for c in raw["classes"]}
    STYLE.clear()

custom = []
for tree in range(len(TREES)):
    for combo in itertools.combinations(sorted(SK), 4):
        skills = [(sid, role(sid, tree, -1), 1, 10) for sid in combo]
        picks, _ = plan(tree, skills, 39)
        own = [SK[i]["classSphere"] for i in combo if SK[i].get("classSphere") is not None]
        sp, _ = spell_score(SPH[tree] if tree in own else None, frozenset(SPH[x] for x in own if x != tree),
                            GATE in combo)
        s40 = sum(x["score"] for x in picks)
        custom.append((sum(x["score"] for x in picks[:19]), s40, tree, combo, sp, round((s40 / 39 + sp) / 2, 1)))

(HERE / "builds.json").write_text(json.dumps({
    "weak": WEAK, "builds": builds, "spell": spell, "styles": styles,
    "skillVal": {k: {str(a): list(b) for a, b in v.items()} for k, v in SKILL_VAL.items()},
    "bldVal": {k: list(v) for k, v in BLD_VAL.items()},
}, ensure_ascii=False, indent=1), encoding="utf-8")

md = [(HERE / "src" / "builds-intro.md").read_text(encoding="utf-8")]
md.append("## Pick values used\n\n| Skill | Level reached | Value | What it gives |\n|---|---|---|---|")
for key, table in SKILL_VAL.items():
    name = {"magic-major": "Magic skill, your major sphere", "magic-same": "Magic skill, major and minor the same",
            "magic-minor": "Magic skill, your minor sphere"}.get(key, key)
    for lv, (score, why) in table.items():
        label = {"*": "any other", "odd": "odd levels"}.get(lv, "+%s" % lv)
        md.append("| %s | %s | %d | %s |" % (name, label, score, why))
md.append("\n| Building effect | Value | Value with no magic | Where it applies |\n|---|---|---|---|")
md += ["| %s | %d | %d | %s |" % (k, a, b, why) for k, (a, b, why) in BLD_VAL.items()]

md.append("\n## A build for each class\n\nThe build runs to level 20 (19 picks). \"Hold at\" is where each skill should "
          "rest until every pick worth 30 or more is bought. The score adds up the pick values; spells are "
          "scored in the ranking after these tables.\n")
for tree, name in enumerate(TREES):
    md.append("### %s major\n\n| Class | Minor | Picks to level 20, in order | Hold at | Score at 20 | at 40 |\n|---|---|---|---|---|---|" % name)
    md += ["| %s | %s | %s | %s | %d | %d |" % (c["name"], TREES[c["minor"]], describe(tree, picks[:19]), stops, s20, s40)
           for c, picks, weak, stops, s20, s40 in rows if c["major"] == tree]
    md.append("")
NL = chr(10)
md.append("### Classes ranked, spells included" + NL + NL + "The spell score is the average rating of the six best spells "
          "the class can research (ratings in spells_verified.md). Summons count 15% less for a class without the Gate "
          "skill. Overall is the average pick value to level 20 and the spell score, weighted equally." + NL + NL +
          "| Rank | Class | Major / minor | Overall | Picks at 20 | Spells | Six best spells |" + NL + "|---|---|---|---|---|---|---|")
for c, _, _, _, s20, s40 in sorted(rows, key=lambda r: spell[r[0]["id"]]["rank"]):
    x = spell[c["id"]]
    md.append("| %d | %s | %s / %s | %d | %d | %d | %s |" % (x["rank"], c["name"], TREES[c["major"]], TREES[c["minor"]],
                                                         x["overall"], s20, x["score"], ", ".join(x["top"])))

md.append(NL + "## Custom classes" + NL + NL + (HERE / "src" / "builds-custom.md").read_text(encoding="utf-8"))
real40 = max(round((r[5] / 39 + spell[r[0]["id"]]["score"]) / 2, 1) for r in rows)
md.append(NL + "### Top custom classes at level 40, spells included" + NL + NL + "Any tree with any four skills. A class "
          "researches the tree's sphere in full only with that sphere's magic skill; any other magic skill gives common "
          "and rare spells. Overall is scored as for real classes, at level 40. The best real class scores %.1f." % real40
          + NL + NL + "| Overall | Picks at 40 | Spells | Tree | Skills |" + NL + "|---|---|---|---|---|")
ranked = sorted(custom, key=lambda x: (-x[5], -x[1]))
for s20, s40, tree, combo, sp, overall in ranked[:15]:
    md.append("| %.1f | %d | %d | %s | %s |" % (overall, s40, sp, TREES[tree], ", ".join(SK[i]["name"] for i in combo)))
md.append(NL + "### How often each skill appears in the 200 best custom classes" + NL + NL + "| Skill | Appears in |" + NL + "|---|---|")
for sid in sorted(SK, key=lambda i: -sum(i in x[3] for x in ranked[:200])):
    md.append("| %s | %d |" % (SK[sid]["name"], sum(sid in x[3] for x in ranked[:200])))
md.append(NL + "### Best custom class in each tree, at level 40" + NL + NL + "| Overall | Picks at 40 | Spells | Tree | Skills |"
          + NL + "|---|---|---|---|---|")
for tree in range(len(TREES)):
    s20, s40, _, combo, sp, overall = max((x for x in custom if x[2] == tree), key=lambda x: (x[5], x[1]))
    md.append("| %.1f | %d | %d | %s | %s |" % (overall, s40, sp, TREES[tree], ", ".join(SK[i]["name"] for i in combo)))
(HERE / "class-builds.md").write_text(NL.join(md) + NL, encoding="utf-8")
print("builds:", len(builds), "| real classes by overall:")
for c, _, _, _, s20, s40 in sorted(rows, key=lambda r: spell[r[0]["id"]]["rank"]):
    print(" ", spell[c["id"]]["rank"], c["name"], spell[c["id"]]["overall"], s20, spell[c["id"]]["score"])
