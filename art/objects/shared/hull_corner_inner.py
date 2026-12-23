"""A corner of the plain hull that goes in, seen from above: the plate makes a wide smooth curve between two straight pieces, like the root of a wing. Drawn with space at the
top right, and centered on the corner of the tiles. Same plate, edge and stripe as the straight piece."""
from kit.shapes import *

PIXELS = (144, 144)
TIERS = (1,)
R = 64


def draw(tier):
    arc = lambda d: f"M{72 + R} {n(72 - d)}A{n(R - d)} {n(R - d)} 0 0 1 {n(72 + d)} {72 - R}"
    s = "".join(path(arc(d) + f"H72V72H{72 + R}Z", color, 0) for d, color in HULL_BANDS)
    s += "".join(path(arc(d), w=w) for d, w in HULL_LINES)
    s += path(f"M72 {72 - R}V72H{72 + R}", w=OUT)
    return s + rect(60.5, 60.5, 23, 23, 6, HULL[5], OUT * .85) + circle(72, 72, 5, HULL[6], IN)
