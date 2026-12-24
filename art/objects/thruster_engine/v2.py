"""A group of cooled engines, seen from above. A massive orange armored casing with a metal edge stands in the ship. One engine per tile: a square orange block with metal cooling fins and a small round orange glass. In front, a fuel pump: two fat orange cylinders whose pistons go up and down in turn; the round thrust sign, a nozzle and its flame on cream, in its middle. Only the nozzles stick out in space, at the back: large
metal exhausts, wider at the mouth, one per tile. It has one more nozzle, on its own tile, at each tier. Separate part: the flame of each nozzle, ending in a point.
Painted orange, with edges, pistons, fins and nozzles in the metal of the tier.
Separate parts: the pistons of the pump slide as long as it is running; the flames are there only when it thrusts.
T1: One nozzle, a repair plate.
T2: Two nozzles.
T3: Three nozzles.
T4: Four nozzles, captured stars in the glasses, white and blue flames."""
from kit.shapes import *

# A: engine, T: fuel pump, O: nozzle
SHAPES = {
    "v2":  ("TA/.O", "TA/AO/O.", "ATA/OAO/.O.", "ATAA/OAOO/.O.."),
    "v6":  ("AT/O.", ".T/AA/OO", "..T/AAA/OOO", "..T./AAAA/OOOO"),
    "v10": ("T/A/O", "AT/OA/.O", "AAT/OOA/..O", "AAAT/OOOA/...O"),
}


def draw(tier, shape):
    k = Kit(tier, "thruster")
    engines = spots(shape, "A")
    s = "".join(k.exhaust(x, y + 34, 50, 62 + tier * 4, 74 + tier * 8, 66 + tier * 13) for x, y in engines) + k.chassis(shape)
    s += "".join(k.pump(x, y) + cover(x, y - 2, 48, 48, k.sign("thrust", 0, 0, 20)) for x, y in spots(shape, "T"))
    for x, y in engines:
        s += k.block(x - 36, y - 36, 72, 66, 10, False) + k.fins(x - 29, y - 29, 16, 52, 5) + k.fins(x + 13, y - 29, 16, 52, 5) + k.bottled_star(x, y - 3, 12 + tier, "thruster", 4)
    return s + (k.patch(x + 34, y - 36, 24, 15, 14) if tier == 1 else "")
