"""A magnetic engine, seen from above. A massive orange armored casing with a metal edge stands in the ship. One engine per tile: a fat metal coil between two orange
blocks, lying toward the back. A large orange fuel drum with metal ribs and a red hand wheel feeds them. Only the nozzles stick out in space, at the back: a short metal
collar around a long sharp metal spike, one per tile. It has one more nozzle, on its own tile, at each tier. Separate part: the flame of each nozzle, around the spike, long and ending in a point.
Painted orange, with edges, ribs, coils, collars and spikes in the metal of the tier.
T1: One nozzle, a repair plate.
T2: Two nozzles.
T3: Three nozzles.
T4: Four nozzles, coils of pale starlight, stars inlaid on the drum, white and blue flames."""
from kit.shapes import *

# A: engine, D: fuel drum, O: nozzle
SHAPES = {
    "v4":  ("D/A/O", "DA/AO/O.", "DAA/AOO/O..", "DAAA/AOOO/O..."),
    "v8":  ("DA/.O", ".D/AA/OO", ".DA/AAO/OO.", "..DA/AAAO/OOO."),
    "v12": ("AD/O.", "AD/OA/.O", "ADA/OAO/.O.", "AADA/OOAO/..O."),
}


def draw(tier, shape):
    k = Kit(tier, "thruster")
    engines = spots(shape, "A")
    s = "".join(k.exhaust(x, y + 34, 56, 64 + tier * 3, 74 + tier * 8, 66 + tier * 13, "spike") for x, y in engines) + k.chassis(shape)
    s += "".join(k.spring(x, y, 84, 56) for x, y in engines)
    a, b = engines[0]
    x, y = middle(shape, "D")
    s += k.drum(x, y, 66, 82, 2, 90) + (k.constellation([(x - 16, y + 6), (x, y - 8), (x + 16, y + 4)], 7) if tier == 4 else k.valve(x, y, 14))
    return s + (k.patch(a + 30, b - 34, 26, 17, 10) if tier == 1 else "")
