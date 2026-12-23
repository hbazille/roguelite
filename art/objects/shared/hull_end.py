"""The end of the plain hull, seen from above: a thick iron post with two rivets that closes a straight piece where the hull stops, on each side of the nozzles of an engine.
The outside is at the top. Centered on the corner of the tile, the same on both sides."""
from kit.shapes import *

PIXELS = (32, 104)
TIERS = (1,)


def draw(tier):
    s = rect(6, 8, 20, 56, 7, HULL[5], OUT) + rect(9.5, 12, 4, 48, 2, HULL[6], 0)
    return s + circle(17, 19, 3.4, HULL[6], 1.6) + circle(17, 53, 3.4, HULL[6], 1.6)
