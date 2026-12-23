"""The front of the plain hull: the same straight piece, with a wine red wedge painted on the plate that points forward, between two small round headlights of warm light."""
from kit.shapes import *

PIXELS = (128, 112)
TIERS = (1,)


def draw(tier):
    s = hull_side() + path("M34 38L64 14L94 38H78L64 27L50 38Z", HULL[3], IN)
    return s + "".join(circle(x, 25, 7, HULL[5], IN) + circle(x, 25, 4, "#FFE9A8", 0) for x in (24, 104))
