"""A long shock absorber fixed outside the ship, on its hull, seen from above. Along the front edge, one thick straight armored slab with huge rivets, as long as the machine, takes the shots.
Behind it, on each tile, a large shock spring between two metal blocks. It is always a straight line, one tile deep, in space: it takes no floor. Its back, at the bottom, covers the edge of the plain hull. It gets one tile longer per tier. The whole machine is in bare metal.
T1: One spring, a repair plate.
T2: Two springs.
T3: Three springs, a slab in two layers.
T4: Four springs of pale starlight, a slab of obsidian with a constellation."""
from kit.shapes import *

# Every tile is in space, with a spring.
SHAPES = {
    "v1":  ("O", "OO", "OOO", "OOOO"),
}


def draw(tier, shape):
    k = Kit(tier)
    shape = [row.replace("O", "A") for row in shape]  # the casing is drawn on all of it
    x, y = middle(shape, "A")
    s = k.chassis(shape) + "".join(k.spring(a, b + 11, 58, 48) for a, b in spots(shape, "A"))
    return s + k.slab(x, y, 128 * tier - 38) + (k.patch(76, 78, 28, 18, -14) if tier == 1 else "")
