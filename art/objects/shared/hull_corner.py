"""A corner of the plain hull that sticks out, seen from above: a quarter of a circle that joins two straight pieces, so that the ship is rounded. Drawn with the ship at the
bottom left, and centered on the corner of the tile. Same plate, edge and stripe as the straight piece."""
from kit.shapes import *

PIXELS = (96, 96)
TIERS = (1,)


def draw(tier):
    s = "".join(path(f"M48 {n(48 - d)}A{n(d)} {n(d)} 0 0 1 {n(48 + d)} 48L48 48Z", color, 0) for d, color in HULL_BANDS)
    s += "".join(path(f"M48 {n(48 - d)}A{n(d)} {n(d)} 0 0 1 {n(48 + d)} 48", w=w) for d, w in HULL_LINES)
    return s + rect(36.5, 36.5, 23, 23, 6, HULL[5], OUT * .85) + circle(48, 48, 5, HULL[6], IN)
