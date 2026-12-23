"""The plain hull with a long window: the same straight piece, with a lit slit of warm yellow glass in a dark iron frame. It shows that people live inside. Only for looks."""
from kit.shapes import *

PIXELS = (128, 112)
TIERS = (1,)


def draw(tier):
    s = hull_side() + rect(26, 16, 76, 19, 9.5, HULL[5], OUT * .85) + rect(31, 20, 66, 11, 5.5, "#FFC94D", IN) + rect(36, 21.6, 30, 3, 1.5, "#FFF3C4", 0)
    return s + "".join(path(f"M{x} 18V33", w=4, stroke=HULL[5]) for x in (53, 75))
