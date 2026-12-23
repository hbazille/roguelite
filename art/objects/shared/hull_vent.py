"""The plain hull with a vent: the same straight piece, with a dark grille and four slanted iron slats. Only for looks."""
from kit.shapes import *

PIXELS = (128, 96)
TIERS = (1,)


def draw(tier):
    s = hull_side() + rect(38, 15, 52, 17, 4, INK, OUT * .85)
    return s + "".join(path(f"M{x} 28L{x + 5} 19", w=4.4, stroke=HULL[5]) for x in (45, 56, 67, 78))
