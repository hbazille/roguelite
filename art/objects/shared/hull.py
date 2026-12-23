"""The plain hull of the ship, seen from above: one straight piece, for one side of a tile that faces space. The outside is at the top. A real ship body, thick,
that sticks out in space: a wide dark steel plate with a bright edge, a wine red stripe, then the iron frame on the floor side.
A seam with rivets joins the plates at each end, so that pieces line up. It has no tier: its paint is not the metal of any tier, nor the color of any family."""
from kit.shapes import *

PIXELS = (128, 112)
TIERS = (1,)


def draw(tier):
    return hull_side() + path("M34 30H94", w=2.4, stroke=HULL[2])
