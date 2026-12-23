"""The plain hull of the ship, seen from above: one straight piece, for one side of a tile that faces space. The outside is at the top. A real ship body, thick,
that sticks out in space: a wide dark steel plate with a bright edge, a wine red stripe, then the iron frame on the floor side.
A seam with rivets joins the plates at each end, so that pieces line up.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (128, 72)


@hull_paint
def draw(tier):
    return hull_side() + path("M34 21H94", w=2, stroke=HULL[2])
