"""A drone rack seen from above, in a thick blue frame. On each tile, one open octagonal charging dock: a dark recess with the outline of a drone and four clamps. It gains one tile per tier: 1, 2, 3, then 4 drones. It stays empty: the game draws the drones, a separate part. Between two tiles, a metal beam with a leather charging cable. A round sign, a drone on cream, is between two tiles; on a single tile, it is in a corner, small.
T1: One dock. Worn paint, a repair plate.
T2: Two docks. Clean paint.
T3: Three docks. Golden frame, a gauge on each beam.
T4: Four docks and a captured star. Obsidian frame."""
from kit.shapes import *

# S: dock
SHAPES = {
    "v1":  ("S", "SS",  "SS/S.", "SS/SS"),
    "v3":  ("S", "SS",  "SSS",   "SSS/..S"),
    "v5":  ("S", "S/S", ".S/SS", ".SS/SS."),
}
ITEM = "shared/drone"
SLOTS = ((0, 0),)


def draw(tier, shape):
    k = Kit(tier)
    s = k.frame(shape)
    for x, y, turn in joints(shape):
        s += group(rect(-36, -12, 72, 24, 4, k.K2, IN) + path("M-30 -6H16", w=2.4, stroke=k.K3), x, y, turn) + group(cable("M0 -26Q12 0 0 26", LEATHER if tier < 4 else k.K3, 4), x, y, turn) + (k.gauge(x, y, 11, 40) if tier == 3 else "")
    s += "".join(k.drone_slot(x, y) for x, y, _ in places(shape, SLOTS))
    return s + k.label("drone", shape, (-31, -31)) + (k.bottled_star(*heart(shape), 19, "storage", 6) if tier == 4 else k.patch(82, 82, 24, 14, -42) if tier == 1 else "")
