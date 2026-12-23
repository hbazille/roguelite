"""A long shock absorber seen from above. Along the front edge, one thick straight armored slab with huge rivets, as long as the machine, takes the shots.
Behind it, on each tile, a large shock spring between two metal blocks. It is always a straight line, one tile deep, along the edge of the ship. The tiles in front of it are empty space and nothing is drawn there: they only force it to face space. It gets one tile longer per tier. The whole machine is in bare metal.
T1: One spring, a repair plate.
T2: Two springs.
T3: Three springs, a slab in two layers.
T4: Four springs of pale starlight, a slab of obsidian with a constellation."""
from kit.shapes import *

# A: spring
SHAPE = {
    1: ["O", "A"],
    2: ["OO", "AA"],
    3: ["OOO", "AAA"],
    4: ["OOOO", "AAAA"],
}


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    x, y = middle(shape, "A")
    s = k.chassis(shape) + "".join(k.spring(a, b + 11, 58, 48) for a, b in spots(shape, "A"))
    return s + k.slab(x, y, 128 * tier - 38) + (k.patch(76, 206, 28, 18, -14) if tier == 1 else "")
