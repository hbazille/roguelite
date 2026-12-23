"""A corner of the plain hull that sticks out, seen from above: a slanted plate at 45 degrees joins two straight pieces, so that the ship is tapered. Drawn with the ship at the
bottom left, and centered on the corner of the tile. Same plate, edge and stripe as the straight piece. On a staircase of tiles, it continues the slope of `hull_slope`.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (72, 72)


@hull_paint
def draw(tier):
    s = hull_layers(lambda d: [(36, 36 - d), (36 + d, 36)], [(36, 36)])
    return s + hull_post(36, 36)
