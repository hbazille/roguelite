"""The flank of the plain hull: the same straight piece, with a thick armored plate bolted on it, cut at the corners, with a wide wine red band in the middle."""
from kit.shapes import *

PIXELS = (128, 112)
TIERS = (1,)


def draw(tier):
    slab = lambda k: polygon([(12 + k, 23), (21 + k, 13 + k), (107 - k, 13 + k), (116 - k, 23), (116 - k, 30), (107 - k, 38 - k), (21 + k, 38 - k), (12 + k, 30)])
    s = hull_side() + path(slab(0), HULL[2], OUT * .85) + path(slab(3), HULL[0], 0, "none") + path("M44 13H84V38H44Z", HULL[3], IN)
    return s + "".join(circle(x, 25.5, 3, HULL[6], 1.4) for x in (27, 101)) + path("M58 25.500H70", w=3, stroke=HULL[0])
