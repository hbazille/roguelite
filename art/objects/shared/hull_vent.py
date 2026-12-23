"""The plain hull with a vent: the same straight piece, with a dark grille and four slanted iron slats. Only for looks."""
from kit.shapes import *

PIXELS = (128, 112)
TIERS = (1,)


def draw(tier):
    s = hull_side() + rect(36, 16, 56, 20, 4, INK, OUT * .85)
    return s + "".join(path(f"M{x} 32L{x + 6} 20", w=4.8, stroke=HULL[5]) for x in (44, 56, 68, 80))
