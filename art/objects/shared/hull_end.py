"""The end of the plain hull, seen from above: a thick iron post with two rivets that closes a straight piece where the hull stops, on each side of the nozzles of an engine.
The outside is at the top. Centered on the corner of the tile, the same on both sides.
T1: Dark steel.
T2: Silver.
T3: Gold.
T4: Amethyst lit by starlight, on an obsidian frame, with a white edge and a cyan stripe: plain obsidian could not be seen in space."""
from kit.shapes import *

PIXELS = (32, 80)


@hull_paint
def draw(tier):
    s = rect(6, 8, 20, 44, 7, HULL[5], OUT) + rect(9.5, 12, 4, 36, 2, HULL[6], 0)
    return s + circle(17, 17, 3.2, HULL[6], 1.6) + circle(17, 43, 3.2, HULL[6], 1.6)
