"""Cargo crates locked together, open, seen from above: one crate per tile. Each one is in the metal of the tier with a violet
edge, metal corners, and a round lock in its middle. Metal links lock the crates together, and the floor shows between them. Four open slots on each tile. It gains one tile per tier: 4, 8, 12, then 16 slots. Separate part: a crate in each slot, for the item kept in it. A round sign, a crate on violet, is between two tiles; on a single tile, it is in the middle, small.
T1: One crate. Worn paint, a repair plate.
T2: Two crates. Clean metal, metal locks.
T3: Three crates. Golden corners, round combination locks.
T4: Four crates. Obsidian crates, a small captured star as a lock."""
from kit.shapes import *

# S: four slots
SHAPES = {
    "v4":  ("S", "S/S", ".S/SS", ".SS/SS."),
}
ITEM = "shared/crate"
SLOTS = FOUR


def draw(tier, shape):
    k = Kit(tier)
    _, edge, light = k.paint("nerve")
    s = "".join(group("".join(rect(d - 6, -26, 12, 52, 4, k.K2, IN) + rect(d - 3, -20, 3, 40, 1.4, k.K3, 0) for d in (-22, 22)), x, y, turn) for x, y, turn in joints(shape))
    for x, y in spots(shape, "S"):
        s += rect(x - 45, y - 45, 90, 90, 8, edge, OUT) + rect(x - 40, y - 40, 80, 80, 5, k.M2, IN) + path(f"M{x-34} {y-42.6}H{x+34}", w=1.6, stroke=light)
        s += "".join(k.slot(x + a, y + b) for a, b in FOUR)
        s += "".join(group(path("M-45 -45H-24L-45 -24Z", k.K2, IN), x, y, a) for a in (0, 90, 180, 270))
        s += {1: k.bolt(x, y, 7), 2: k.bolt(x, y, 7), 3: circle(x, y, 9, k.K2, IN) + circle(x, y, 5, CREAM, 1.2) + path(f"M{x} {y}V{y-4}", w=1.6), 4: k.bottled_star(x, y, 7, "nerve", 2.5)}[tier]
    return s + k.label("crate", shape) + (k.patch(48, 86, 28, 13, -5) if tier == 1 else "")
