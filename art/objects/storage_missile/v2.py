"""A missile rack seen from above, in a blue frame. Two open cradles on each tile: a dark recess with the outline of a missile pointing up and two small clamps. It gains one tile per tier: 2, 4, 6, then 8 missiles. It stays empty: the game draws the missiles, a separate part. Between two tiles, a metal hoist rail with teeth. A round sign, a red missile on cream, is between two tiles; on a single tile, it is in the middle, small.
T1: One tile. Worn paint, a repair plate.
T2: Two tiles. Clean paint, gunmetal rails.
T3: Three tiles. Golden frame, a gear on each rail.
T4: Four tiles. Obsidian frame, a small captured star on each rail."""
from kit.shapes import *

# S: two cradles
SHAPES = {
    "v2":  ("S", "SS",  "SSS",   "SSS/.S."),
    "v4":  ("S", "S/S", "SS/S.", "SSS/S.."),
    "v6":  ("S", "SS",  "SS/.S", "SS./.SS"),
}
ITEM = "shared/missile"
SLOTS = ((-20, 0), (20, 0))


def draw(tier, shape):
    k = Kit(tier)
    s = k.frame(shape) + "".join(k.missile_slot(x, y) for x, y, _ in places(shape, SLOTS))
    for x, y, turn in joints(shape):
        part = rect(-39, -9, 78, 18, 3, k.K2, IN) + "".join(path(f"M{v} -5L{v+6} 5", w=2.4, stroke=k.K3) for v in range(-33, 33, 10))
        s += group(part, x, y, turn) + {2: "", 3: k.gear(x, y, 15, 8), 4: k.bottled_star(x, y, 9, "storage", 3)}[tier]
    return s + k.label("missile", shape) + (k.patch(48, 88, 30, 12, 4) if tier == 1 else "")
