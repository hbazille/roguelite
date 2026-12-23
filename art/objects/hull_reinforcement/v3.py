"""A bastion of the hull seen from above, for a tile that sticks out in space. On each side that faces space, a thick straight armored slab with huge rivets, and a row of
heavy metal spikes sticking out of it that break what hits the ship. Behind the slabs, a big bolted metal cap on a heavy base. The tiles in front of the plates are empty space and nothing is drawn there: they only force it to face space. It gains one tile per tier. The whole machine is in bare metal.
T1: One plate with its spikes, a repair plate.
T2: Two plates, one in front and one on the side.
T3: Three plates around the head of the bastion.
T4: Three plates of obsidian on a wide foot of three tiles, a star on each cap."""
from kit.shapes import *

# A: plate, or solid block, with a cap
SHAPE = {
    1: ["O", "A"],
    2: [".O", "OA", ".A"],
    3: [".O.", "OAO", "AA."],
    4: [".O.", "OAO", "AAA"],
}


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    s = k.chassis(shape) + "".join(k.hub(x, y + 5, 24) for x, y in spots(shape, "A"))
    s += "".join(k.slab(x, y, turn, True) for x, y, turn in exposed(shape))
    return s + (k.patch(76, 206, 28, 18, -14) if tier == 1 else "")
