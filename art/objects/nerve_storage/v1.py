"""A square cargo container seen from above, open. A thick violet frame with bolted metal corners. Between two tiles, a wide metal bar that locks the cargo, with a round lock in its middle. Four open slots on each tile. It gains one tile per tier: 4, 8, 12, then 16 slots. Separate part: a crate in each slot, for the item kept in it. A round sign, a crate on violet, is between two tiles; on a single tile, it is in the middle, small.
T1: One tile. Worn paint, a repair plate.
T2: Two tiles. Clean violet frame.
T3: Three tiles. Golden container, a hand wheel as the lock.
T4: Four tiles. Obsidian container, stars on the bars, a captured star as the main lock."""
from kit.shapes import *

# S: four slots
SHAPES = {
    "v1":  ("S", "SS", "SS/S.", "SS/SS"),
    "v5":  ("S", "SS", "SSS",   "SSS/..S"),
}
ITEM = "shared/crate"
SLOTS = FOUR


def draw(tier, shape):
    k = Kit(tier)
    _, base, _ = k.paint("nerve")
    s = k.frame(shape) + "".join(k.slot(x, y) for x, y, _ in places(shape, SLOTS))
    for x, y, turn in joints(shape):
        part = rect(-39, -13, 78, 26, 3, k.K2, IN) + path("M-33 -7H20", w=2.4, stroke=k.K3) + k.bolts([(-31, 3), (31, 3)], 3.6)
        part += star(-15, 2, 6) + star(2, -2, 8) + star(16, 4, 5) if tier == 4 else circle(0, 0, 11, k.M2, IN) + (k.valve(0, 0, 8, base) if tier == 3 else k.bolt(0, 0, 4))
        s += group(part, x, y, turn)
    # A metal corner on each outer corner.
    at = spots(shape, "S")
    for x, y in at:
        for a, (dx, dy) in {0: (-128, -128), 90: (128, -128), 180: (128, 128), 270: (-128, 128)}.items():
            if (x + dx, y) not in at and (x, y + dy) not in at:
                s += group(path("M-45 -45H-27L-45 -27Z", k.K2, IN) + k.bolt(-39.5, -39.5, 2.4), x, y, a)
    return s + k.label("crate", shape) + (k.bottled_star(*heart(shape), 17, "nerve", 5) if tier == 4 else k.patch(56, 89, 28, 11, -4) if tier == 1 else "")
