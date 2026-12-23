"""A square cargo container seen from above, open. A thick blue frame with bolted metal corners. Between two tiles, a wide metal bar that locks the cargo, with a round lock in its middle. Four open slots on each tile. It gains one tile per tier: 4, 8, 12, then 16 slots. Separate part: a crate in each slot, for the item kept in it.
T1: One tile. Worn paint, a repair plate.
T2: Two tiles. Clean blue frame.
T3: Three tiles in an angle. Golden container, a hand wheel as the lock.
T4: Four tiles in a square. Obsidian container, stars on the bars, a captured star as the lock where they cross."""
from kit.shapes import *

# S: four slots
SHAPE = {
    1: ["S"],
    2: ["SS"],
    3: ["SS", "S."],
    4: ["SS", "SS"],
}
ITEM = "shared/crate"
SLOTS = places(SHAPE, FOUR)


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    _, base, _ = k.paint("storage")
    s = k.frame(shape) + "".join(k.slot(x, y) for x, y, _ in SLOTS[tier])
    for x, y, turn in joints(shape):
        part = rect(-39, -13, 78, 26, 3, k.K2, IN) + path("M-33 -7H20", w=2.4, stroke=k.K3) + k.bolts([(-31, 3), (31, 3)], 3.6)
        part += star(-15, 2, 6) + star(2, -2, 8) + star(16, 4, 5) if tier == 4 else circle(0, 0, 11, k.M2, IN) + (k.valve(0, 0, 8, base) if tier == 3 else k.bolt(0, 0, 4))
        s += group(part, x, y, turn)
    s += "".join(group(path("M-45 -45H-27L-45 -27Z", k.K2, IN) + k.bolt(-39.5, -39.5, 2.4), x, y, a) for x, y, a in {1: [(48, 48, 0), (48, 48, 90), (48, 48, 180), (48, 48, 270)], 2: [(48, 48, 0), (176, 48, 90), (176, 48, 180), (48, 48, 270)],
                 3: [(48, 48, 0), (176, 48, 90), (176, 48, 180), (48, 176, 180), (48, 176, 270)], 4: [(48, 48, 0), (176, 48, 90), (176, 176, 180), (48, 176, 270)]}[tier])
    return s + (k.bottled_star(112, 112, 17, "storage", 5) if tier == 4 else k.patch(56, 89, 28, 11, -4) if tier == 1 else "")
