"""The hollow of a staircase of tiles, filled by the plain hull, seen from above: a large slanted plate at 45 degrees that makes a straight line of the steps. Drawn with the
ship on the left and at the bottom, on the whole tile in space. Same plate, edge and stripe as the straight piece. Between the stripe and the ship, the plate goes on, with a dark triangular
bay behind three thick slats, and three rivets.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (176, 176)


@hull_paint
def draw(tier):
    return hull_hollow()
