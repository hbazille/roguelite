"""The plain hull with a long window: the same straight piece, with a lit slit of warm yellow glass in a dark iron frame. It shows that people live inside. Only for looks.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (128, 72)


@hull_paint
def draw(tier):
    s = hull_side() + rect(28, 11, 72, 15, 7.5, HULL[5], OUT * .85) + rect(32.500, 14.500, 63, 8, 4, "#FFC94D", IN) + rect(37, 15.600, 28, 2.200, 1.1, "#FFF3C4", 0)
    return s + "".join(path(f"M{x} 13V24", w=4, stroke=HULL[5]) for x in (53, 75))
