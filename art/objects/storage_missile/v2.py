"""A missile rack seen from above, a long blue frame along a wall. Two open cradles on each tile: a dark recess with the outline of a missile pointing up and two small clamps. It gains one tile per tier: 2, 4, 6, then 8 missiles. It stays empty: the game draws the missiles, a separate part. Between two tiles, a metal hoist rail with teeth.
T1: One tile. Worn paint, a repair plate.
T2: Two tiles in a line. Clean paint, gunmetal rails.
T3: Three tiles in a row. Golden frame, a gear on each rail.
T4: Four tiles in a T, two more cradles on a lift platform. Obsidian frame, a small captured star on each rail."""
from kit.shapes import *

# S: two cradles
SHAPE = {
    1: ["S"],
    2: ["SS"],
    3: ["SSS"],
    4: ["SSS", ".S."],
}
ITEM = "shared/missile"
SLOTS = places(SHAPE, ((-20, 0), (20, 0)))


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    s = k.frame(shape) + "".join(k.missile_slot(x, y) for x, y, _ in SLOTS[tier])
    for x, y, turn in joints(shape):
        part = rect(-39, -9, 78, 18, 3, k.K2, IN) + "".join(path(f"M{v} -5L{v+6} 5", w=2.4, stroke=k.K3) for v in range(-33, 33, 10))
        s += group(part, x, y, turn) + {2: "", 3: k.gear(x, y, 15, 8), 4: k.bottled_star(x, y, 9, "storage", 3)}[tier]
    return s + (k.patch(48, 88, 30, 12, 4) if tier == 1 else "")
