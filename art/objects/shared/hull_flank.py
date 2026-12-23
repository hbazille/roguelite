"""The flank of the plain hull: the same straight piece, with a thick armored plate bolted on it, cut at the corners, with a wide wine red band in the middle.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (128, 72)


@hull_paint
def draw(tier):
    slab = lambda k: polygon([(14 + k, 16), (21 + k, 10 + k), (107 - k, 10 + k), (114 - k, 16), (114 - k, 20), (107 - k, 26 - k), (21 + k, 26 - k), (14 + k, 20)])
    s = hull_side() + path(slab(0), HULL[2], OUT * .85) + path(slab(2.5), HULL[0], 0, "none") + path("M44 10H84V26H44Z", HULL[3], IN)
    return s + "".join(circle(x, 18, 2.6, HULL[6], 1.3) for x in (27, 101)) + path("M58 18H70", w=2.6, stroke=HULL[0])
