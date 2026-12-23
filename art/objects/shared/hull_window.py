"""The plain hull with a long window: the same straight piece, with a lit slit of warm yellow glass in a dark iron frame. It shows that people live inside. Only for looks."""
from kit.shapes import *

PIXELS = (128, 96)
TIERS = (1,)


def draw(tier):
    s = hull_side() + rect(26, 15, 76, 17, 8.5, HULL[5], OUT * .85) + rect(31, 19, 66, 9, 4.5, "#FFC94D", IN) + rect(36, 20.6, 30, 2.6, 1.3, "#FFF3C4", 0)
    return s + "".join(path(f"M{x} 17V30", w=4, stroke=HULL[5]) for x in (53, 75))
