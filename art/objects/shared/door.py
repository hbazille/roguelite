"""A closed sliding door: two riveted panels locked together in the middle, between two solid posts with a
green lamp each.
T1: Flat tarnished panels with a simple straight seam, a plank bolted across one of them.
T2: Panels locked by a zigzag gunmetal seam.
T3: Thick golden panels with a round vault lock in the middle.
T4: Obsidian panels sealed by a small captured star."""
from kit.shapes import *

PIXELS = (128, 32)


def draw(tier):
    k = Kit(tier)
    s = ""
    top = 5 if tier > 2 else 7
    for x in (22, 64):
        s += rect(x, top, 42, 32 - 2 * top, 2, k.M1, OUT) + rect(x + 4, top + 3.5, 34, 7, 2, k.M2, 0)
        s += k.bolts([(x + 12, 18), (x + 30, 18)] if tier < 3 else [(x + (10 if x < 50 else 32), 18)], 3)
    if tier == 1:
        s += path("M64 7V25", w=IN * 1.6) + group(rect(-17, -4, 34, 8, 1.5, k.wood[1], IN) + k.bolts([(-12, 0), (12, 0)], 2), 85, 16, -9)
    elif tier == 2:
        seam = "M64 7L59 12L69 16L59 20L64 25"
        s += path(seam, w=6.4) + path(seam, w=3.2, stroke=k.K2)
    elif tier == 3:
        s += circle(64, 16, 13, k.M2, OUT * .85) + k.valve(64, 16, 8, k.K2, 6)
    else:
        s += k.constellation([(30, 21), (42, 11), (52, 20)], 3.6) + k.constellation([(98, 21), (86, 11), (76, 20)], 3.6) + k.bottled_star(64, 16, 10, "shield", 3)
    return s + k.door_posts("#7BEA8A")
