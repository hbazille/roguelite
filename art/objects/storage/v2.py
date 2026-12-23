"""A tall warehouse shelf seen from above, along a wall. Open blue frame with
bolted uprights. Between two tiles, diagonal braces. Four open slots on each tile. It gains one tile per tier: 4, 8, 12, then 16 slots. Separate part: a crate in each slot, for the item kept in it.
T1: One tile. Worn paint, a repair plate.
T2: Two tiles in a line. Clean blue frame, metal braces.
T3: Three tiles in a line. Golden shelves, a hand wheel on each brace.
T4: Four tiles in a long L. Obsidian frame, a small captured star on each brace."""
from kit.shapes import *

# S: four slots
SHAPE = {
    1: ["S"],
    2: ["S", "S"],
    3: ["S", "S", "S"],
    4: ["S.", "S.", "SS"],
}
ITEM = "shared/crate"
SLOTS = places(SHAPE, FOUR)


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    s = k.frame(shape) + "".join(k.slot(x, y) for x, y, _ in SLOTS[tier])
    for x, y, turn in joints(shape):
        part = path("M-36 -20L36 20M36 -20L-36 20", w=7) + path("M-36 -20L36 20M36 -20L-36 20", w=4, stroke=k.K2)
        s += group(part, x, y, turn) + {2: k.bolt(x, y, 6), 3: k.valve(x, y, 12, k.K2), 4: k.bottled_star(x, y, 11, "storage", 3.5)}[tier]
    s += k.bolts([(x + a, y + b) for x, y in spots(shape, "S") for a in (-41, 41) for b in (-41, 41)], 3.4)
    return s + (k.patch(42, 89, 28, 11, 5) if tier == 1 else "")
