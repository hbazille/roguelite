"""A counter seen from above: a long shelf along a wall. Open blue frame with bolted uprights. Between two tiles, narrow wooden drawers with a round handle. Four open slots on each tile. It gains one tile per tier: 4, 8, 12, then 16 slots. Separate part: a crate in each slot, for the item kept in it.
T1: One tile. Worn paint, a repair plate.
T2: Two tiles side by side. Clean blue frame, a drawer.
T3: Three tiles in a row. Golden shelves, wider drawers with a lamp on each side.
T4: Four tiles in a T. Obsidian frame, drawers replaced by glass columns of starlight."""
from kit.shapes import *

# S: four slots
SHAPE = {
    1: ["S"],
    2: ["SS"],
    3: ["SSS"],
    4: ["SSS", ".S."],
}
ITEM = "shared/crate"
SLOTS = places(SHAPE, FOUR)


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    s = k.frame(shape) + "".join(k.slot(x, y) for x, y, _ in SLOTS[tier])
    for x, y, turn in joints(shape):
        if tier == 4:
            part = rect(-36, -13, 72, 26, 12, FAMILY["storage"][0], OUT * .85) + rect(-31, -8, 62, 16, 8, FAMILY["storage"][1], 0) + "".join(star(d, 0, 8) for d in (-20, 0, 20))
        else:
            h = 15 if tier < 3 else 18
            part = rect(-36, -h, 72, h * 2, 4, k.wood[1], OUT * .85) + rect(-30, -h + 5, 60, h * 2 - 10, 2, k.wood[2], 1.3) + circle(0, 0, 6, k.K2, IN)
            part += k.lamp(-20, 0, 4, YELLOW) + k.lamp(20, 0, 4, YELLOW) if tier == 3 else ""
        s += group(part, x, y, turn)
    s += path("M14 6H82", w=4, stroke=k.wood[1])
    return s + (k.patch(48, 7, 28, 11, -3) if tier == 1 else "")
