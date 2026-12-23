"""A magnetic engine in a corner, seen from above. A massive orange armored casing with a metal edge stands in the ship. One engine per tile: a fat metal coil between two orange
blocks, lying toward the back. In the corner, a large orange fuel drum with metal ribs and a red hand wheel feeds them. Only the nozzles stick out in space, at the back: a short metal
collar around a long sharp metal spike, one per tile. It has one more nozzle, on its own tile, at each tier. Separate part: the flame of each nozzle, around the spike, long and ending in a point.
Painted orange, with edges, ribs, coils, collars and spikes in the metal of the tier.
T1: One nozzle, a repair plate.
T2: Two nozzles, the left one further back.
T3: Three nozzles, two in a line on the right.
T4: Four nozzles, three in a line on the right, coils of pale starlight, stars inlaid on the drum, white and blue flames."""
from kit.shapes import *

# A: engine, D: fuel drum, O: nozzle
SHAPE = {
    1: ["D", "A", "O"],
    2: ["DA", "AO", "O."],
    3: ["DAA", "AOO", "O.."],
    4: ["DAAA", "AOOO", "O..."],
}


def draw(tier):
    k, shape = Kit(tier, "thruster"), SHAPE[tier]
    engines = spots(shape, "A")
    s = "".join(k.exhaust(x, y + 34, 56, 64 + tier * 3, 74 + tier * 8, 66 + tier * 13, "spike") for x, y in engines) + k.chassis(shape)
    s += "".join(k.spring(x, y, 84, 56) for x, y in engines)
    x, y = middle(shape, "D")
    s += k.drum(x, y, 66, 82, 2, 90) + (k.constellation([(x - 16, y + 6), (x, y - 8), (x + 16, y + 4)], 7) if tier == 4 else k.valve(x, y, 14))
    return s + (k.patch(76, 142, 28, 18, 10) if tier == 1 else "")
