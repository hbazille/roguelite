"""A corner of the plain hull that sticks out, seen from above: a slanted plate at 45 degrees joins two straight pieces, so that the ship is tapered. Drawn with the ship at the
bottom left, and centered on the corner of the tile. Same plate, edge and stripe as the straight piece. On a staircase of tiles, it continues the slope of `hull_slope`."""
from kit.shapes import *

PIXELS = (112, 112)
TIERS = (1,)


def draw(tier):
    s = hull_layers(lambda d: [(56, 56 - d), (56 + d, 56)], [(56, 56)])
    return s + hull_post(56, 56)
