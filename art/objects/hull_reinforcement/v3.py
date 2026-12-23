"""A spiked rampart seen from above. Along the front edge, one thick straight armored slab with huge rivets, as long as the machine, with heavy metal spikes sticking out of it that break what hits the ship.
Behind it, on each tile, a big bolted metal cap. It is always a straight line, one tile deep, along the edge of the ship. The tiles in front of it are empty space and nothing is drawn there: they only force it to face space. It gets one tile longer per tier. The whole machine is in bare metal.
T1: One cap, a repair plate.
T2: Two caps.
T3: Three caps, a slab in two layers.
T4: Four caps with a star, a slab of obsidian with a constellation."""
from kit.shapes import *

# A: cap
SHAPE = {
    1: ["O", "A"],
    2: ["OO", "AA"],
    3: ["OOO", "AAA"],
    4: ["OOOO", "AAAA"],
}


def draw(tier):
    k, shape = Kit(tier), SHAPE[tier]
    x, y = middle(shape, "A")
    s = k.chassis(shape) + "".join(k.hub(a, b + 15, 23) for a, b in spots(shape, "A"))
    return s + k.slab(x, y, 128 * tier - 38, True) + (k.patch(76, 206, 28, 18, -14) if tier == 1 else "")
