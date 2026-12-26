"""A group of jet engines, seen from above. A massive orange armored casing with a metal edge stands in the ship. One engine per tile: a big orange
cylinder with metal ribs, lying toward the back. In front, two lying fuel flasks tied by a wide metal strap; the round thrust sign, a nozzle and its flame on cream, in its middle. Only the nozzles stick out in space, at the back: square
metal nozzles made of three steering flaps with pointed ends, one per tile. It has one more nozzle, on its own tile, at each tier. Separate part: the flame of each nozzle, long and ending in a point.
Painted orange, with edges, ribs, strap and nozzles in the metal of the tier.
T1: One nozzle, a repair plate.
T2: Two nozzles.
T3: Three nozzles.
T4: Four nozzles, stars inlaid on the cylinders, the largest flames, orange and yellow as in the other tiers."""
from kit.shapes import *

# A: engine, T: fuel flasks, O: nozzle
SHAPES = {
    "v3":  ("T/A/O", "AT/OA/.O", "AAT/OOA/..O", "AAT./OOAA/..OO"),
    "v7":  ("TA/.O", ".T/AA/OO", "..T/AAA/OOO", "...T/AAAA/OOOO"),
    "v11": ("AT/O.", "T./AA/OO", "AT./OAA/.OO", "AT../OAAA/.OOO"),
}


def draw(tier, shape):
    k = Kit(tier, "thruster")
    engines = spots(shape, "A")
    s = "".join(k.exhaust(x, y + 34, 48, 54 + tier * 3, 74 + tier * 8, 66 + tier * 13, "flat") for x, y in engines) + k.chassis(shape)
    s += "".join(k.flasks(x, y) + k.sign("thrust", x, y + 2, 21) for x, y in spots(shape, "T"))
    for x, y in engines:
        s += k.drum(x, y, 62, 80, 2) + (k.constellation([(x - 8, y - 14), (x + 9, y - 2), (x - 6, y + 13)], 6) if tier == 4 else "")
    return s + (k.patch(x + 28, y - 34, 26, 17, 10) if tier == 1 else "")
