"""A line of armored plates on jacks, seen from above. Along the front edge, a thick plate on each tile, in the shape of a wide blunt arrowhead with huge rivets, takes the shots.
Behind it, two short hydraulic jacks absorb the shock, fixed on a heavy bolted base. It is always a straight line, one tile deep, along the edge of the ship. The tiles in front of it are empty space and nothing is drawn there: they only force it to face space. It gets one tile longer per tier. The whole machine is in bare metal.
T1: One plate, a repair plate.
T2: Two plates, in two layers.
T3: Three plates, in three layers.
T4: Four plates of obsidian with a constellation, a captured star behind each one."""
from kit.shapes import *

# A: plate and jacks
SHAPE = {
    1: ["O", "A"],
    2: ["OO", "AA"],
    3: ["OOO", "AAA"],
    4: ["OOOO", "AAAA"],
}


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    s = k.chassis(shape)
    for x, y in spots(shape, "A"):
        s += "".join(rect(x + d - 5, y - 6, 10, 26, 2, k.K3, IN) + rect(x + d - 9, y + 8, 18, 28, 4, k.K2, OUT * .85) + rect(x + d - 5, y + 13, 4, 18, 1.5, k.K3, 0) for d in (-24, 24))
        s += k.armor(x, y) + (k.bottled_star(x, y + 20, 9, "shield", 3) if tier == 4 else "")
    return s + (k.patch(74, 160, 28, 20, 10) if tier == 1 else "")
