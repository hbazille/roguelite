"""The front of the plain hull: the same straight piece, with a wine red wedge painted on the plate that points forward, between two small round headlights of warm light.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (128, 72)


@hull_paint
def draw(tier):
    s = hull_side() + path("M36 26L64 10.500L92 26H76L64 19L52 26Z", HULL[3], IN)
    return s + "".join(circle(x, 19.5, 5.4, HULL[5], IN) + circle(x, 19.5, 3, "#FFE9A8", 0) for x in (25, 103))
