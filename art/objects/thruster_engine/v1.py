"""A bank of engines, seen from above. A massive orange armored casing with a metal edge stands in the ship. At the back, one engine per tile: a round
orange glass and warning stripes; in front of them, a large round fuel tank under pressure, held by crossed metal straps; the round thrust sign, a nozzle and its flame on cream, in its middle. Only the nozzles stick out in space, at the back: large
metal exhausts, wider at the mouth, one per tile. It has one more nozzle, on its own tile, at each tier. Separate part: the flame of each nozzle, long and ending in a point.
Painted orange, with edges, straps and nozzles in the metal of the tier.
T1: One nozzle, a repair plate.
T2: Two nozzles.
T3: Three nozzles.
T4: Four nozzles, captured stars in the glasses, the largest flames, orange and yellow as in the other tiers."""
from kit.shapes import *

# A: engine, T: fuel tank, O: nozzle
SHAPES = {
    "v1":  ("T/A/O", "T./AA/OO", ".T./AAA/OOO", ".T../AAAA/OOOO"),
    "v5":  ("AT/O.", "T./AA/OO", "T../AAA/OOO", "T.../AAAA/OOOO"),
    "v9":  ("TA/.O", "TA/AO/O.", "TAA/AOO/O..", ".TAA/AAOO/OO.."),
}


def draw(tier, shape):
    k = Kit(tier, "thruster")
    engines = spots(shape, "A")
    s = "".join(k.exhaust(x, y + 34, 50, 62 + tier * 4, 74 + tier * 8, 66 + tier * 13) for x, y in engines) + k.chassis(shape)
    s += "".join(k.tank(x, y) + k.sign("thrust", x, y, 22) for x, y in spots(shape, "T"))
    s += "".join(k.bottled_star(x, y - 4, 22 + tier, "thruster", 6) + k.hazard(x - 30, y + 29, 60, 8) for x, y in engines)
    x, y = engines[0]
    return s + (k.patch(x + 30, y - 34, 26, 17, 10) if tier == 1 else "")
