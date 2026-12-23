"""A corner reinforcement of the hull seen from above, for the places where two edges of the ship meet. On each side that faces space, a thick straight armored slab with huge rivets
takes the shots; two slabs meet at the corner. Behind them, a large shock spring on each tile, between two metal blocks. The tiles in front of the plates are empty space and nothing is drawn there: they only force it to face space. It gains one tile per tier. The whole machine is in bare metal.
T1: One plate and its spring, a repair plate.
T2: Two plates, one in front and one on the side.
T3: Three plates around a corner.
T4: Three plates of obsidian around a solid block of four tiles, with a captured star in the middle."""
from kit.shapes import *

# A: plate, or solid block, with a spring
SHAPE = {
    1: ["O", "A"],
    2: ["O.", "AO", "A."],
    3: ["OO.", "AAO", ".A."],
    4: ["OO.", "AAO", "AA."],
}


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    s = k.chassis(shape)
    sides = exposed(shape)
    for x, y in spots(shape, "A"):
        # The spring stands in the room left by the slabs.
        front, right = (x, y, 0) in sides, (x, y, 90) in sides
        s += k.spring(x - 10 * right, y + 11 * front, 72 - 20 * front, 44 - 10 * right)
    s += "".join(k.slab(*side) for side in sides)
    return s + (k.bottled_star(112, 240, 17, "shield", 6) if tier == 4 else k.patch(76, 206, 28, 18, -14) if tier == 1 else "")
