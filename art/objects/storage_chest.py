"""A small wooden sea chest, open, seen from above. Blue painted planks, metal corners, the hinge and the
edge of the lid visible at the top. Inside: 4 square storage slots, 2 by 2.
T1: Worn paint, a repair plate on the lid, a rope instead of a lock.
T2: Clean paint, copper corners and lock.
T3: Golden straps across the lid, a round combination lock.
T4: Night metal chest engraved with a constellation, a small captured star as a lock."""
from kit.shapes import *

SHAPE = ["X"]
SLOTS = [(28, 36, 0), (68, 36, 0), (28, 75, 0), (68, 75, 0)]


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    if tier == 4:
        dark, base = k.M1, k.M2
    s = rect(5, 2, 86, 14, 5, base, OUT) + path("M10 5.500H86", w=2, stroke=light)
    s += rect(2.5, 12, 91, 81.5, 6, dark, OUT) + rect(6, 15.5, 84, 74.5, 3, base, 0) + path("M48 14V92", w=IN)
    s += "".join(k.slot(*p) for p in SLOTS)
    for x in (24, 72) if tier < 3 else (18, 34, 62, 78):
        s += rect(x - 6, 5, 12, 12, 3, k.K2, IN)
    for px, py, t in ((1, 10.5, 0), (95, 10.5, 90), (95, 95, 180), (1, 95, 270)):
        s += group(path("M2 2H17L2 17Z", k.K2, IN), px, py, t)
    if tier == 1:
        return s + k.patch(48, 9, 26, 12, -5) + cable("M40 90Q48 80 56 90", "#D9A066", 3)
    if tier == 4:
        return s + k.bottled_star(48, 55.5, 6.5, "storage", 2.5) + k.constellation([(42, 11), (48, 7), (54, 11)], 3.4)
    return s + (rect(40, 85, 16, 9, 3, k.K2, IN) if tier == 2 else circle(48, 55.5, 9, k.K2, IN) + circle(48, 55.5, 5, CREAM, 1.2) + path("M48 55.500V51.500", w=1.6))
