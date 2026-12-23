"""The gun port of the plain hull, seen from above: where a gun comes out, the hull is only a low armored rim, so that the gun really sticks out in space. A narrow plate with a bright
edge and a wine red stripe, four rivets, then the iron frame on the floor side. The outside is at the top. Centered on the side of the tile."""
from kit.shapes import *

PIXELS = (128, 112)
TIERS = (1,)


def draw(tier):
    s = "".join(rect(-4, 56 - d, 136, d, 0, color, 0) for d, color in ((18, HULL[0]), (14, HULL[1]), (5, HULL[3]))) + rect(-4, 56, 136, 9, 0, HULL[5], 0)
    s += "".join(path(f"M-4 {56 - d}H132", w=w) for d, w in ((18, OUT), (5, IN), (0, OUT), (-9, OUT * .85)))
    return s + "".join(circle(x, 46.5, 2.3, HULL[6], 1.4) for x in (18, 40, 88, 110))
