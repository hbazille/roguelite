"""A tall warehouse shelf seen from above. Open violet frame with
bolted uprights. Between two tiles, diagonal braces. Four open slots on each tile. It gains one tile per tier: 4, 8, 12, then 16 slots. Separate part: a crate in each slot, for the item kept in it. A round sign, a crate on violet, is between two tiles; on a single tile, it is in the middle, small.
T1: One tile. Worn paint, a repair plate.
T2: Two tiles. Clean violet frame, metal braces.
T3: Three tiles. Golden shelves, a hand wheel on each brace.
T4: Four tiles. Obsidian frame, a small captured star on each brace."""
from kit.shapes import *

# S: four slots
SHAPES = {
    "v2":  ("S", "S/S", "S/S/S", "S./S./SS"),
    "v6":  ("S", "SS",  "SS/.S", "SS./.SS"),
}
ITEM = "shared/crate"
SLOTS = FOUR


def draw(tier, shape):
    k = Kit(tier)
    s = k.frame(shape) + "".join(k.slot(x, y) for x, y, _ in places(shape, SLOTS))
    for x, y, turn in joints(shape):
        part = path("M-36 -20L36 20M36 -20L-36 20", w=7) + path("M-36 -20L36 20M36 -20L-36 20", w=4, stroke=k.K2)
        s += group(part, x, y, turn) + {2: k.bolt(x, y, 6), 3: k.valve(x, y, 12, k.K2), 4: k.bottled_star(x, y, 11, "nerve", 3.5)}[tier]
    s += k.bolts([(x + a, y + b) for x, y in spots(shape, "S") for a in (-41, 41) for b in (-41, 41)], 3.4)
    return s + k.label("crate", shape) + (k.patch(42, 89, 28, 11, 5) if tier == 1 else "")
