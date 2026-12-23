"""A square pillar seen from above, on a corner of a tile, where walls and doors meet, turn or end: it hides the ends of the walls. A thick cap with cut corners, in the metal of the
tier, with a raised plate in the middle.
T1: One large iron bolt, worn copper.
T2: Four small bolts around a polished plate.
T3: A bronze ring around a golden stud.
T4: Obsidian with a pale edge and one small star."""
from kit.shapes import *

PIXELS = (44, 44)


def draw(tier):
    k = Kit(tier)
    cap = lambda r, c: polygon([(22 - r + c, 22 - r), (22 + r - c, 22 - r), (22 + r, 22 - r + c), (22 + r, 22 + r - c), (22 + r - c, 22 + r), (22 - r + c, 22 + r), (22 - r, 22 + r - c), (22 - r, 22 - r + c)])
    s = path(cap(18.5, 6), k.M1, OUT) + path(cap(15.5, 5), k.M2, 0, "none") + path("M10 8.500H34", w=2, stroke=k.M4 if tier < 4 else k.K2)
    if tier == 1:
        return s + k.bolt(22, 22, 7)
    if tier == 2:
        return s + rect(14, 14, 16, 16, 3, k.M3, IN) + k.bolts([(x, y) for x in (11.5, 32.5) for y in (12.5, 32.5)], 2.4)
    if tier == 3:
        return s + circle(22, 22, 10, k.K2, IN) + circle(22, 22, 5.6, k.M3, IN)
    return s + path(cap(12, 4), "none", 1.8, k.K2) + star(22, 22, 8, k.K3)
