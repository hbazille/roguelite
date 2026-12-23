"""Four small sea chests lashed together in two staggered rows, open, seen from above. Each one has blue painted
planks, metal corners, and the edge of its lid visible at the top. 4 square storage slots in each
chest, 16 in total. Ropes or chains join the chests.
T1: Worn paint, ropes, a repair plate on two lids.
T2: Clean paint, metal links and locks.
T3: Golden straps across the lids, round combination locks.
T4: Obsidian chests engraved with a constellation, a small captured star as a lock."""
from kit.shapes import *

SHAPE = [".XX", "XX."]
CHESTS = [(128, 0), (256, 0), (0, 128), (128, 128)]
SLOTS = [(x + a, y + b, 0) for x, y in CHESTS for b in (36, 75) for a in (28, 68)]


def chest(k, dark, base, light, patched):
    s = rect(5, 2, 86, 14, 5, base, OUT) + path("M10 5.500H86", w=2, stroke=light)
    s += rect(2.5, 12, 91, 81.5, 6, dark, OUT) + rect(6, 15.5, 84, 74.5, 3, base, 0) + path("M48 14V92", w=IN)
    s += "".join(k.slot(a, b) for b in (36, 75) for a in (28, 68))
    s += "".join(rect(x - 6, 5, 12, 12, 3, k.K2, IN) for x in ((24, 72) if k.tier < 3 else (18, 34, 62, 78)))
    for x, y, a in ((1, 10.5, 0), (95, 10.5, 90), (95, 95, 180), (1, 95, 270)):
        s += group(path("M2 2H17L2 17Z", k.K2, IN), x, y, a)
    if k.tier == 1:
        return s + (k.patch(48, 9, 26, 12, -5) if patched else "")
    if k.tier == 4:
        return s + k.bottled_star(48, 55.5, 6.5, "storage", 2.5) + k.constellation([(42, 11), (48, 7), (54, 11)], 3.4)
    return s + (rect(40, 85, 16, 9, 3, k.K2, IN) if k.tier == 2 else circle(48, 55.5, 9, k.K2, IN) + circle(48, 55.5, 5, CREAM, 1.2) + path("M48 55.500V51.500", w=1.6))


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    if tier == 4:
        dark, base = k.M1, k.M2
    s = ""
    for d in ("M210 36H270", "M210 70H270", "M82 164H142", "M82 198H142", "M158 80V140", "M194 80V140"):
        s += cable(d, "#D9A066" if tier == 1 else k.K2, 6)
    return s + "".join(group(chest(k, dark, base, light, i in (0, 3)), x, y) for i, (x, y) in enumerate(CHESTS))
