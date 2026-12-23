"""The plain hull with a vent: the same straight piece, with a dark grille and four slanted iron slats. Only for looks.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (128, 72)


@hull_paint
def draw(tier):
    s = hull_side() + rect(36, 11, 56, 15, 4, INK, OUT * .85)
    return s + "".join(path(f"M{x} 23L{x + 5} 14", w=4.4, stroke=HULL[5]) for x in (44, 56, 68, 80))
