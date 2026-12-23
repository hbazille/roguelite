"""The stern of the plain hull: the same straight piece, whose plate is open on the machinery. In a long dark bay, two thick iron pipes run along the ship, held by three clamps."""
from kit.shapes import *

PIXELS = (128, 112)
TIERS = (1,)


def draw(tier):
    s = hull_side() + rect(8, 13, 112, 26, 5, HULL[4], OUT * .85)
    for y in (20.5, 31.5):
        s += rect(10, y - 4.5, 108, 9, 0, HULL[5], IN) + path(f"M12 {y - 2}H116", w=2, stroke=HULL[6])
    return s + "".join(rect(x - 6, 11, 12, 30, 3, HULL[6], IN) + circle(x, 26, 2.4, HULL[5], 1.2) for x in (26, 64, 102))
