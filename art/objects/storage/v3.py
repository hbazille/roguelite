"""A counter in the shape of a T, seen from above: a long shelf along a wall, with a shorter one coming out of
its middle. Open blue frame with bolted uprights. Square storage slots in blocks of 4, one block per
tile, 16 in total. Between the blocks, narrow drawers with a round handle.
T1: Worn paint, one drawer is missing, a repair plate.
T2: Clean blue frame, three drawers.
T3: Golden shelves, wider drawers with a lamp on each side.
T4: Obsidian frame, drawers replaced by glass columns of starlight."""
from kit.shapes import *

SHAPE = ["XXX", ".X."]
SLOTS = cell_slots(SHAPE)


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    s = union([(3, 3, 346, 90), (131, 3, 90, 218)], base if tier < 4 else k.M2, 7) + union([(8.5, 8.5, 335, 79), (136.5, 8.5, 79, 207)], k.M1, 3, IN)
    s += path("M12 5.800H340", w=1.6, stroke=light) + "".join(k.slot(*p) for p in SLOTS)
    for i, (x, y, turn) in enumerate(((112, 48, 90), (240, 48, 90), (176, 112, 0))):
        if tier == 4:
            part = rect(-36, -13, 72, 26, 12, FAMILY["storage"][0], OUT * .85) + rect(-31, -8, 62, 16, 8, FAMILY["storage"][1], 0) + "".join(star(d, 0, 8) for d in (-20, 0, 20))
        elif tier == 1 and i == 1:
            part = rect(-36, -14, 72, 28, 3, k.M0, IN)
        else:
            h = 15 if tier < 3 else 18
            part = rect(-36, -h, 72, h * 2, 4, k.wood[1], OUT * .85) + rect(-30, -h + 5, 60, h * 2 - 10, 2, k.wood[2], 1.3) + circle(0, 0, 6, k.K2, IN)
            if tier == 3:
                part += k.lamp(-20, 0, 4, YELLOW) + k.lamp(20, 0, 4, YELLOW)
        s += group(part, x, y, turn)
    s += k.bolts([(8, 8), (344, 8), (8, 88), (344, 88), (136, 216), (216, 216)], 4.2)
    return s + (k.patch(330, 86, 32, 15, 6) if tier == 1 else "")
