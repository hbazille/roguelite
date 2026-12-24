"""A closed sliding door: two plain panels locked together in the middle, between two solid posts with a
green lamp each.
T1: Flat tarnished panels with a straight seam.
T2: Silver panels with a gunmetal lock bar.
T3: Thick golden panels with a round lock in the middle.
T4: Obsidian panels sealed by a small captured star."""
from kit.shapes import *

PIXELS = (128, 32)


def draw(tier):
    k = Kit(tier)
    top = 5 if tier > 2 else 7
    s = "".join(rect(x, top, 42, 32 - 2 * top, 2, k.M1, OUT) + rect(x + 4, top + 3.5, 34, 6, 2, k.M2, 0) for x in (22, 64))
    if tier == 2:
        s += rect(60, 8, 8, 16, 2, k.K2, IN)
    elif tier == 3:
        s += circle(64, 16, 11, k.M2, OUT * .85) + circle(64, 16, 4.5, k.K2, IN)
    elif tier == 4:
        s += k.bottled_star(64, 16, 10, "shield", 3)
    return s + k.door_posts("#7BEA8A")
