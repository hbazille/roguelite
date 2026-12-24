"""A counter seen from above. Open violet frame with bolted uprights. Between two tiles, narrow wooden drawers with a round handle. Four open slots on each tile. It gains one tile per tier: 4, 8, 12, then 16 slots. Separate part: a crate in each slot, for the item kept in it. A round sign, a crate on violet, is between two tiles; on a single tile, it is in the middle, small.
T1: One tile. Worn paint, a repair plate.
T2: Two tiles. Clean violet frame, a drawer.
T3: Three tiles. Golden shelves, wider drawers with a lamp on each side.
T4: Four tiles. Obsidian frame, drawers replaced by glass columns of starlight."""
from kit.shapes import *

# S: four slots
SHAPES = {
    "v3":  ("S", "SS", "SSS", "SSS/.S."),
}
ITEM = "shared/crate"
SLOTS = FOUR


def draw(tier, shape):
    k = Kit(tier)
    s = k.frame(shape) + "".join(k.slot(x, y) for x, y, _ in places(shape, SLOTS))
    for x, y, turn in joints(shape):
        if tier == 4:
            part = rect(-36, -13, 72, 26, 12, FAMILY["nerve"][0], OUT * .85) + rect(-31, -8, 62, 16, 8, FAMILY["nerve"][1], 0) + "".join(star(d, 0, 8) for d in (-20, 0, 20))
        else:
            h = 15 if tier < 3 else 18
            part = rect(-36, -h, 72, h * 2, 4, k.wood[1], OUT * .85) + rect(-30, -h + 5, 60, h * 2 - 10, 2, k.wood[2], 1.3) + circle(0, 0, 6, k.K2, IN)
            part += k.lamp(-20, 0, 4, YELLOW) + k.lamp(20, 0, 4, YELLOW) if tier == 3 else ""
        s += group(part, x, y, turn)
    x, y = spots(shape, "S")[0]
    s += path(f"M{x-34} {y-42}H{x+34}", w=4, stroke=k.wood[1])
    return s + k.label("crate", shape) + (k.patch(48, 7, 28, 11, -3) if tier == 1 else "")
