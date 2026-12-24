"""A small square pillar seen from above, on a corner of a tile, where walls and doors meet, turn or end: it hides the ends of the walls. A plain cap with cut corners, in the metal of the
tier.
T1: One iron bolt.
T2: A polished square plate.
T3: A bronze stud.
T4: Obsidian with one small star."""
from kit.shapes import *

PIXELS = (44, 44)


def draw(tier):
    k = Kit(tier)
    cap = lambda r, c: polygon([(22 - r + c, 22 - r), (22 + r - c, 22 - r), (22 + r, 22 - r + c), (22 + r, 22 + r - c), (22 + r - c, 22 + r), (22 - r + c, 22 + r), (22 - r, 22 + r - c), (22 - r, 22 - r + c)])
    s = path(cap(14, 5), k.M1, OUT) + path(cap(11, 4), k.M2, 0, "none")
    if tier == 1:
        return s + k.bolt(22, 22, 4.5)
    if tier == 2:
        return s + rect(17, 17, 10, 10, 2, k.M3, IN)
    if tier == 3:
        return s + circle(22, 22, 5.5, k.K2, IN)
    return s + star(22, 22, 7, k.K3)
