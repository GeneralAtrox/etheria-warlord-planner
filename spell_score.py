"""Score the spells a class can research, from spells_verified.json (ratings are judgement over proven effects)."""
import json
from functools import lru_cache
from pathlib import Path

SPELLS = json.loads((Path(__file__).parent / "spells_verified.json").read_text(encoding="utf-8"))
POOL = 6        # a class is judged on its six best spells
NO_GATE = 0.85  # summon ratings assume Gate 6; without the Gate skill a summon counts 15% less


@lru_cache(maxsize=None)
def score(major, minors, gate):
    """major: sphere name or None. minors: frozenset of sphere names (common and rare only)."""
    pool = []
    for s in SPELLS:
        if s["sphere"] == "Heroes" or s["sphere"] == major or (s["sphere"] in minors and s["tier"] != "Arcane"):
            summon = s["effect"].startswith("Summons") and s["sphere"] != "Heroes"
            pool.append((round(s["rating"] * (NO_GATE if summon and not gate else 1)), s["name"]))
    best = sorted(pool, key=lambda x: -x[0])[:POOL]
    return round(sum(r for r, _ in best) / len(best)), tuple(n for _, n in best)
