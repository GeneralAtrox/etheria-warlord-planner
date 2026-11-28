"""Build warlord-planner.html from w4_planner_data.json and src/page.{html,css,js}."""
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
raw = json.loads((HERE / "w4_planner_data.json").read_text(encoding="utf-8"))
proven = json.loads((HERE / "spells_verified.json").read_text(encoding="utf-8"))
assert [s["name"] for s in proven] == [s["name"] for s in raw["spells"]], "spell lists must match"
summons = json.loads((HERE / "summons.json").read_text(encoding="utf-8"))
unit_raw = json.loads((HERE / "units.json").read_text(encoding="utf-8"))
item_raw = json.loads((HERE / "items.json").read_text(encoding="utf-8"))["items"]
# ability names proven from the game's text switch (combat.md); the rest come from the fan editor's id list
ABN = {1: "Archery", 2: "Armor", 3: "Assassin", 4: "Bless", 5: "Bloodlust", 7: "Crushing Blow", 8: "Curse",
       9: "Death Gaze", 10: "Deathslayer", 11: "Disease", 12: "Dragonslayer", 13: "Dwarfslayer", 14: "Elfslayer",
       15: "Fear", 16: "Fire", 17: "First Strike", 18: "Giantslayer", 19: "Heal", 21: "Manslayer", 22: "Leadership",
       23: "Magic Immunity", 24: "Multi-attack", 25: "Negate", 26: "Orcslayer", 27: "Poison", 28: "Regeneration",
       30: "Scouting", 31: "Siege", 32: "Smite Evil", 33: "Smite Good", 35: "Taunt", 36: "Terror", 37: "Vampirism",
       38: "Warding", 39: "Combat", 40: "Life", 59: "Daemonslayer", 66: "Monsterslayer"}
units = [None] * 10
for race in unit_raw["races"].values():
    rows = []
    for u in sorted(race["slots"], key=lambda u: u["slot"]):
        inn = (u["innate"] or [{"id": 0, "amount": 0}])[0]
        pf = u["levelup_pref"]
        if pf["skill_id"]:
            ABN.setdefault(pf["skill_id"], pf["skill"])
        rows.append([u["combat"], u["life"], u["upkeep"], inn["id"], inn["amount"],
                     pf["skill_id"], pf["amount"], pf["min_level"]])
    assert len(rows) == 6
    units[race["race_id"]] = rows
TIERS, SLOTS = ["minor", "major", "artifact"], ["head", "weapon", "armor", "accessory"]
items = [None] * (max(i["id"] for i in item_raw) + 1)
for i in item_raw:
    ABN.setdefault(i["abilityId"], i["abilityName"])
    items[i["id"]] = [i["name"], TIERS.index(i["tier"]), SLOTS.index(i["slot"]), i["abilityId"], i["amount"]]
skill_id = {s["name"]: s["id"] for s in raw["skills"]}
tree_prefix = {t["id"]: t["buildings"][0][:-1] for t in raw["trees"]}


def slot_of(building_id):
    return int(re.search(r"(\d+)$", building_id).group(1)) if building_id else None


classes = [
    {
        "id": c["id"], "name": c["name"], "major": c["major"], "minor": c["minor"], "skills": c["skills"],
        "start": {skill_id[k]: v for k, v in c["startingSkills"].items()},
        "max": {skill_id[k]: v for k, v in c["skillMax"].items()},
    }
    for c in sorted(raw["classes"], key=lambda c: c["id"])
]

WM_NOTE = ("Only units built in your cities start with the XP. Summons, heroes, "
           "bought units and the retinue do not. A level needs 10 XP.")
skills = [None] * (max(skill_id.values()) + 1)
for s in raw["skills"]:
    skills[s["id"]] = {
        "id": s["id"], "name": s["name"], "desc": WM_NOTE if s["name"] == "Weaponmaster" else "",
        "per": s.get("perLevel"), "sphere": s.get("classSphere"),
    }

buildings = [[] for _ in raw["trees"]]
for b in sorted(raw["buildings"], key=lambda b: (b["tree"], b["slot"])):
    buildings[b["tree"]].append({
        "slot": b["slot"], "name": b["name"], "effect": b["effect"],
        "req": slot_of(b["requires"]), "start": b["builtAtStart"],
    })
for tree in buildings:
    assert [b["slot"] for b in tree] == list(range(len(tree))), "building slots must be 0..n in order"

races = [None] * len(raw["races"])
for r in raw["races"]:
    races[r["id"]] = {"name": r["name"], "units": r["units"], "nb": r["wheelNeighbours"],
                      "opp": r["opposite"], "abil": r["heroRacialAbilities"]}

premades = []
for p in raw["meta"]["premadeWarlords"]:
    if "Assets/Warlords" not in p["file"].replace("\\", "/"):
        continue  # the player's own Warlord files stay out of the page
    premades.append({
        "name": p["name"], "cls": p["class"], "race": p["favoredRace"], "level": p["level"],
        "skills": {skill_id[k]: v for k, v in p["skills"].items()},
        "buildings": [slot_of(b) for b in p["buildings"]],
        "ret": [[u["race"], u["unitClass"], u["level"]] for u in p["retinue"]],
    })
premades.sort(key=lambda p: (p["level"], p["name"]))

data = {
    "trees": [t["major"] for t in raw["trees"]],
    "classes": classes, "skills": skills, "buildings": buildings, "races": races,
    "wheel": raw["meta"]["raceWheel"],
    "spheres": [{"id": s["id"], "name": s["name"], "magicSkillId": s["magicSkillId"],
                 "classSphere": s["classSphere"]} for s in raw["spheres"]],
    "spells": [{"n": s["name"], "s": s["sphere"], "l": s["level"], "c": s["manaCost"], "u": s["upkeep"],
                "x": int(s["distanceSurcharge"]), "d": v["effect"], "r": v["rating"],
                "t": int(v["proven"] != "code"), **({"g": summons[s["name"]]} if s["name"] in summons else {})}
               for s, v in zip(raw["spells"], proven)],
    "premades": premades, "units": units, "items": items, "abn": ABN,
    "rec": json.loads((HERE / "builds.json").read_text(encoding="utf-8")),
}
blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

src = HERE / "src"
page = (src / "page.html").read_text(encoding="utf-8")
page = page.replace("/*CSS*/", (src / "page.css").read_text(encoding="utf-8"))
script = (src / "page.js").read_text(encoding="utf-8").replace("/*DATA*/null", blob, 1)
script += (src / "page2.js").read_text(encoding="utf-8")
page = page.replace("/*JS*/", script)
out = HERE / "warlord-planner.html"
out.write_text(page, encoding="utf-8")
# the same page as a complete document, for opening from disk or a web host
(HERE / "index.html").write_text(
    '<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' + page + "</html>\n", encoding="utf-8")
(HERE / "check.js").write_text(script, encoding="utf-8")
print(out, len(page) // 1024, "KB;", len(classes), "classes,", len(premades), "ready-made Warlords")
