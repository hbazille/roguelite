"""A tall warehouse shelf in the shape of an L, seen from above, to use the angle of a room. Open blue frame with
bolted uprights. Square storage slots in blocks of 4, one block per tile, 16 in total. Between the
blocks, diagonal braces.
T1: Worn paint, wooden planks as braces, a repair plate.
T2: Clean blue frame, metal braces.
T3: Golden shelves, a hand wheel on each brace.
T4: Obsidian frame, a small captured star on each brace."""
from kit.shapes import *

SHAPE = ["X.", "X.", "XX"]
SLOTS = cell_slots(SHAPE)


def draw(tier):
    k = Kit(tier)
    dark, base, light = k.paint("storage")
    s = union([(3, 3, 90, 346), (3, 259, 218, 90)], base if tier < 4 else k.M2, 7) + union([(8.5, 8.5, 79, 335), (8.5, 264.5, 207, 79)], k.M1, 3, IN)
    s += path("M12 5.800H84M98 261.800H212", w=1.6, stroke=light) + "".join(k.slot(*p) for p in SLOTS)
    for x, y, turn in ((48, 112, 0), (48, 240, 0), (112, 304, 90)):
        if tier == 1:
            part = rect(-39, -5, 78, 10, 2, k.wood[1], IN) + k.bolts([(-32, 0), (32, 0)], 2.8)
            s += group(part, x, y, turn + 9)
            continue
        part = path("M-36 -20L36 20M36 -20L-36 20", w=7) + path("M-36 -20L36 20M36 -20L-36 20", w=4, stroke=k.K2)
        part += {2: k.bolt(0, 0, 5.5), 3: k.valve(0, 0, 12, k.K2), 4: k.bottled_star(0, 0, 11, "storage", 3.5)}[tier]
        s += group(part, x, y, turn)
    s += k.bolts([(8, 8), (88, 8), (8, 344), (216, 344), (216, 264)], 4.2)
    return s + (k.patch(196, 264, 32, 15, 6) if tier == 1 else "")
