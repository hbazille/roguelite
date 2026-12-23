"""A straight reinforcement of the hull seen from above, one row deep. Along the front edge, a thick armored plate on each tile, in the shape of a wide blunt arrowhead with huge rivets, takes the shots.
Behind it, two short hydraulic jacks absorb the shock, fixed on a heavy bolted base. The tiles in front of the plates are empty space and nothing is drawn there: they only force it to face space. It gains one tile per tier. The whole machine is in bare metal.
T1: One plate, a repair plate.
T2: Two plates side by side, in two layers.
T3: Three plates in three layers.
T4: Three plates of obsidian with a constellation, and one more tile behind, with a captured star that feeds them."""
from kit.shapes import *

# A: plate and jacks, J: anchor
SHAPE = {
    1: ["O", "A"],
    2: ["OO", "AA"],
    3: ["OOO", "AAA"],
    4: ["OOO", "AAA", ".J."],
}


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    s = k.chassis(shape)
    for x, y in spots(shape, "A"):
        s += "".join(rect(x + d - 5, y - 6, 10, 26, 2, k.K3, IN) + rect(x + d - 9, y + 8, 18, 28, 4, k.K2, OUT * .85) + rect(x + d - 5, y + 13, 4, 18, 1.5, k.K3, 0) for d in (-24, 24))
    s += "".join(k.armor(x, y, turn) for x, y, turn in exposed(shape))
    s += "".join(k.ring(x, y, 38, 12, 3) + k.bottled_star(x, y, 20, "shield", 5) for x, y in spots(shape, "J"))
    return s + (k.patch(74, 160, 28, 20, 10) if tier == 1 else "")
